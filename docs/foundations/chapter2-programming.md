---
sidebar_position: 2
title: "Chapter 2: Programming Foundations for Robotics"
---

# Chapter 2: Programming Foundations for Robotics

## Learning Objectives

By the end of this chapter, you will be able to:

- [ ] Write Python programs for robot control
- [ ] Use object-oriented programming (OOP) for robotics
- [ ] Work with NumPy for sensor data processing
- [ ] Visualize robot data with Matplotlib
- [ ] Use Git for version control
- [ ] Build a 2D robot simulator (Mini Project)

## Prerequisites

- Chapter 1 completed
- Python 3.10+ installed
- Basic familiarity with programming concepts (variables, loops, functions)

---

## 2.1 Why Python for Robotics?

Python is the **lingua franca** of robotics and AI. Here's why:

| Feature | Why It Matters for Robotics |
|---------|----------------------------|
| **Easy to learn** | Focus on robot logic, not syntax |
| **Rich libraries** | NumPy, OpenCV, TensorFlow ready to use |
| **ROS 2 support** | `rclpy` is the official Python client |
| **Rapid prototyping** | Test ideas quickly before deploying to hardware |
| **Community** | Massive ecosystem of robot projects |

> **Real-World Analogy**: Python is like English—not the most efficient language, but everyone speaks it, so it's perfect for collaboration.

---

## 2.2 Python Essentials for Robotics

### Variables and Data Types

In robotics, you'll work with different types of data:

```python
# Robot state variables
robot_name = "Atlas"           # String: text data
battery_level = 85.5           # Float: decimal numbers
motor_count = 12               # Integer: whole numbers
is_moving = True               # Boolean: True/False
sensor_readings = [1.2, 3.4, 5.6]  # List: ordered collection

# Print robot status
print(f"Robot: {robot_name}")
print(f"Battery: {battery_level}%")
print(f"Motors: {motor_count}")
print(f"Moving: {is_moving}")
print(f"Sensors: {sensor_readings}")
```

### Functions: Reusable Robot Behaviors

Functions let you define robot actions once and reuse them:

```python
def calculate_distance(x1, y1, x2, y2):
    """
    Calculate Euclidean distance between two points.
    Used for path planning and obstacle detection.
    """
    import math
    return math.sqrt((x2 - x1)**2 + (y2 - y1)**2)

# Use the function
robot_pos = (0, 0)
goal_pos = (3, 4)
distance = calculate_distance(*robot_pos, *goal_pos)
print(f"Distance to goal: {distance:.2f} meters")  # Output: 5.00 meters
```

### Loops: Repetitive Robot Tasks

Robots do many repetitive tasks. Loops handle this:

```python
# Patrol a perimeter
waypoints = [(0, 0), (10, 0), (10, 10), (0, 10)]

for waypoint in waypoints:
    x, y = waypoint
    print(f"Moving to ({x}, {y})...")
    # In a real robot, this would send motor commands

# Sensor polling (checking sensors repeatedly)
sensor_active = True
readings = []

while sensor_active and len(readings) < 10:
    reading = 42  # Simulated sensor value
    readings.append(reading)
    print(f"Sensor reading {len(readings)}: {reading}")
    
    if reading > 100:  # Stop if threshold exceeded
        sensor_active = False
```

---

## 2.3 Object-Oriented Programming for Robots

### Why OOP?

Robots are complex systems with many components. OOP helps organize this complexity:

```
Robot
├── Sensors (Camera, LiDAR, IMU)
├── Actuators (Motors, Grippers)
├── Controller (Brain)
└── Battery (Power)
```

Each component is a **class** with its own properties and methods.

### Creating a Robot Class

```python
class Robot:
    """A simple mobile robot"""
    
    def __init__(self, name, x=0, y=0):
        """Initialize the robot"""
        self.name = name
        self.x = x  # Position in meters
        self.y = y
        self.battery = 100  # Percentage
        self.speed = 1.0  # meters per second
        
    def move(self, dx, dy):
        """Move the robot by dx, dy"""
        self.x += dx
        self.y += dy
        self.battery -= 0.1  # Moving drains battery
        print(f"{self.name} moved to ({self.x:.1f}, {self.y:.1f})")
        
    def charge(self):
        """Recharge the battery"""
        self.battery = 100
        print(f"{self.name} fully charged!")
        
    def status(self):
        """Print robot status"""
        print(f"--- {self.name} Status ---")
        print(f"Position: ({self.x:.1f}, {self.y:.1f})")
        print(f"Battery: {self.battery:.1f}%")

# Create and control a robot
my_robot = Robot("R2D2")
my_robot.status()

my_robot.move(5, 3)
my_robot.move(2, -1)
my_robot.status()

my_robot.charge()
my_robot.status()
```

**Output**:
```
--- R2D2 Status ---
Position: (0.0, 0.0)
Battery: 100.0%
R2D2 moved to (5.0, 3.0)
R2D2 moved to (7.0, 2.0)
--- R2D2 Status ---
Position: (7.0, 2.0)
Battery: 99.8%
R2D2 fully charged!
--- R2D2 Status ---
Position: (7.0, 2.0)
Battery: 100.0%
```

### Inheritance: Specialized Robots

Create specialized robots by inheriting from a base class:

```python
class HumanoidRobot(Robot):
    """A humanoid robot with additional capabilities"""
    
    def __init__(self, name, x=0, y=0):
        super().__init__(name, x, y)  # Call parent constructor
        self.height = 1.8  # meters
        self.arm_count = 2
        
    def wave(self):
        """Wave hello"""
        print(f"{self.name} waves with {self.arm_count} arms! 👋")
        
    def speak(self, message):
        """Say something"""
        print(f"{self.name} says: '{message}'")

# Create a humanoid
atlas = HumanoidRobot("Atlas", x=0, y=0)
atlas.status()  # Inherited from Robot
atlas.wave()    # New method
atlas.speak("Hello, I am a humanoid robot!")
```

---

## 2.4 NumPy: The Robot's Calculator

NumPy is essential for processing sensor data and performing mathematical operations.

### Why NumPy?

- **Fast**: Operations on arrays are 10-100x faster than Python lists
- **Convenient**: Built-in functions for common robot math
- **Standard**: All robotics libraries use NumPy

### Basic NumPy Operations

```python
import numpy as np

# Sensor readings (e.g., LiDAR distances in meters)
distances = np.array([1.2, 3.4, 2.1, 5.6, 4.3])

print(f"Min distance: {np.min(distances)} m")
print(f"Max distance: {np.max(distances)} m")
print(f"Average distance: {np.mean(distances):.2f} m")
print(f"Closest obstacle: {np.argmin(distances)}")  # Index of minimum
```

### Coordinate Transformations

Robots constantly convert between coordinate systems:

```python
# Robot's position in world coordinates
robot_position = np.array([5, 3])

# Object detected at (2, 1) relative to robot
object_relative = np.array([2, 1])

# Object's position in world coordinates
object_world = robot_position + object_relative
print(f"Object in world: {object_world}")  # [7, 4]

# Rotation matrix (rotate by 90 degrees)
theta = np.pi / 2  # 90 degrees in radians
rotation_matrix = np.array([
    [np.cos(theta), -np.sin(theta)],
    [np.sin(theta),  np.cos(theta)]
])

# Rotate the object position
object_rotated = rotation_matrix @ object_relative
print(f"Object rotated: {object_rotated}")
```

### Filtering Noisy Sensor Data

Real sensors are noisy. NumPy helps clean the data:

```python
# Simulated noisy sensor readings
np.random.seed(42)
true_distance = 5.0
noise = np.random.normal(0, 0.5, 100)  # Mean=0, std=0.5
noisy_readings = true_distance + noise

# Moving average filter
window_size = 10
filtered = np.convolve(noisy_readings, np.ones(window_size)/window_size, mode='valid')

print(f"True distance: {true_distance} m")
print(f"Noisy average: {np.mean(noisy_readings):.2f} m")
print(f"Filtered average: {np.mean(filtered):.2f} m")
```

---

## 2.5 Matplotlib: Visualizing Robot Data

Visualization helps debug and understand robot behavior.

### Plotting Robot Paths

```python
import matplotlib.pyplot as plt

# Robot's path over time
x_positions = [0, 1, 2, 3, 4, 5]
y_positions = [0, 1, 1.5, 2, 2.5, 3]

plt.figure(figsize=(8, 6))
plt.plot(x_positions, y_positions, 'b-o', label='Robot Path')
plt.scatter([0], [0], color='green', s=100, label='Start', zorder=5)
plt.scatter([5], [3], color='red', s=100, label='Goal', zorder=5)
plt.xlabel('X Position (m)')
plt.ylabel('Y Position (m)')
plt.title('Robot Navigation Path')
plt.legend()
plt.grid(True)
plt.axis('equal')
plt.show()
```

### Visualizing Sensor Data

```python
# LiDAR scan (360 degrees)
angles = np.linspace(0, 2*np.pi, 360)
distances = 5 + np.random.rand(360) * 2  # Random obstacles

plt.figure(figsize=(8, 8))
ax = plt.subplot(111, projection='polar')
ax.plot(angles, distances)
ax.set_title('LiDAR Scan')
ax.set_ylim(0, 10)
plt.show()
```

---

## 2.6 Version Control with Git

Git tracks changes to your code—essential for robotics projects!

### Why Git for Robotics?

- **Backup**: Never lose your code
- **Collaboration**: Work with teammates
- **Experimentation**: Try new ideas safely
- **History**: See what changed and when

### Basic Git Workflow

```bash
# Initialize a repository
cd ~/robotics_project
git init

# Check status
git status

# Add files
git add robot_controller.py
git add sensor_driver.py

# Commit changes
git commit -m "Add initial robot controller and sensor driver"

# Create a branch for experiments
git branch feature-new-navigation
git checkout feature-new-navigation

# Make changes, then merge back
git checkout main
git merge feature-new-navigation
```

### .gitignore for Robotics

Create a `.gitignore` file to exclude unnecessary files:

```
# Python
__pycache__/
*.pyc
*.pyo

# ROS
build/
install/
log/

# Data files
*.bag
*.csv
*.log

# IDE
.vscode/
.idea/
```

---

## 2.7 Mini Project: 2D Robot Simulator

Let's build a complete 2D robot simulator using everything you've learned!

### Project Requirements

Create a program that:
1. Simulates a robot moving in a 2D grid
2. Detects obstacles
3. Visualizes the robot's path
4. Saves the simulation data

### Complete Code

```python
#!/usr/bin/env python3
"""
2D Robot Simulator
A simple simulator for a mobile robot navigating a 2D environment.
"""

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle

class Environment:
    """2D environment with obstacles"""
    
    def __init__(self, width=10, height=10):
        self.width = width
        self.height = height
        self.obstacles = []
        
    def add_obstacle(self, x, y, width, height):
        """Add a rectangular obstacle"""
        self.obstacles.append((x, y, width, height))
        
    def is_collision(self, x, y, robot_radius=0.3):
        """Check if position collides with obstacles"""
        # Check boundaries
        if x < 0 or x > self.width or y < 0 or y > self.height:
            return True
            
        # Check obstacles
        for ox, oy, ow, oh in self.obstacles:
            if (ox <= x <= ox + ow and oy <= y <= oy + oh):
                return True
        return False

class MobileRobot:
    """A simple mobile robot"""
    
    def __init__(self, x, y, environment):
        self.x = x
        self.y = y
        self.theta = 0  # Orientation in radians
        self.env = environment
        self.path = [(x, y)]
        
    def move_to(self, target_x, target_y, step_size=0.1):
        """Move towards a target position"""
        dx = target_x - self.x
        dy = target_y - self.y
        distance = np.sqrt(dx**2 + dy**2)
        
        if distance < step_size:
            return True  # Reached target
            
        # Normalize direction
        dx /= distance
        dy /= distance
        
        # Proposed new position
        new_x = self.x + dx * step_size
        new_y = self.y + dy * step_size
        
        # Check for collision
        if not self.env.is_collision(new_x, new_y):
            self.x = new_x
            self.y = new_y
            self.path.append((self.x, self.y))
            return False
        else:
            print("⚠️  Collision detected! Stopping.")
            return True

def visualize_simulation(robot, env):
    """Visualize the robot and environment"""
    fig, ax = plt.subplots(figsize=(10, 10))
    
    # Draw environment boundaries
    ax.set_xlim(0, env.width)
    ax.set_ylim(0, env.height)
    ax.set_aspect('equal')
    ax.grid(True, alpha=0.3)
    
    # Draw obstacles
    for ox, oy, ow, oh in env.obstacles:
        obstacle = Rectangle((ox, oy), ow, oh, 
                            facecolor='red', alpha=0.5, label='Obstacle')
        ax.add_patch(obstacle)
    
    # Draw robot path
    path = np.array(robot.path)
    ax.plot(path[:, 0], path[:, 1], 'b-', linewidth=2, label='Path')
    
    # Draw start and end
    ax.plot(path[0, 0], path[0, 1], 'go', markersize=15, label='Start')
    ax.plot(path[-1, 0], path[-1, 1], 'r*', markersize=20, label='End')
    
    # Draw robot
    robot_circle = Circle((robot.x, robot.y), 0.3, 
                          facecolor='blue', alpha=0.7)
    ax.add_patch(robot_circle)
    
    ax.set_xlabel('X (meters)')
    ax.set_ylabel('Y (meters)')
    ax.set_title('2D Robot Simulator')
    ax.legend()
    
    plt.show()

# Main simulation
if __name__ == "__main__":
    print("🤖 Starting 2D Robot Simulator...")
    
    # Create environment
    env = Environment(width=10, height=10)
    env.add_obstacle(3, 3, 2, 2)  # Obstacle at (3,3) with size 2x2
    env.add_obstacle(7, 1, 1, 4)  # Another obstacle
    
    # Create robot
    robot = MobileRobot(x=1, y=1, environment=env)
    
    # Define waypoints
    waypoints = [(5, 5), (8, 8), (9, 2)]
    
    # Navigate to each waypoint
    for i, (target_x, target_y) in enumerate(waypoints):
        print(f"\n📍 Navigating to waypoint {i+1}: ({target_x}, {target_y})")
        
        reached = False
        max_steps = 1000
        steps = 0
        
        while not reached and steps < max_steps:
            reached = robot.move_to(target_x, target_y)
            steps += 1
            
        if reached:
            print(f"✅ Reached waypoint {i+1} in {steps} steps")
        else:
            print(f"❌ Failed to reach waypoint {i+1}")
    
    print(f"\n🏁 Simulation complete!")
    print(f"Total path length: {len(robot.path)} points")
    
    # Visualize
    visualize_simulation(robot, env)
```

### Running the Simulator

```bash
python3 robot_simulator.py
```

You should see:
1. Console output showing the robot's progress
2. A visualization window with the robot's path and obstacles

### Challenge Exercises

1. **Add sensor simulation**: Give the robot a "LiDAR" that detects obstacles
2. **Implement obstacle avoidance**: Make the robot navigate around obstacles automatically
3. **Add rotation**: Track the robot's orientation and turn towards targets
4. **Save data**: Export the path to a CSV file

---

## 2.8 Quiz

1. **Why is Python preferred for robotics?**
   - A) It's the fastest language
   - B) It has rich libraries and is easy to learn
   - C) It's the only language ROS supports
   - D) It uses less memory

2. **What is the purpose of OOP in robotics?**
   - A) Make code run faster
   - B) Organize complex robot systems
   - C) Reduce file size
   - D) Improve graphics

3. **What does NumPy provide?**
   - A) Fast array operations
   - B) 3D graphics
   - C) Web servers
   - D) Database access

4. **Why use Git for robotics projects?**
   - A) It makes code run faster
   - B) It provides version control and collaboration
   - C) It's required by ROS
   - D) It compiles Python

5. **In the mini project, what does `is_collision()` do?**
   - A) Crashes the robot
   - B) Checks if a position hits an obstacle
   - C) Draws obstacles
   - D) Moves the robot

**Answers**: 1-B, 2-B, 3-A, 4-B, 5-B

---

## 2.9 Summary

You've learned the programming foundations for robotics:

✅ **Python essentials**: variables, functions, loops
✅ **OOP**: classes, inheritance for robot components
✅ **NumPy**: fast array operations for sensor data
✅ **Matplotlib**: visualizing robot paths and sensors
✅ **Git**: version control for robotics projects
✅ **Mini Project**: Built a complete 2D robot simulator

---

## 2.10 Next Chapter Preview

In **Chapter 3: Mathematics for Robotics**, you'll learn:
- Linear algebra for robot transformations
- Coordinate systems and frames
- Rotation representations (Euler angles, quaternions)
- Kinematics basics
- **Mini Project**: 3D transformation visualizer

**Get ready for the math that makes robots move!** 🧮

---

*This chapter is part of the Physical AI & Humanoid Robotics textbook by Panaversity.*
