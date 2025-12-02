---
sidebar_position: 6
title: "Chapter 6: Robot Modeling with URDF"
---

# Chapter 6: Robot Modeling with URDF

## Learning Objectives
- [ ] Understand URDF (Unified Robot Description Format)
- [ ] Create links and joints
- [ ] Use Xacro for modular robot descriptions
- [ ] Visualize robots in RViz
- [ ] Build a robot arm model (Mini Project)

## Prerequisites
- Chapters 4-5 completed

---

## 6.1 What is URDF?

URDF is an XML format for describing robot geometry, kinematics, and dynamics.

### Basic URDF Structure

```xml
<?xml version="1.0"?>
<robot name="my_robot">
  <!-- Links (rigid bodies) -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.5 0.5 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
  </link>
  
  <!-- Joints (connections between links) -->
  <joint name="base_to_arm" type="revolute">
    <parent link="base_link"/>
    <child link="arm_link"/>
    <origin xyz="0 0 0.05"/>
    <axis xyz="0 0 1"/>
    <limit lower="-3.14" upper="3.14" effort="10" velocity="1"/>
  </joint>
  
  <link name="arm_link">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="1.0"/>
      </geometry>
    </visual>
  </link>
</robot>
```

---

## 6.2 Joint Types

| Type | Description | Use Case |
|------|-------------|----------|
| **fixed** | No movement | Attaching sensors |
| **revolute** | Rotation (limited) | Robot arm joints |
| **continuous** | Rotation (unlimited) | Wheels |
| **prismatic** | Linear motion | Elevator, gripper |
| **floating** | 6 DOF | Humanoid base |

---

## 6.3 Xacro: Programmable URDF

Xacro adds macros, variables, and math to URDF.

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="robot">
  
  <!-- Properties (variables) -->
  <xacro:property name="link_length" value="1.0"/>
  <xacro:property name="link_radius" value="0.05"/>
  
  <!-- Macro for creating links -->
  <xacro:macro name="robot_link" params="name length">
    <link name="${name}">
      <visual>
        <geometry>
          <cylinder radius="${link_radius}" length="${length}"/>
        </geometry>
        <material name="grey">
          <color rgba="0.5 0.5 0.5 1"/>
        </material>
      </visual>
      <collision>
        <geometry>
          <cylinder radius="${link_radius}" length="${length}"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="1.0"/>
        <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
      </inertial>
    </link>
  </xacro:macro>
  
  <!-- Use the macro -->
  <xacro:robot_link name="link1" length="${link_length}"/>
  <xacro:robot_link name="link2" length="${link_length * 0.8}"/>
  
</robot>
```

**Convert Xacro to URDF**:
```bash
xacro robot.urdf.xacro > robot.urdf
```

---

## 6.4 Visualizing in RViz

```bash
# Install RViz
sudo apt install ros-humble-rviz2

# Launch RViz with robot model
ros2 launch urdf_tutorial display.launch.py model:=my_robot.urdf
```

---

## 6.5 Mini Project: 3-DOF Robot Arm

Complete URDF for a 3-link robot arm:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="robot_arm">
  
  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <cylinder radius="0.2" length="0.1"/>
      </geometry>
      <material name="grey"><color rgba="0.5 0.5 0.5 1"/></material>
    </visual>
  </link>
  
  <!-- Joint 1 (base rotation) -->
  <joint name="joint1" type="revolute">
    <parent link="base_link"/>
    <child link="link1"/>
    <origin xyz="0 0 0.05"/>
    <axis xyz="0 0 1"/>
    <limit lower="-3.14" upper="3.14" effort="10" velocity="1"/>
  </joint>
  
  <!-- Link 1 -->
  <link name="link1">
    <visual>
      <origin xyz="0 0 0.5"/>
      <geometry>
        <cylinder radius="0.05" length="1.0"/>
      </geometry>
      <material name="red"><color rgba="1 0 0 1"/></material>
    </visual>
  </link>
  
  <!-- Joint 2 -->
  <joint name="joint2" type="revolute">
    <parent link="link1"/>
    <child link="link2"/>
    <origin xyz="0 0 1.0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>
  
  <!-- Link 2 -->
  <link name="link2">
    <visual>
      <origin xyz="0 0 0.4"/>
      <geometry>
        <cylinder radius="0.04" length="0.8"/>
      </geometry>
      <material name="green"><color rgba="0 1 0 1"/></material>
    </visual>
  </link>
  
  <!-- Joint 3 -->
  <joint name="joint3" type="revolute">
    <parent link="link2"/>
    <child link="link3"/>
    <origin xyz="0 0 0.8"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="5" velocity="1"/>
  </joint>
  
  <!-- Link 3 (end effector) -->
  <link name="link3">
    <visual>
      <origin xyz="0 0 0.15"/>
      <geometry>
        <cylinder radius="0.03" length="0.3"/>
      </geometry>
      <material name="blue"><color rgba="0 0 1 1"/></material>
    </visual>
  </link>
  
</robot>
```

---

## Summary

✅ **URDF**: XML format for robot description
✅ **Links**: Rigid bodies with geometry
✅ **Joints**: Connections with motion constraints
✅ **Xacro**: Macros and variables for reusable URDF
✅ **RViz**: 3D visualization tool
✅ **Mini Project**: 3-DOF robot arm model

---

## Next: Chapter 7 - Gazebo Simulation

Learn to simulate physics and sensors!
