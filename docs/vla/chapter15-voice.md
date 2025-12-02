---
sidebar_position: 15
title: "Chapter 15: Voice Command Integration"
---

# Chapter 15: Voice Command Integration

## Learning Objectives
- [ ] Use Whisper for speech recognition
- [ ] Implement natural language understanding
- [ ] Build multimodal interaction
- [ ] Create a voice-controlled robot (Mini Project)

---

## 15.1 Speech Recognition with Whisper

```python
import whisper
import pyaudio
import wave

class VoiceRecognizer(Node):
    def __init__(self):
        super().__init__('voice_recognizer')
        self.model = whisper.load_model("base")
        
    def record_audio(self, duration=5):
        CHUNK = 1024
        FORMAT = pyaudio.paInt16
        CHANNELS = 1
        RATE = 16000
        
        p = pyaudio.PyAudio()
        stream = p.open(format=FORMAT, channels=CHANNELS,
                       rate=RATE, input=True, frames_per_buffer=CHUNK)
        
        frames = []
        for _ in range(0, int(RATE / CHUNK * duration)):
            data = stream.read(CHUNK)
            frames.append(data)
        
        stream.stop_stream()
        stream.close()
        p.terminate()
        
        return b''.join(frames)
    
    def transcribe(self, audio_data):
        result = self.model.transcribe(audio_data)
        return result["text"]
```

---

## 15.2 Intent Classification

```python
from transformers import pipeline

class IntentClassifier:
    def __init__(self):
        self.classifier = pipeline("zero-shot-classification")
        self.candidate_labels = [
            "navigation", "manipulation", "query", "stop"
        ]
        
    def classify(self, text):
        result = self.classifier(text, self.candidate_labels)
        intent = result['labels'][0]
        confidence = result['scores'][0]
        
        return intent, confidence
```

---

## 15.3 Multimodal Interaction

```python
class MultimodalRobot(Node):
    def __init__(self):
        super().__init__('multimodal_robot')
        self.voice = VoiceRecognizer()
        self.intent_classifier = IntentClassifier()
        self.planner = RobustPlanner()
        
    def listen_and_execute(self):
        # Record voice
        self.get_logger().info("Listening...")
        audio = self.voice.record_audio()
        
        # Transcribe
        text = self.voice.transcribe(audio)
        self.get_logger().info(f"Heard: {text}")
        
        # Classify intent
        intent, conf = self.intent_classifier.classify(text)
        self.get_logger().info(f"Intent: {intent} ({conf:.2f})")
        
        # Execute
        if intent == "navigation":
            self.navigate(text)
        elif intent == "manipulation":
            self.manipulate(text)
        elif intent == "query":
            self.answer_question(text)
        elif intent == "stop":
            self.emergency_stop()
```

---

## 15.4 Mini Project: Voice Assistant Robot

```python
class VoiceAssistant(Node):
    def __init__(self):
        super().__init__('voice_assistant')
        self.multimodal = MultimodalRobot()
        
        # Text-to-speech
        from gtts import gTTS
        import pygame
        pygame.mixer.init()
        
    def speak(self, text):
        tts = gTTS(text=text, lang='en')
        tts.save("response.mp3")
        pygame.mixer.music.load("response.mp3")
        pygame.mixer.music.play()
        
    def run(self):
        self.speak("Hello! I'm your robot assistant. How can I help?")
        
        while True:
            try:
                self.multimodal.listen_and_execute()
                self.speak("Task completed!")
            except KeyboardInterrupt:
                self.speak("Goodbye!")
                break
```

---

## Summary

✅ **Whisper**: Accurate speech recognition
✅ **Intent classification**: Understand user goals
✅ **Multimodal**: Voice + vision + action
✅ **Text-to-speech**: Robot responses

---

## Next: Chapter 16 - Humanoid Robot Design
