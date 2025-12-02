---
sidebar_position: 2
title: Unity Integration
---

# High-Fidelity Simulation: Unity

While Gazebo is great for physics and sensors, **Unity** offers superior visual fidelity and ease of environment creation. For Humanoid robots interacting with humans, realistic visuals are key for training Vision-Language Models.

## 1. ROS-TCP-Connector
Unity communicates with ROS 2 using the **ROS-TCP-Connector**.
- **ROS Side:** Runs a TCP endpoint node.
- **Unity Side:** Runs a C# script that serializes/deserializes ROS messages.

## 2. Importing URDF to Unity
Unity cannot read URDF files natively. We use the **URDF Importer** package.
1.  Drag and drop your URDF folder into Unity.
2.  Right-click the `.urdf` file -> "Import Robot".
3.  Unity automatically creates GameObjects with ArticulationBodies (Unity's physics components for robots).

## 3. Sim-to-Real Gap
The "Sim-to-Real Gap" is the difference in performance between simulation and the real world.
- **Visual Gap:** Real world has shadows, reflections, and dirt. Unity's HDRP (High Definition Render Pipeline) helps close this.
- **Physics Gap:** Real motors have friction and backlash. We add **Domain Randomization** (randomly changing friction, mass, colors) in Unity to make our AI robust.

## 4. Training in Unity
We can use **Unity ML-Agents** to train Reinforcement Learning (RL) policies.
- Train a humanoid to walk in Unity using PPO (Proximal Policy Optimization).
- Export the policy as an ONNX model.
- Run the ONNX model in a ROS 2 node on the real robot.
