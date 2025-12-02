---
sidebar_position: 2
title: Cognitive Planning (LLMs)
---

# The Prefrontal Cortex: LLMs

Large Language Models (LLMs) like GPT-4 or Llama 3 act as the high-level planner for our robot. They translate vague human instructions into specific robot actions.

## 1. Prompt Engineering for Robots
We must give the LLM a "System Prompt" that defines its physical capabilities.

> "You are a humanoid robot assistant. You can walk, pick up objects, and speak. You are in a kitchen. Available actions: `navigate(location)`, `pick(object)`, `place(location)`. Output your plan as a JSON list."

## 2. Structured Output
Robots need structured data, not poetry. We force the LLM to output JSON.

**User:** "Bring me the apple."
**LLM Output:**
```json
[
  {"action": "navigate", "target": "table"},
  {"action": "pick", "target": "apple"},
  {"action": "navigate", "target": "user"},
  {"action": "place", "target": "user_hand"}
]
```

## 3. Grounding
**Grounding** is linking the LLM's words to real-world coordinates.
- LLM says: "Pick up the *apple*."
- Vision System says: "*Apple* is at (x=1.2, y=0.5)."
- Robot Arm says: "Moving to (1.2, 0.5)."
