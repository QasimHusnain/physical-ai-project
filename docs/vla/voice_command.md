---
sidebar_position: 1
title: Voice Command (Whisper)
---

# The Ears: Voice Command

A truly helpful humanoid listens. We use **OpenAI Whisper** for robust Speech-to-Text (STT).

## 1. Why Whisper?
Whisper is state-of-the-art for multi-lingual speech recognition and is robust to background noise (like robot motors whirring).

## 2. The Pipeline
1.  **Microphone Node:** Captures audio buffer.
2.  **VAD (Voice Activity Detection):** Detects when someone starts/stops speaking.
3.  **Whisper Inference:** Converts audio to text.
    - *Cloud:* OpenAI API (High latency, high accuracy).
    - *Local:* `whisper.cpp` or `faster-whisper` (Low latency, runs on GPU).
4.  **Publisher:** Publishes text to `/speech_text`.

## 3. Keyword Spotting
Sometimes you don't need an LLM. For safety commands like "STOP", use simple keyword spotting on the text output.

```python
if "stop" in text.lower():
    emergency_stop()
```
