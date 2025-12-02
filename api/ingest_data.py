import os
import glob
import re
from typing import List, Dict
from qdrant_client import QdrantClient
from qdrant_client.http import models
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

# Configuration
QDRANT_HOST = os.getenv("QDRANT_HOST")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
COLLECTION_NAME = "robotics_course_content"
EMBEDDING_MODEL = "text-embedding-004"
EMBEDDING_DIMENSION = 768

# Initialize Clients
qdrant_client = QdrantClient(
    url=QDRANT_HOST, 
    api_key=QDRANT_API_KEY,
    verify=False 
)

GEMINI_KEY = os.getenv("GEMINI_API_KEY") 
openai_client = OpenAI(
    api_key=GEMINI_KEY,
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/" 
)

def get_markdown_files(directory: str) -> List[str]:
    """Recursively find all markdown files in the given directory."""
    return glob.glob(os.path.join(directory, "**/*.md"), recursive=True)

def extract_frontmatter(content: str) -> Dict[str, str]:
    """Extract title and other metadata from frontmatter."""
    metadata = {"title": "Course Section", "url": "#"}
    
    # Simple regex to find title in frontmatter
    title_match = re.search(r'^title:\s*(.+)$', content, re.MULTILINE)
    if title_match:
        metadata["title"] = title_match.group(1).strip().strip('"').strip("'")
    
    return metadata

def smart_chunking(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    """
    Splits text into chunks while trying to respect paragraph boundaries.
    Keeps headers with content where possible.
    """
    # Remove frontmatter for chunking (it's in metadata)
    text = re.sub(r'^---[\s\S]*?---\n', '', text)
    
    chunks = []
    start = 0
    text_len = len(text)

    while start < text_len:
        end = start + chunk_size
        
        if end >= text_len:
            chunks.append(text[start:].strip())
            break
            
        # Try to find the last newline within the chunk limit to break cleanly
        last_newline = text.rfind('\n', start, end)
        
        if last_newline != -1 and last_newline > start:
            end = last_newline
        
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        
        # Move start forward, subtracting overlap
        start = end - overlap
        
        # Ensure we make forward progress
        if start >= end:
            start = end

    return chunks

def get_embedding(text: str) -> List[float]:
    """Generate embedding using OpenAI SDK."""
    text = text.replace("\n", " ")
    return openai_client.embeddings.create(input=[text], model=EMBEDDING_MODEL).data[0].embedding

def ingest_data():
    """Main ingestion function."""
    print(f"Starting SMART ingestion into collection: {COLLECTION_NAME}")
    
    if qdrant_client.collection_exists(COLLECTION_NAME):
        qdrant_client.delete_collection(COLLECTION_NAME)
        print(f"Deleted existing collection: {COLLECTION_NAME}")

    qdrant_client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=models.VectorParams(size=EMBEDDING_DIMENSION, distance=models.Distance.COSINE),
    )
    print(f"Created collection: {COLLECTION_NAME}")

    files = get_markdown_files("docs")
    print(f"Found {len(files)} markdown files.")

    points = []
    point_id = 0

    for file_path in files:
        print(f"Processing: {file_path}")
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
        
        metadata = extract_frontmatter(content)
        
        # Construct a simple URL based on file path (Docusaurus convention)
        # e.g., docs/intro.md -> /docs/intro
        rel_path = os.path.relpath(file_path, "docs").replace("\\", "/")
        url_slug = rel_path.replace(".md", "")
        if url_slug == "intro":
            metadata["url"] = "/docs/intro"
        else:
            metadata["url"] = f"/docs/{url_slug}"

        chunks = smart_chunking(content)
        
        for chunk in chunks:
            if not chunk: continue
            
            embedding = get_embedding(chunk)
            
            points.append(models.PointStruct(
                id=point_id,
                vector=embedding,
                payload={
                    "text": chunk,
                    "title": metadata["title"],
                    "url": metadata["url"],
                    "file_path": file_path,
                    "chunk_id": point_id
                }
            ))
            point_id += 1

    # Upsert in batches
    batch_size = 100
    for i in range(0, len(points), batch_size):
        batch = points[i:i+batch_size]
        qdrant_client.upsert(
            collection_name=COLLECTION_NAME,
            points=batch
        )
        print(f"Upserted batch {i//batch_size + 1} ({len(batch)} points)")

    print(f"Successfully ingested {len(points)} total chunks.")

if __name__ == "__main__":
    ingest_data()
