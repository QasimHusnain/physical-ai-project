---
sidebar_position: 7
title: "Chapter 7: Gazebo Simulation"
---

# Chapter 7: Gazebo Simulation

## Learning Objectives
- [ ] Set up Gazebo for robot simulation
- [ ] Create simulation worlds
- [ ] Simulate sensors (camera, LiDAR, IMU)
- [ ] Write Gazebo plugins
- [ ] Build a warehouse robot simulation (Mini Project)

## Prerequisites
- Chapter 6 completed
- Gazebo installed

---

## 7.1 Installing Gazebo

```bash
# Install Gazebo Fortress (recommended for ROS 2 Humble)
sudo apt install ros-humble-gazebo-ros-pkgs
sudo apt install ros-humble-gazebo-ros2-control
```

---

## 7.2 Creating a World File

```xml
<?xml version="1.0"?>
<sdf version="1.6">
  <world name="warehouse">
    <!-- Physics -->
    <physics type="ode">
      <real_time_update_rate>1000</real_time_update_rate>
      <max_step_size>0.001</max_step_size>
    </physics>
    
    <!-- Sun (lighting) -->
    <include>
      <uri>model://sun</uri>
    </include>
    
    <!-- Ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>
    
    <!-- Add obstacles -->
    <model name="box1">
      <pose>2 2 0.5 0 0 0</pose>
      <static>true</static>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box><size>1 1 1</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>1 1 1</size></box>
          </geometry>
        </visual>
      </link>
    </model>
    
  </world>
</sdf>
```

---

## 7.3 Simulating Sensors

### Camera Plugin

```xml
<sensor name="camera" type="camera">
  <update_rate>30</update_rate>
  <camera>
    <horizontal_fov>1.047</horizontal_fov>
    <image>
      <width>640</width>
      <height>480</height>
    </image>
  </camera>
  <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
    <ros>
      <namespace>/robot</namespace>
      <remapping>image_raw:=camera/image</remapping>
    </ros>
  </plugin>
</sensor>
```

### LiDAR Plugin

```xml
<sensor name="lidar" type="ray">
  <update_rate>10</update_rate>
  <ray>
    <scan>
      <horizontal>
        <samples>360</samples>
        <resolution>1</resolution>
        <min_angle>-3.14</min_angle>
        <max_angle>3.14</max_angle>
      </horizontal>
    </scan>
    <range>
      <min>0.1</min>
      <max>10.0</max>
    </range>
  </ray>
  <plugin name="lidar_controller" filename="libgazebo_ros_ray_sensor.so">
    <ros>
      <remapping>~/out:=scan</remapping>
    </ros>
  </plugin>
</sensor>
```

---

## 7.4 Launch File for Gazebo + Robot

```python
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node
import os

def generate_launch_description():
    # Path to URDF
    urdf_file = 'robot.urdf'
    
    return LaunchDescription([
        # Start Gazebo
        IncludeLaunchDescription(
            PythonLaunchDescriptionSource([
                os.path.join(get_package_share_directory('gazebo_ros'), 
                            'launch', 'gazebo.launch.py')
            ]),
            launch_arguments={'world': 'warehouse.world'}.items()
        ),
        
        # Spawn robot
        Node(
            package='gazebo_ros',
            executable='spawn_entity.py',
            arguments=['-entity', 'my_robot', '-file', urdf_file],
            output='screen'
        ),
    ])
```

---

## 7.5 Mini Project: Warehouse Navigation

Simulate a robot navigating a warehouse with obstacles!

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from sensor_msgs.msg import LaserScan
import numpy as np

class WarehouseNavigator(Node):
    def __init__(self):
        super().__init__('warehouse_navigator')
        
        # Publishers
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        
        # Subscribers
        self.scan_sub = self.create_subscription(
            LaserScan, '/scan', self.scan_callback, 10)
        
        self.obstacle_detected = False
        
    def scan_callback(self, msg):
        # Check for obstacles in front
        front_ranges = msg.ranges[len(msg.ranges)//2 - 30:len(msg.ranges)//2 + 30]
        min_distance = min(front_ranges)
        
        cmd = Twist()
        
        if min_distance < 0.5:  # Obstacle detected
            self.get_logger().warn(f'Obstacle at {min_distance:.2f}m! Turning...')
            cmd.angular.z = 0.5  # Turn
        else:
            cmd.linear.x = 0.3  # Move forward
            
        self.cmd_vel_pub.publish(cmd)

def main():
    rclpy.init()
    node = WarehouseNavigator()
    rclpy.spin(node)
```

---

## Summary

✅ **Gazebo**: Physics-accurate robot simulation
✅ **World files**: Define environments
✅ **Sensor simulation**: Camera, LiDAR, IMU
✅ **Plugins**: Extend Gazebo functionality
✅ **Mini Project**: Warehouse navigation with obstacle avoidance

---

## Next: Chapter 8 - Unity Integration

High-fidelity rendering and ML-Agents!
