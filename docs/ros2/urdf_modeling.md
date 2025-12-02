---
sidebar_position: 2
title: URDF & Robot Modeling
---

# Modeling the Body: URDF & Xacro

Before we can simulate a humanoid, we must define its physical structure. We use **URDF (Unified Robot Description Format)**, an XML format that describes the robot's links (bones) and joints (muscles).

## 1. The Structure of a URDF

A robot is a tree of **Links** connected by **Joints**.

### Links
A link has three critical components:
1.  **Visual:** What it looks like (meshes, colors).
2.  **Collision:** Simplified geometry for physics engines (boxes, cylinders). **Critical for simulation speed.**
3.  **Inertial:** Mass and moments of inertia. **Critical for physics stability.**

### Joints
Joints define how links move relative to each other.
- **Revolute:** Rotates around an axis (e.g., knee, elbow).
- **Fixed:** No movement (e.g., camera mounted on head).
- **Prismatic:** Slides along an axis.

## 2. Xacro: Cleaner Code

Raw URDF gets repetitive. **Xacro** is a macro language that allows us to use variables and math.

```xml
<xacro:macro name="leg" params="side">
  <link name="${side}_leg">
    <visual>
      <geometry>
        <cylinder length="0.5" radius="0.05"/>
      </geometry>
    </visual>
  </link>
</xacro:macro>

<xacro:leg side="left"/>
<xacro:leg side="right"/>
```

## 3. Simulation Considerations

For a stable simulation in Gazebo or Isaac Sim:
- **Accurate Inertia:** Do not guess! Use CAD tools to calculate inertia matrices. Bad inertia values cause robots to explode in simulation.
- **Collision Meshes:** Use simple shapes (primitives) for collision, not high-poly visual meshes.

## Practical Task
In this module, you will build a simple 4-DOF arm using Xacro and visualize it in `rviz2`.
