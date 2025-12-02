---
sidebar_position: 3
title: Sim-to-Real Transfer
---

# Crossing the Gap: Sim-to-Real

**Sim-to-Real** is the hardest problem in robotics. A policy that runs perfectly in Gazebo often fails in the real world due to physics mismatches and sensor noise.

## 1. Strategies for Success

### Domain Randomization
Train your AI in a simulation that keeps changing.
- Randomize friction, mass, and motor strength.
- Randomize lighting and textures.
- **Result:** The real world just looks like another random variation of the simulation.

### System Identification
Measure your real robot's physical properties (mass distribution, joint friction) accurately and update your URDF.

## 2. Safety Controllers
Never trust a neural network completely. Always wrap your AI policy with a **Safety Controller**.
- **Rule-based:** "If tilt > 20 degrees, cut power."
- **Collision Check:** "If hand is too close to body, stop."

## 3. The Deployment Pipeline
1.  **Train** in Isaac Sim / Unity.
2.  **Validate** in Gazebo (physics check).
3.  **Deploy** to Robot (with safety tether).
4.  **Log Data** and refine the simulation.
