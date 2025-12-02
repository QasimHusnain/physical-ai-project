---
sidebar_position: 1
title: Gazebo Simulation
---

# The Digital Twin: Gazebo

A **Digital Twin** is a virtual replica of your physical robot and its environment. In modern robotics, we **never** run code on a real robot without testing it in simulation first.

## 1. Why Gazebo?
Gazebo is the standard simulator for ROS 2. It provides:
- **Physics Engine:** Simulates gravity, friction, and collisions.
- **Rendering:** Simulates what the robot's cameras see.
- **Sensor Simulation:** Simulates Lidar, IMU, GPS, etc.

## 2. Building a World
A "World" in Gazebo defines the environment.
- **SDF (Simulation Description Format):** The file format used for worlds and models in Gazebo.
- **Fuel:** An online library of free models (chairs, tables, buildings) you can drag and drop into your world.

### Example World SDF
```xml
<sdf version="1.6">
  <world name="default">
    <include>
      <uri>model://sun</uri>
    </include>
    <include>
      <uri>model://ground_plane</uri>
    </include>
  </world>
</sdf>
```

## 3. Simulating Sensors
To give your robot eyes, you add sensor plugins to your URDF.

### Camera Plugin Example
```xml
<sensor name="camera" type="camera">
  <camera>
    <horizontal_fov>1.047</horizontal_fov>
    <image>
      <width>640</width>
      <height>480</height>
    </image>
  </camera>
  <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
    <!-- ROS 2 Topic Configuration -->
  </plugin>
</sensor>
```

## 4. The Simulation Loop
1.  Launch Gazebo with your robot model.
2.  Launch your ROS 2 nodes.
3.  Your nodes "think" they are talking to real hardware, but they are talking to Gazebo plugins.
