---
sidebar_position: 1
title: ROS 2 Foundations
---

# ROS 2: The Robotic Nervous System

To build a humanoid robot, we first need a nervous system. **ROS 2 (Robot Operating System 2)** provides the communication infrastructure that allows different parts of our robot's "brain" and "body" to talk to each other.

In this course, we focus on **ROS 2 Humble** using **Python**. We prioritize practical implementation over deep architectural theory.

## 1. Nodes: The Neurons

A **Node** is a single process that performs a specific computation. In a humanoid, one node might read camera data, another might calculate joint angles, and a third might send motor commands.

### Python Example: A Simple Node
```python
import rclpy
from rclpy.node import Node

class HumanoidBrain(Node):
    def __init__(self):
        super().__init__('humanoid_brain')
        self.get_logger().info('Humanoid Brain is Online')

def main(args=None):
    rclpy.init(args=args)
    node = HumanoidBrain()
    rclpy.spin(node)
    rclpy.shutdown()
```

## 2. Topics: The Nerves

**Topics** are the primary way nodes exchange information. It is a publish-subscribe model.
- **Publishers** send data (e.g., "I see a cup").
- **Subscribers** receive data (e.g., "Okay, I will grab the cup").

### Message Types
We use standard interfaces like `sensor_msgs` or `std_msgs`.
- `sensor_msgs/Image`: Camera data.
- `sensor_msgs/JointState`: Position of motors.

## 3. Services: The Reflexes

**Services** are for synchronous, request-response communication. Use these for quick queries or simple commands that must complete before moving on.
- **Example:** "Is the gripper open?" -> "Yes".

## 4. Actions: Complex Behaviors

**Actions** are for long-running behaviors that provide feedback.
- **Example:** "Walk to the door."
- **Feedback:** "Walking... 10% complete... 50% complete..."
- **Result:** "Arrived at door."

## Key Takeaway
Think of ROS 2 as the glue holding your AI system together. Your VLA model (the high-level brain) will send high-level commands via **Topics** or **Actions** to the lower-level controllers that move the motors.
