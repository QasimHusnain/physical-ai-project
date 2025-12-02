---
sidebar_position: 13
title: "Chapter 13: Vision-Language-Action Models"
---

# Chapter 13: Vision-Language-Action (VLA) Models

## Learning Objectives
- [ ] Understand VLA architecture
- [ ] Use RT-1 and RT-2 models
- [ ] Implement action tokenization
- [ ] Fine-tune VLA models
- [ ] Build a language-controlled robot (Mini Project)

---

## 13.1 What are VLA Models?

VLA models bridge vision, language, and robot actions:

```
Image + Text Command → Robot Actions
```

**Examples**:
- RT-1 (Robotics Transformer 1)
- RT-2 (with vision-language pre-training)
- PaLM-E (embodied multimodal LLM)

---

## 13.2 Using Pre-trained VLA

```python
from transformers import RT1ForConditionalGeneration, AutoTokenizer
import torch

# Load model
model = RT1ForConditionalGeneration.from_pretrained("google/rt-1-x")
tokenizer = AutoTokenizer.from_pretrained("google/rt-1-x")

# Prepare inputs
text = "pick up the red cube"
image = load_image("robot_view.jpg")

inputs = tokenizer(text, images=image, return_tensors="pt")

# Generate actions
outputs = model.generate(**inputs)
actions = tokenizer.decode(outputs[0])

print(f"Actions: {actions}")
```

---

## 13.3 Action Tokenization

Convert continuous actions to discrete tokens:

```python
def tokenize_action(action, bins=256):
    """
    action: [x, y, z, roll, pitch, yaw, gripper]
    Returns: list of token IDs
    """
    tokens = []
    for value in action:
        # Normalize to [0, 1]
        normalized = (value - action_min) / (action_max - action_min)
        # Discretize
        token_id = int(normalized * (bins - 1))
        tokens.append(token_id)
    return tokens

def detokenize_action(tokens, bins=256):
    """Convert tokens back to continuous actions"""
    action = []
    for token in tokens:
        normalized = token / (bins - 1)
        value = normalized * (action_max - action_min) + action_min
        action.append(value)
    return action
```

---

## 13.4 Fine-tuning VLA

```python
from transformers import Trainer, TrainingArguments

# Prepare dataset
dataset = load_robot_demonstrations()

# Training arguments
training_args = TrainingArguments(
    output_dir="./vla_finetuned",
    num_train_epochs=10,
    per_device_train_batch_size=8,
    learning_rate=1e-5,
    logging_steps=100,
)

# Trainer
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

# Train
trainer.train()
```

---

## 13.5 Mini Project: Language-Controlled Grasping

```python
class VLARobot(Node):
    def __init__(self):
        super().__init__('vla_robot')
        
        # Load VLA model
        self.model = RT1ForConditionalGeneration.from_pretrained("google/rt-1-x")
        self.tokenizer = AutoTokenizer.from_pretrained("google/rt-1-x")
        
        # Publishers
        self.cmd_pub = self.create_publisher(JointTrajectory, '/arm/command', 10)
        
        # Camera subscriber
        self.image_sub = self.create_subscription(
            Image, '/camera/image', self.image_callback, 10)
        
        self.current_image = None
        
    def execute_command(self, text_command):
        if self.current_image is None:
            self.get_logger().warn('No image available')
            return
        
        # Prepare inputs
        inputs = self.tokenizer(
            text_command, 
            images=self.current_image, 
            return_tensors="pt"
        )
        
        # Generate actions
        outputs = self.model.generate(**inputs)
        actions = self.decode_actions(outputs)
        
        # Execute
        self.send_arm_command(actions)
        
    def image_callback(self, msg):
        self.current_image = self.bridge.imgmsg_to_cv2(msg, 'rgb8')
```

---

## Summary

✅ **VLA models**: Bridge vision, language, and actions
✅ **RT-1/RT-2**: State-of-the-art robotics transformers
✅ **Action tokenization**: Discrete representation of actions
✅ **Fine-tuning**: Adapt to your robot and tasks

---

## Next: Chapter 14 - LLM-Powered Planning
