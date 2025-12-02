---
sidebar_position: 2
title: Navigation (Nav2)
---

# Moving with Purpose: Nav2

**Nav2** is the industry-standard navigation stack for ROS 2. It tells the robot *how* to get from Point A to Point B without hitting anything.

## 1. The Architecture
Nav2 is a collection of action servers:
- **Planner:** Calculates the global path (e.g., A* algorithm). "I need to go through the hallway."
- **Controller:** Calculates local velocity commands to follow the path. "Turn left now to avoid the chair."
- **Recoveries:** What to do if stuck. "Spin around," "Back up."

## 2. Costmaps
Nav2 uses **Costmaps** to represent the world.
- **Global Costmap:** The static map of the building (walls).
- **Local Costmap:** What the robot sees right now (people, moving chairs).

## 3. Integrating with Humanoids
Humanoids are not differential drive robots (like Roombas). They walk.
- We often treat the humanoid as a "floating base" for navigation.
- Nav2 sends velocity commands (`cmd_vel`).
- A **Locomotion Controller** converts `cmd_vel` into footsteps.

## Practical Task
You will configure Nav2 to navigate your simulated robot through a Gazebo world using a pre-generated map.
