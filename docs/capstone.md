---
sidebar_position: 10
title: Capstone Project
---

# Capstone: The Butler Bot

Congratulations! You have learned the nervous system (ROS 2), the body (URDF), the simulator (Gazebo), the brain (Isaac ROS), and the mind (LLMs). Now, you must build **The Butler Bot**.

## The Mission
Your robot starts in the "Living Room". You will give it a spoken command:
> "I am hungry. Go to the kitchen and bring me a banana."

The robot must:
1.  **Understand:** Parse the command to extract `action: pick`, `object: banana`, `location: kitchen`.
2.  **Navigate:** Plan a path from Living Room to Kitchen using Nav2.
3.  **Perceive:** Use its camera to find the banana on the table.
4.  **Manipulate:** Use its arm to pick up the banana.
5.  **Return:** Navigate back to the Living Room.

## Requirements
- **Simulation:** The entire project must run in Gazebo.
- **Code:** All code must be in Python ROS 2 nodes.
- **AI:** You must use a Vision-Language-Action pipeline.

## Evaluation Criteria
- **Success Rate:** Does it actually bring the banana? (50%)
- **Code Quality:** Is the code modular and documented? (30%)
- **Demo Video:** A 2-minute screen recording of the simulation. (20%)
