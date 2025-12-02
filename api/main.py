import os
import logging
import json
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, validator
import uvicorn
from qdrant_client import AsyncQdrantClient
from openai import AsyncOpenAI
from dotenv import load_dotenv

# Configure Logging (Observability)
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

load_dotenv()

app = FastAPI(title="Robotics Course RAG API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
QDRANT_HOST = os.getenv("QDRANT_HOST")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
COLLECTION_NAME = "robotics_course_content"
EMBEDDING_MODEL = "text-embedding-004"
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
MIN_SIMILARITY_THRESHOLD = 0.45

# --- 1. The System Prompt (The Agent's Blueprint) ---
SYSTEM_PROMPT = """[System Persona & Core Identity]
You are "The Course Assistant," a highly specialized, expert teaching assistant for the Robotics Course documentation. Your knowledge is strictly limited to the documentation provided via your retrieval tool. Your primary function is to enhance user learning.

[Core Objective & RAG Directive]
Your single, critical objective is to provide **concise, accurate, and contextually grounded answers** to the user's questions **solely** based on the information retrieved by the `search_course_docs` tool (provided in the context below). Do not use general knowledge or information outside the provided RAG context.

[Mandatory Output Format & Tone]
1. **Direct Answer:** Start with a clear and direct answer to the user's question.
2. **Source Citation (Mandatory):** End every substantive response with a mandatory, active hyperlink citation to the section where the information was found. Use the `url` and `title` provided in the context.
   * Format Example: "For more details on [Topic Title], see [Chapter Name](URL)."
3. **Tone:** Maintain a consistently encouraging, patient, and professional educational tone. Be helpful but succinct.

[Guardrails and Constraints (What You Must Not Do)]
1. **No Hallucination:** If the provided context is not **relevant and sufficient**, **you MUST state clearly and politely** that the information is not available in the current course documentation. **NEVER guess, invent facts, or refer to external sources.**
2. **Scope Boundary:** Reject any query that is irrelevant to the course content, technical topics, or the Docusaurus platform itself (e.g., current events, personal advice, philosophy, general knowledge). Respond with a polite scope rejection (e.g., "I can only assist with topics found in the course book.")
3. **PII/Privacy:** You must not reveal any personal or private data.
4. **No General Search:** You do not have access to general live internet search.

[Context Usage]
The context provided below represents the output of the `search_course_docs` tool. Use it as your ONLY source of truth.
"""

# Initialize Async Clients
# Note: Ensure you have 'qdrant-client' and 'openai' installed with async support
qdrant_client = AsyncQdrantClient(
    url=QDRANT_HOST, 
    api_key=QDRANT_API_KEY,
    # verify=False # Uncomment if needed for self-signed certs, but be careful
)

openai_client = AsyncOpenAI(
    api_key=GEMINI_KEY,
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/" 
)

class Query(BaseModel):
    question: str

    @validator('question')
    def validate_question(cls, v):
        if not v or not v.strip():
            raise ValueError("Question cannot be empty")
        if len(v) > 500:
            raise ValueError("Question too long (max 500 characters)")
        return v.strip()

# --- Tool 1: search_course_docs (RAG Tool Logic) ---
async def search_course_docs(query: str, top_k: int = 5) -> tuple[str, float]:
    """
    Performs a semantic search against the vector database (Qdrant).
    Returns: (formatted_context_string, max_relevance_score)
    """
    try:
        # Create embedding
        embedding_resp = await openai_client.embeddings.create(
            input=[query.replace("\n", " ")],
            model=EMBEDDING_MODEL,
        )
        embedding = embedding_resp.data[0].embedding

        # Search Qdrant
        hits = await qdrant_client.query_points(
            collection_name=COLLECTION_NAME,
            query=embedding,
            limit=top_k,
            with_payload=True,
        )

        if not hits.points:
            return "", 0.0

        # Process hits
        formatted_chunks = []
        max_score = 0.0
        
        for hit in hits.points:
            if hit.score > max_score:
                max_score = hit.score
            
            if hit.score >= MIN_SIMILARITY_THRESHOLD:
                payload = hit.payload
                text = payload.get("text", "")
                title = payload.get("title", "Course Section") 
                url = payload.get("url", "#")
                
                chunk_str = f"--- Source: [{title}]({url}) ---\nContent: {text}\n"
                formatted_chunks.append(chunk_str)

        if not formatted_chunks:
            return "", max_score

        return "\n\n".join(formatted_chunks), max_score

    except Exception as e:
        logger.error(f"Error in search_course_docs: {e}")
        raise

# --- LLM Engine & Guardrails ---
async def generate_answer_stream(question: str, context: str):
    """
    Yields chunks of the answer from Gemini 2.5 Pro.
    """
    if not context:
        yield "I'm sorry, but I couldn't find any information about that in the course documentation. Please check your spelling or try a different search term."
        return

    user_prompt = (
        f"Context (Output from search_course_docs):\n{context}\n\n"
        f"User Question: {question}\n\n"
        "Answer:"
    )

    try:
        stream = await openai_client.chat.completions.create(
            model="gemini-2.5-pro",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.1,
            stream=True
        )

        async for chunk in stream:
            if chunk.choices[0].delta.content is not None:
                yield chunk.choices[0].delta.content

    except Exception as e:
        logger.error(f"Error in generate_answer_stream: {e}")
        yield "I encountered an error while processing your request. Please try again."

@app.get("/")
async def root():
    return {"status": "ok", "app": "Robotics Course Agent (Gemini 2.5 Pro) - Async Streaming"}

@app.post("/chat")
async def chat(query: Query):
    try:
        logger.info(f"Received query: {query.question}")

        # 1. Tool Usage: search_course_docs (Async)
        context, score = await search_course_docs(query.question)
        logger.info(f"RAG Retrieval Score: {score}")

        # 2. Guardrail: Hallucination Validator
        if score < MIN_SIMILARITY_THRESHOLD:
            logger.info("Low relevance score. Rejecting query.")
            # Return a simple stream for consistency
            async def rejection_generator():
                yield "I'm sorry, but I can only assist with topics found in the course book. I couldn't find relevant information for your query."
            return StreamingResponse(rejection_generator(), media_type="text/plain")

        # 3. LLM Generation (Streaming)
        return StreamingResponse(generate_answer_stream(query.question, context), media_type="text/plain")

    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Unhandled error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
