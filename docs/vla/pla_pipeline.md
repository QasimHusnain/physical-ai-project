---
sidebar_position: 3
title: The PLA Pipeline
---

# Putting It All Together: The PLA Loop

The **Perception-Language-Action (PLA)** loop is the heartbeat of a modern AI robot.

## 1. The Loop
1.  **Perception (V):**
    - Camera sees the world.
    - YOLO detects objects: `{"apple": [1.2, 0.5], "cup": [0.8, 0.2]}`.
2.  **Language (L):**
    - User speaks: "I'm thirsty."
    - Whisper transcribes audio.
    - LLM plans: "User is thirsty -> Find drink -> Pick cup -> Bring to user."
3.  **Action (A):**
    - LLM outputs: `pick("cup")`.
    - Grounding module looks up "cup" location from Perception.
    - Nav2 plans path to cup.
    - Arm controller executes grasp.

## 2. Closing the Loop
The loop must be continuous. If the robot drops the cup, Perception sees it fall, and the LLM must update the plan: "Oops, dropped it. Pick it up again."

## 3. Latency
Speed is critical.
- **Vision:** 30 Hz
- **Control:** 1000 Hz
- **LLM:** 0.5 Hz (The bottleneck!)
*Design Tip:* Run the LLM asynchronously. Don't block the control loop while waiting for the LLM to think.
