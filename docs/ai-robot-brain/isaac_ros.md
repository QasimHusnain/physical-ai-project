---
sidebar_position: 1
title: NVIDIA Isaac ROS
---

# The AI Brain: NVIDIA Isaac ROS

To make a humanoid intelligent, we need high-performance perception. **NVIDIA Isaac ROS** is a collection of hardware-accelerated packages (GEMs) that run on NVIDIA GPUs (Jetson Orin, RTX).

## 1. Why Hardware Acceleration?
Processing HD camera feeds and running AI models (like YOLO) is too slow for a CPU. Isaac ROS uses the GPU to make this fast enough for real-time robotics (30+ FPS).

## 2. Key GEMs for Humanoids

### Isaac ROS VSLAM
Visual SLAM (Simultaneous Localization and Mapping). It uses stereo cameras to figure out where the robot is in the room.
- **Input:** Stereo Images (Left/Right).
- **Output:** Robot Pose (`/tf`), Odometry.

### Isaac ROS Nvblox
Builds a 3D map of the world in real-time using a GPU-accelerated voxel grid.
- **Use Case:** Avoiding obstacles that aren't on the 2D map (like a table overhang).

### Isaac ROS Object Detection
Runs models like YOLOv8 or DOPE (Deep Object Pose Estimation) to find objects.
- **Output:** Bounding boxes and 3D poses of objects (e.g., "Cup is at x=0.5, y=0.2").

## 3. Installation
Isaac ROS runs best in a **Docker container** provided by NVIDIA.
```bash
# Example command to launch Isaac ROS container
./scripts/run_dev.sh
```
