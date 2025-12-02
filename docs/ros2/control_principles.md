---
sidebar_position: 3
title: Control Principles
---

# Moving the Body: ros2_control

Once we have a body (URDF) and a nervous system (ROS 2), we need to control the muscles. **ros2_control** is the standard framework for robot control in ROS 2.

## 1. The Control Loop

Robotics is built on feedback loops.
1.  **Read State:** Where are the joints now? (Encoders)
2.  **Calculate Error:** Difference between *Goal* and *Current State*.
3.  **Compute Command:** How much force to apply? (PID Control).
4.  **Write Command:** Send voltage/current to motors.

## 2. ros2_control Architecture

`ros2_control` abstracts the hardware, allowing us to run the **exact same code** on a simulation and a real robot.

- **Hardware Interface:** The driver layer.
    - *Sim:* `gazebo_ros2_control`
    - *Real:* `my_robot_driver`
- **Resource Manager:** Manages access to joints.
- **Controllers:** The logic that moves the robot.

## 3. Common Controllers

### Joint Trajectory Controller
The most common controller for arms and legs. It takes a path (trajectory) and interpolates smooth motion between points.
- **Input:** `trajectory_msgs/JointTrajectory`
- **Use Case:** Walking gaits, arm reaching.

### Diff Drive Controller
For wheeled bases.
- **Input:** `geometry_msgs/Twist` (Velocity)

## 4. Tuning PID
For a humanoid to stand, your PID (Proportional-Integral-Derivative) gains must be tuned perfectly.
- **P (Proportional):** "Push harder if far away."
- **D (Derivative):** "Don't overshoot, slow down as you get close."
- **I (Integral):** "Fix small steady-state errors."

## Simulation-First Workflow
1.  Tune PID in Gazebo.
2.  Verify stability.
3.  Deploy to real hardware with **zero code changes**, only config changes.
