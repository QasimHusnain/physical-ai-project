---
sidebar_position: 3
title: "Chapter 3: Mathematics for Robotics"
---

# Chapter 3: Mathematics for Robotics

## Learning Objectives

By the end of this chapter, you will be able to:

- [ ] Understand vectors and matrices for robot motion
- [ ] Work with coordinate systems and transformations
- [ ] Represent rotations using Euler angles and quaternions
- [ ] Apply basic kinematics to robot arms
- [ ] Visualize 3D transformations
- [ ] Build a 3D transformation visualizer (Mini Project)

## Prerequisites

- Chapter 2 completed
- Basic algebra (high school level)
- NumPy installed

---

## 3.1 Why Math Matters for Robotics

> **Real-World Analogy**: Math is to robotics what grammar is to language. You can speak without knowing grammar, but you'll make mistakes. Similarly, you can program robots without math, but you won't understand *why* they move the way they do.

### What You'll Use Math For

| Task | Math Needed |
|------|-------------|
| **Moving a robot arm** | Linear algebra, kinematics |
| **Rotating a camera** | Rotation matrices, quaternions |
| **Planning a path** | Geometry, calculus |
| **Fusing sensor data** | Probability, statistics |
| **Training AI** | Calculus, linear algebra |

Don't worry—we'll build intuition first, then add the formulas!

---

## 2 Vectors: The Language of Position and Motion

### What is a Vector?

A vector is an arrow with:
- **Direction**: Where it points
- **Magnitude**: How long it is

In robotics, vectors represent:
- Positions (where the robot is)
- Velocities (how fast it's moving)
- Forces (what's pushing it)

### Vector Notation

```
Position vector: p = [x, y, z]
Example: Robot at (3, 4, 0) meters
```

### Vector Operations in Python

```python
import numpy as np

# Robot's position
robot_pos = np.array([3, 4, 0])

# Goal position
goal_pos = np.array([10, 8, 0])

# Vector from robot to goal
direction = goal_pos - robot_pos
print(f"Direction to goal: {direction}")  # [7, 4, 0]

# Distance to goal (magnitude)
distance = np.linalg.norm(direction)
print(f"Distance: {distance:.2f} meters")  # 8.06 meters

# Unit vector (direction only, magnitude = 1)
unit_direction = direction / distance
print(f"Unit direction: {unit_direction}")  # [0.87, 0.50, 0]
```

### Dot Product: Measuring Alignment

The dot product tells you how "aligned" two vectors are:

```python
# Robot's forward direction
robot_forward = np.array([1, 0, 0])

# Direction to goal
goal_direction = np.array([0.87, 0.50, 0])

# Dot product
alignment = np.dot(robot_forward, goal_direction)
print(f"Alignment: {alignment:.2f}")  # 0.87

# If alignment > 0: goal is in front
# If alignment = 0: goal is to the side
# If alignment < 0: goal is behind
```

### Cross Product: Finding Perpendicular Directions

The cross product gives a vector perpendicular to two others:

```python
# Two vectors
v1 = np.array([1, 0, 0])  # X-axis
v2 = np.array([0, 1, 0])  # Y-axis

# Cross product
perpendicular = np.cross(v1, v2)
print(f"Perpendicular: {perpendicular}")  # [0, 0, 1] (Z-axis)
```

**Use case**: Calculating torque (rotational force) on robot joints.

---

## 3.3 Matrices: Transforming the World

### What is a Matrix?

A matrix is a grid of numbers that transforms vectors:

```
Matrix A:
[a  b]
[c  d]

Transforms vector v = [x, y] to:
[a*x + b*y]
[c*x + d*y]
```

### Rotation Matrix (2D)

Rotate a point by angle θ:

```python
import numpy as np
import matplotlib.pyplot as plt

def rotate_2d(point, angle_degrees):
    """Rotate a 2D point by angle (in degrees)"""
    theta = np.radians(angle_degrees)
    
    # Rotation matrix
    R = np.array([
        [np.cos(theta), -np.sin(theta)],
        [np.sin(theta),  np.cos(theta)]
    ])
    
    return R @ point  # Matrix multiplication

# Original point
point = np.array([1, 0])

# Rotate by 90 degrees
rotated = rotate_2d(point, 90)
print(f"Original: {point}")
print(f"Rotated 90°: {rotated}")  # [0, 1]

# Visualize
angles = [0, 45, 90, 135, 180]
points = [rotate_2d(point, angle) for angle in angles]

plt.figure(figsize=(6, 6))
for i, (angle, p) in enumerate(zip(angles, points)):
    plt.arrow(0, 0, p[0], p[1], head_width=0.1, 
              length_includes_head=True, label=f'{angle}°')
plt.xlim(-1.5, 1.5)
plt.ylim(-1.5, 1.5)
plt.grid(True)
plt.axis('equal')
plt.legend()
plt.title('2D Rotation')
plt.show()
```

### Translation Matrix (Moving in Space)

To move a point, we use **homogeneous coordinates**:

```python
def translate_2d(point, dx, dy):
    """Translate a 2D point by (dx, dy)"""
    # Convert to homogeneous coordinates [x, y, 1]
    point_h = np.array([point[0], point[1], 1])
    
    # Translation matrix
    T = np.array([
        [1, 0, dx],
        [0, 1, dy],
        [0, 0, 1]
    ])
    
    # Transform
    result_h = T @ point_h
    return result_h[:2]  # Convert back to [x, y]

# Move point (1, 0) by (3, 4)
point = np.array([1, 0])
translated = translate_2d(point, 3, 4)
print(f"Translated: {translated}")  # [4, 4]
```

---

## 3.4 Coordinate Systems and Frames

### Why Multiple Frames?

Robots have many coordinate systems:

```
World Frame (fixed)
  └─> Robot Base Frame (moves with robot)
       └─> Camera Frame (attached to robot's head)
            └─> Object Frame (detected object)
```

### Example: Robot Arm

```python
class CoordinateFrame:
    """A 2D coordinate frame"""
    
    def __init__(self, x=0, y=0, theta=0):
        self.x = x
        self.y = y
        self.theta = theta  # Rotation in radians
        
    def transform_point(self, point):
        """Transform a point from this frame to world frame"""
        # Rotation
        c = np.cos(self.theta)
        s = np.sin(self.theta)
        R = np.array([[c, -s], [s, c]])
        
        # Rotate then translate
        rotated = R @ point
        return rotated + np.array([self.x, self.y])

# World frame
world = CoordinateFrame(0, 0, 0)

# Robot base at (5, 3), rotated 45 degrees
robot_base = CoordinateFrame(5, 3, np.pi/4)

# Object detected at (2, 0) in robot's frame
object_in_robot = np.array([2, 0])

# Transform to world frame
object_in_world = robot_base.transform_point(object_in_robot)
print(f"Object in world: {object_in_world}")
```

---

## 3.5 Rotations in 3D

### Euler Angles: Intuitive but Problematic

Euler angles describe rotation as three sequential rotations:
- **Roll**: Rotation around X-axis
- **Pitch**: Rotation around Y-axis
- **Yaw**: Rotation around Z-axis

```python
def euler_to_rotation_matrix(roll, pitch, yaw):
    """Convert Euler angles (in radians) to rotation matrix"""
    # Roll (X-axis)
    Rx = np.array([
        [1, 0, 0],
        [0, np.cos(roll), -np.sin(roll)],
        [0, np.sin(roll),  np.cos(roll)]
    ])
    
    # Pitch (Y-axis)
    Ry = np.array([
        [np.cos(pitch), 0, np.sin(pitch)],
        [0, 1, 0],
        [-np.sin(pitch), 0, np.cos(pitch)]
    ])
    
    # Yaw (Z-axis)
    Rz = np.array([
        [np.cos(yaw), -np.sin(yaw), 0],
        [np.sin(yaw),  np.cos(yaw), 0],
        [0, 0, 1]
    ])
    
    # Combined rotation: Rz * Ry * Rx
    return Rz @ Ry @ Rx

# Example: Rotate by 30° roll, 45° pitch, 60° yaw
R = euler_to_rotation_matrix(
    np.radians(30),
    np.radians(45),
    np.radians(60)
)
print("Rotation matrix:")
print(R)
```

**Problem**: Gimbal lock—when two axes align, you lose a degree of freedom.

### Quaternions: The Better Way

Quaternions represent rotation as 4 numbers: `[w, x, y, z]`

**Advantages**:
- No gimbal lock
- Smooth interpolation
- Efficient computation

```python
from scipy.spatial.transform import Rotation

# Create rotation from Euler angles
r = Rotation.from_euler('xyz', [30, 45, 60], degrees=True)

# Get quaternion
quat = r.as_quat()  # [x, y, z, w] format
print(f"Quaternion: {quat}")

# Get rotation matrix
R = r.as_matrix()
print("Rotation matrix:")
print(R)

# Rotate a vector
vector = np.array([1, 0, 0])
rotated = r.apply(vector)
print(f"Rotated vector: {rotated}")
```

**When to use what**:
- **Euler angles**: Human-readable, good for visualization
- **Quaternions**: Computation, interpolation, avoiding gimbal lock

---

## 3.6 Forward Kinematics: From Joints to Position

### What is Kinematics?

**Kinematics** studies motion without considering forces.

**Forward kinematics** answers: "If I set my robot's joints to these angles, where does the end effector (hand/gripper) end up?"

### 2-Link Planar Arm Example

```python
class TwoLinkArm:
    """A simple 2-link robot arm in 2D"""
    
    def __init__(self, L1=1.0, L2=1.0):
        self.L1 = L1  # Length of first link
        self.L2 = L2  # Length of second link
        
    def forward_kinematics(self, theta1, theta2):
        """
        Calculate end effector position given joint angles.
        theta1: angle of first joint (radians)
        theta2: angle of second joint (radians)
        Returns: (x, y) position of end effector
        """
        # Position of joint 1
        x1 = self.L1 * np.cos(theta1)
        y1 = self.L1 * np.sin(theta1)
        
        # Position of end effector
        x2 = x1 + self.L2 * np.cos(theta1 + theta2)
        y2 = y1 + self.L2 * np.sin(theta1 + theta2)
        
        return (x2, y2)
    
    def visualize(self, theta1, theta2):
        """Visualize the arm configuration"""
        # Joint positions
        x0, y0 = 0, 0  # Base
        x1 = self.L1 * np.cos(theta1)
        y1 = self.L1 * np.sin(theta1)
        x2, y2 = self.forward_kinematics(theta1, theta2)
        
        # Plot
        plt.figure(figsize=(8, 8))
        plt.plot([x0, x1], [y0, y1], 'b-o', linewidth=3, markersize=10, label='Link 1')
        plt.plot([x1, x2], [y1, y2], 'r-o', linewidth=3, markersize=10, label='Link 2')
        plt.plot(x2, y2, 'g*', markersize=20, label='End Effector')
        
        plt.xlim(-2.5, 2.5)
        plt.ylim(-2.5, 2.5)
        plt.grid(True)
        plt.axis('equal')
        plt.legend()
        plt.title(f'θ1={np.degrees(theta1):.1f}°, θ2={np.degrees(theta2):.1f}°')
        plt.show()

# Create arm
arm = TwoLinkArm(L1=1.0, L2=1.0)

# Test different configurations
configs = [
    (np.radians(30), np.radians(45)),
    (np.radians(90), np.radians(-45)),
    (np.radians(0), np.radians(90))
]

for theta1, theta2 in configs:
    x, y = arm.forward_kinematics(theta1, theta2)
    print(f"θ1={np.degrees(theta1):.0f}°, θ2={np.degrees(theta2):.0f}° → ({x:.2f}, {y:.2f})")
    arm.visualize(theta1, theta2)
```

---

## 3.7 Mini Project: 3D Transformation Visualizer

Build an interactive tool to visualize 3D transformations!

### Complete Code

```python
#!/usr/bin/env python3
"""
3D Transformation Visualizer
Visualize rotations and translations in 3D space.
"""

import numpy as np
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d import Axes3D
from scipy.spatial.transform import Rotation

class Frame3D:
    """A 3D coordinate frame"""
    
    def __init__(self, position=None, rotation=None):
        self.position = position if position is not None else np.array([0, 0, 0])
        self.rotation = rotation if rotation is not None else Rotation.identity()
        
    def get_axes(self, length=1.0):
        """Get the frame's axes vectors"""
        # Standard axes
        x_axis = np.array([length, 0, 0])
        y_axis = np.array([0, length, 0])
        z_axis = np.array([0, 0, length])
        
        # Rotate axes
        x_rotated = self.rotation.apply(x_axis)
        y_rotated = self.rotation.apply(y_axis)
        z_rotated = self.rotation.apply(z_axis)
        
        return x_rotated, y_rotated, z_rotated
    
    def transform_point(self, point):
        """Transform a point from this frame to world frame"""
        return self.rotation.apply(point) + self.position

def plot_frame(ax, frame, label="Frame", length=1.0):
    """Plot a coordinate frame"""
    x_axis, y_axis, z_axis = frame.get_axes(length)
    pos = frame.position
    
    # Plot axes
    ax.quiver(*pos, *x_axis, color='r', arrow_length_ratio=0.1, linewidth=2, label=f'{label} X')
    ax.quiver(*pos, *y_axis, color='g', arrow_length_ratio=0.1, linewidth=2, label=f'{label} Y')
    ax.quiver(*pos, *z_axis, color='b', arrow_length_ratio=0.1, linewidth=2, label=f'{label} Z')

def visualize_transformation():
    """Visualize a series of transformations"""
    fig = plt.figure(figsize=(15, 5))
    
    # World frame
    world_frame = Frame3D()
    
    # Transformed frames
    frames = [
        ("World", world_frame),
        ("Translated", Frame3D(position=np.array([2, 1, 0]))),
        ("Rotated", Frame3D(rotation=Rotation.from_euler('z', 45, degrees=True))),
        ("Both", Frame3D(
            position=np.array([2, 1, 0]),
            rotation=Rotation.from_euler('xyz', [30, 45, 60], degrees=True)
        ))
    ]
    
    # Plot each transformation
    for i, (name, frame) in enumerate(frames):
        ax = fig.add_subplot(1, 4, i+1, projection='3d')
        
        # Plot world frame (gray)
        plot_frame(ax, world_frame, "World", length=0.5)
        
        # Plot transformed frame
        if name != "World":
            plot_frame(ax, frame, name, length=1.0)
        
        # Set limits
        ax.set_xlim([-2, 3])
        ax.set_ylim([-2, 3])
        ax.set_zlim([-2, 3])
        ax.set_xlabel('X')
        ax.set_ylabel('Y')
        ax.set_zlabel('Z')
        ax.set_title(name)
        ax.legend()
    
    plt.tight_layout()
    plt.show()

def animate_rotation():
    """Animate a rotating frame"""
    fig = plt.figure(figsize=(10, 10))
    ax = fig.add_subplot(111, projection='3d')
    
    # World frame
    world_frame = Frame3D()
    plot_frame(ax, world_frame, "World", length=0.5)
    
    # Rotating frame
    for angle in range(0, 360, 15):
        ax.cla()  # Clear previous frame
        
        # Plot world
        plot_frame(ax, world_frame, "World", length=0.5)
        
        # Plot rotating frame
        rotating_frame = Frame3D(
            position=np.array([1, 0, 0]),
            rotation=Rotation.from_euler('z', angle, degrees=True)
        )
        plot_frame(ax, rotating_frame, f"Rotated {angle}°", length=1.0)
        
        # Set limits
        ax.set_xlim([-2, 3])
        ax.set_ylim([-2, 3])
        ax.set_zlim([-2, 3])
        ax.set_xlabel('X')
        ax.set_ylabel('Y')
        ax.set_zlabel('Z')
        ax.set_title(f'Rotation Animation: {angle}°')
        
        plt.pause(0.1)
    
    plt.show()

if __name__ == "__main__":
    print("🔄 3D Transformation Visualizer")
    print("\n1. Static transformations")
    visualize_transformation()
    
    print("\n2. Rotation animation")
    print("Close the window to continue...")
    animate_rotation()
    
    print("\n✅ Visualization complete!")
```

### Running the Visualizer

```bash
python3 transform_visualizer.py
```

### Challenge Exercises

1. **Add user input**: Let users specify rotation angles
2. **Chain transformations**: Visualize robot arm with multiple joints
3. **Inverse kinematics**: Given a target position, find joint angles
4. **Quaternion interpolation**: Smoothly interpolate between two orientations

---

## 3.8 Quiz

1. **What does a vector represent in robotics?**
   - A) Only position
   - B) Position, velocity, or force
   - C) Only rotation
   - D) Color

2. **What is the dot product used for?**
   - A) Measuring alignment between vectors
   - B) Creating perpendicular vectors
   - C) Rotating vectors
   - D) Translating points

3. **Why use quaternions instead of Euler angles?**
   - A) They're easier to understand
   - B) They avoid gimbal lock
   - C) They use less memory
   - D) They're faster to compute

4. **What does forward kinematics calculate?**
   - A) Joint angles from position
   - B) Position from joint angles
   - C) Forces on joints
   - D) Robot speed

5. **What are homogeneous coordinates used for?**
   - A) Representing colors
   - B) Combining rotation and translation
   - C) Measuring distance
   - D) Storing sensor data

**Answers**: 1-B, 2-A, 3-B, 4-B, 5-B

---

## 3.9 Summary

You've mastered the mathematics of robotics:

✅ **Vectors**: Position, velocity, and direction
✅ **Matrices**: Transformations and rotations
✅ **Coordinate frames**: Multiple reference systems
✅ **Euler angles & quaternions**: Representing 3D rotations
✅ **Forward kinematics**: From joint angles to end effector position
✅ **Mini Project**: Built a 3D transformation visualizer

---

## 3.10 Next Steps

**Congratulations!** You've completed **Part I: Foundations**.

You now have:
- ✅ Understanding of Physical AI
- ✅ Python programming skills
- ✅ Mathematical foundations

**Next up: Part II - ROS 2 Fundamentals**

In **Chapter 4: ROS 2 Architecture**, you'll learn:
- The ROS 2 communication model
- Creating nodes, topics, and services
- Building your first ROS 2 package
- **Mini Project**: Multi-node robot controller

**Get ready to bring your robots to life!** 🤖

---

*This chapter is part of the Physical AI & Humanoid Robotics textbook by Panaversity.*
