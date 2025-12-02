---
sidebar_position: 4
title: "Chapter 4: ROS 2 Architecture & Philosophy"
---

# Chapter 4: ROS 2 Architecture & Philosophy

## Learning Objectives

By the end of this chapter, you will be able to:

- [ ] Understand what ROS 2 is and why it exists
- [ ] Explain the ROS 2 communication model (nodes, topics, services, actions)
- [ ] Set up a ROS 2 workspace
- [ ] Create your first ROS 2 node in Python
- [ ] Use ROS 2 command-line tools
- [ ] Build a simple multi-node system (Mini Project)

## Prerequisites

- Chapters 1-3 completed
- Ubuntu 22.04 with ROS 2 Humble installed
- Basic Python knowledge

---

## 4.1 What is ROS 2?

### The Robot Operating System (That's Not an OS)

**ROS 2** stands for **Robot Operating System 2**, but it's not an operating system like Windows or Linux. Instead, it's:

> **A middleware framework** that helps different parts of a robot talk to each other.

**Real-World Analogy**: Think of a restaurant kitchen:
- **Chefs** (robot components) need to coordinate
- **Orders** (messages) flow between stations
- **Kitchen manager** (ROS 2) ensures smooth communication
- Each chef doesn't need to know how others work, just what messages to send/receive

### Why ROS 2 Exists

Building a robot involves many components:

```
Robot System
├── Sensors (Camera, LiDAR, IMU)
├── Perception (Object detection, SLAM)
├── Planning (Path planning, decision making)
├── Control (Motor commands, PID loops)
└── Actuators (Motors, grippers)
```

**Without ROS 2**: You'd write custom code to connect everything. Nightmare! 😱

**With ROS 2**: Components communicate through standardized interfaces. Easy! 🎉

### ROS 1 vs ROS 2

| Feature | ROS 1 | ROS 2 |
|---------|-------|-------|
| **Real-time** | ❌ No | ✅ Yes (DDS middleware) |
| **Security** | ❌ Minimal | ✅ Built-in encryption |
| **Multi-robot** | ⚠️ Difficult | ✅ Native support |
| **Windows/Mac** | ⚠️ Limited | ✅ Full support |
| **Production** | ⚠️ Research-focused | ✅ Industry-ready |

**Bottom line**: ROS 2 is the future. All new projects should use it.

---

## 4.2 Core Concepts

### Nodes: The Building Blocks

A **node** is a single-purpose program that does one thing well.

**Examples**:
- Camera driver node (publishes images)
- Object detector node (finds objects in images)
- Motor controller node (moves the robot)

**Philosophy**: "Do one thing and do it well" (Unix philosophy)

```python
# Pseudocode for a simple node
class CameraNode:
    def __init__(self):
        self.camera = Camera()
        
    def run(self):
        while True:
            image = self.camera.capture()
            self.publish(image)  # Send to other nodes
```

### Topics: The Information Highways

**Topics** are named channels where nodes publish and subscribe to messages.

**Real-World Analogy**: Radio stations
- **Publisher** = Radio station broadcasting
- **Topic** = Radio frequency (e.g., 101.5 FM)
- **Subscriber** = Car radios tuned to that frequency

```
┌─────────────┐         /camera/image        ┌──────────────┐
│ Camera Node │ ───────────────────────────> │ Detector Node│
│ (Publisher) │                              │ (Subscriber) │
└─────────────┘                              └──────────────┘
```

**Key properties**:
- **Many-to-many**: Multiple publishers and subscribers allowed
- **Asynchronous**: Fire-and-forget (no response expected)
- **Typed**: Messages have defined structure

### Services: Request-Response

**Services** are for request-response interactions (like function calls).

**Real-World Analogy**: Ordering at a restaurant
- You ask for food (request)
- Kitchen prepares it
- Waiter brings it back (response)

```
┌─────────────┐    /get_battery_level    ┌──────────────┐
│ Monitor Node│ ──────────────────────>  │ Battery Node │
│  (Client)   │ <──────────────────────  │  (Server)    │
└─────────────┘    Response: 85%         └──────────────┘
```

**When to use**:
- Getting current state (battery level, position)
- Triggering one-time actions (take photo, calibrate sensor)

### Actions: Long-Running Tasks

**Actions** are for tasks that take time and provide feedback.

**Real-World Analogy**: Ordering a pizza
- You place order (goal)
- Get updates ("Pizza in oven", "Out for delivery") (feedback)
- Receive pizza (result)
- Can cancel anytime

```
┌─────────────┐      /navigate_to_goal       ┌──────────────┐
│ Planner Node│ ──────────────────────────>  │  Nav Node    │
│  (Client)   │ <────── Feedback: 50% ────── │  (Server)    │
│             │ <────── Result: Success ───  │              │
└─────────────┘                              └──────────────┘
```

**When to use**:
- Navigation (takes seconds/minutes)
- Grasping objects (multi-step process)
- Any task that needs progress updates

---

## 4.3 ROS 2 Architecture

### The DDS Middleware

ROS 2 uses **DDS (Data Distribution Service)** for communication:

```
┌──────────────────────────────────────────────┐
│           Your ROS 2 Nodes                   │
├──────────────────────────────────────────────┤
│           ROS 2 Client Library (rclpy)       │
├──────────────────────────────────────────────┤
│           DDS Middleware (FastDDS)           │
├──────────────────────────────────────────────┤
│           Network (UDP/TCP)                  │
└──────────────────────────────────────────────┘
```

**Benefits of DDS**:
- **Real-time** performance
- **Quality of Service** (QoS) settings
- **Discovery**: Nodes find each other automatically
- **Security**: Encryption and authentication

### Quality of Service (QoS)

QoS lets you tune reliability vs. performance:

| Profile | Reliability | Use Case |
|---------|-------------|----------|
| **Best Effort** | May drop messages | Sensor streams (OK to miss some) |
| **Reliable** | Guaranteed delivery | Commands (can't miss!) |

```python
from rclpy.qos import QoSProfile, ReliabilityPolicy

# For sensor data (OK to drop some frames)
sensor_qos = QoSProfile(
    reliability=ReliabilityPolicy.BEST_EFFORT,
    depth=10
)

# For critical commands
command_qos = QoSProfile(
    reliability=ReliabilityPolicy.RELIABLE,
    depth=10
)
```

---

## 4.4 Setting Up Your ROS 2 Workspace

### Workspace Structure

A ROS 2 workspace organizes your packages:

```
ros2_ws/
├── src/              # Source code
│   ├── package_1/
│   ├── package_2/
│   └── package_3/
├── build/            # Build artifacts (auto-generated)
├── install/          # Installed packages (auto-generated)
└── log/              # Build logs (auto-generated)
```

### Creating a Workspace

```bash
# Create workspace
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws

# Build (even though src is empty)
colcon build

# Source the workspace
source install/setup.bash

# Add to .bashrc for convenience
echo "source ~/ros2_ws/install/setup.bash" >> ~/.bashrc
```

### Creating Your First Package

```bash
cd ~/ros2_ws/src

# Create a Python package
ros2 pkg create --build-type ament_python my_first_package

# Package structure
my_first_package/
├── package.xml       # Package metadata
├── setup.py          # Python package setup
├── setup.cfg         # Configuration
├── my_first_package/ # Python module
│   └── __init__.py
└── resource/
    └── my_first_package
```

---

## 4.5 Your First ROS 2 Node

Let's create a simple "Hello World" node!

### The Talker Node (Publisher)

Create `~/ros2_ws/src/my_first_package/my_first_package/talker.py`:

```python
#!/usr/bin/env python3
"""
Talker Node - Publishes messages to a topic
"""

import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class TalkerNode(Node):
    def __init__(self):
        # Initialize the node with a name
        super().__init__('talker')
        
        # Create a publisher
        self.publisher_ = self.create_publisher(
            String,           # Message type
            'chatter',        # Topic name
            10                # Queue size
        )
        
        # Create a timer (publish every 1 second)
        self.timer = self.create_timer(1.0, self.timer_callback)
        
        self.counter = 0
        self.get_logger().info('Talker node started!')
        
    def timer_callback(self):
        """Called every second to publish a message"""
        msg = String()
        msg.data = f'Hello ROS 2! Count: {self.counter}'
        
        self.publisher_.publish(msg)
        self.get_logger().info(f'Published: "{msg.data}"')
        
        self.counter += 1

def main(args=None):
    # Initialize ROS 2
    rclpy.init(args=args)
    
    # Create the node
    node = TalkerNode()
    
    # Spin (keep the node running)
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    
    # Cleanup
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### The Listener Node (Subscriber)

Create `~/ros2_ws/src/my_first_package/my_first_package/listener.py`:

```python
#!/usr/bin/env python3
"""
Listener Node - Subscribes to messages from a topic
"""

import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class ListenerNode(Node):
    def __init__(self):
        super().__init__('listener')
        
        # Create a subscriber
        self.subscription = self.create_subscription(
            String,                    # Message type
            'chatter',                 # Topic name
            self.listener_callback,    # Callback function
            10                         # Queue size
        )
        
        self.get_logger().info('Listener node started!')
        
    def listener_callback(self, msg):
        """Called whenever a message is received"""
        self.get_logger().info(f'Received: "{msg.data}"')

def main(args=None):
    rclpy.init(args=args)
    node = ListenerNode()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Configuring the Package

Edit `setup.py` to add entry points:

```python
from setuptools import setup

package_name = 'my_first_package'

setup(
    name=package_name,
    version='0.0.1',
    packages=[package_name],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='Your Name',
    maintainer_email='your.email@example.com',
    description='My first ROS 2 package',
    license='Apache License 2.0',
    entry_points={
        'console_scripts': [
            'talker = my_first_package.talker:main',
            'listener = my_first_package.listener:main',
        ],
    },
)
```

### Building and Running

```bash
# Build the package
cd ~/ros2_ws
colcon build --packages-select my_first_package

# Source the workspace
source install/setup.bash

# Run talker in one terminal
ros2 run my_first_package talker

# Run listener in another terminal (new terminal window)
source ~/ros2_ws/install/setup.bash
ros2 run my_first_package listener
```

**You should see**:
- Talker: Publishing messages every second
- Listener: Receiving and printing those messages

🎉 **Congratulations! You've created your first ROS 2 system!**

---

## 4.6 ROS 2 Command-Line Tools

### Essential Commands

```bash
# List all nodes
ros2 node list

# Get info about a node
ros2 node info /talker

# List all topics
ros2 topic list

# See messages on a topic
ros2 topic echo /chatter

# Get topic info
ros2 topic info /chatter

# Publish to a topic manually
ros2 topic pub /chatter std_msgs/msg/String "data: 'Manual message'"

# List all services
ros2 service list

# Call a service
ros2 service call /service_name service_type "request_data"

# Show message structure
ros2 interface show std_msgs/msg/String
```

### Debugging with `rqt_graph`

Visualize your ROS 2 system:

```bash
# Install rqt (if not already)
sudo apt install ros-humble-rqt*

# Run the graph viewer
rqt_graph
```

This shows nodes and topics as a graph—super helpful for debugging!

---

## 4.7 Mini Project: Robot Status Monitor

Build a multi-node system that monitors a simulated robot!

### Project Structure

```
robot_monitor/
├── battery_node.py      # Simulates battery drain
├── motor_node.py        # Simulates motor status
├── monitor_node.py      # Displays all status
└── emergency_stop.py    # Emergency stop service
```

### Complete Code

**1. Battery Node** (`battery_node.py`):

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float32
import random

class BatteryNode(Node):
    def __init__(self):
        super().__init__('battery_node')
        self.publisher_ = self.create_publisher(Float32, 'battery_level', 10)
        self.timer = self.create_timer(2.0, self.publish_battery)
        self.battery = 100.0
        self.get_logger().info('Battery node started at 100%')
        
    def publish_battery(self):
        # Simulate battery drain
        self.battery -= random.uniform(0.5, 2.0)
        self.battery = max(0.0, self.battery)  # Don't go negative
        
        msg = Float32()
        msg.data = self.battery
        self.publisher_.publish(msg)
        
        if self.battery < 20:
            self.get_logger().warn(f'⚠️  Low battery: {self.battery:.1f}%')
        else:
            self.get_logger().info(f'🔋 Battery: {self.battery:.1f}%')

def main():
    rclpy.init()
    node = BatteryNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**2. Motor Node** (`motor_node.py`):

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Float32

class MotorNode(Node):
    def __init__(self):
        super().__init__('motor_node')
        
        # Subscribe to battery
        self.battery_sub = self.create_subscription(
            Float32, 'battery_level', self.battery_callback, 10
        )
        
        # Publish motor status
        self.status_pub = self.create_publisher(String, 'motor_status', 10)
        self.timer = self.create_timer(1.0, self.publish_status)
        
        self.battery_level = 100.0
        self.is_running = True
        
    def battery_callback(self, msg):
        self.battery_level = msg.data
        
        # Stop motors if battery too low
        if self.battery_level < 10 and self.is_running:
            self.is_running = False
            self.get_logger().error('❌ Motors stopped: Battery critical!')
            
    def publish_status(self):
        msg = String()
        msg.data = 'RUNNING' if self.is_running else 'STOPPED'
        self.status_pub.publish(msg)
        
        if self.is_running:
            self.get_logger().info('⚙️  Motors: RUNNING')
        else:
            self.get_logger().warn('⚙️  Motors: STOPPED')

def main():
    rclpy.init()
    node = MotorNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**3. Monitor Node** (`monitor_node.py`):

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float32, String

class MonitorNode(Node):
    def __init__(self):
        super().__init__('monitor_node')
        
        # Subscribe to all status topics
        self.battery_sub = self.create_subscription(
            Float32, 'battery_level', self.battery_callback, 10
        )
        self.motor_sub = self.create_subscription(
            String, 'motor_status', self.motor_callback, 10
        )
        
        # Display timer
        self.timer = self.create_timer(3.0, self.display_status)
        
        self.battery = 0.0
        self.motor_status = 'UNKNOWN'
        
    def battery_callback(self, msg):
        self.battery = msg.data
        
    def motor_callback(self, msg):
        self.motor_status = msg.data
        
    def display_status(self):
        self.get_logger().info('=' * 40)
        self.get_logger().info('📊 ROBOT STATUS DASHBOARD')
        self.get_logger().info(f'   Battery: {self.battery:.1f}%')
        self.get_logger().info(f'   Motors: {self.motor_status}')
        self.get_logger().info('=' * 40)

def main():
    rclpy.init()
    node = MonitorNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Running the Project

```bash
# Terminal 1: Battery
ros2 run robot_monitor battery_node

# Terminal 2: Motors
ros2 run robot_monitor motor_node

# Terminal 3: Monitor
ros2 run robot_monitor monitor_node

# Terminal 4: Visualize
rqt_graph
```

### Challenge Exercises

1. **Add temperature sensor**: Create a node that publishes temperature
2. **Emergency stop service**: Add a service to stop all motors
3. **Data logging**: Save all status to a CSV file
4. **Web dashboard**: Create a simple web interface to display status

---

## 4.8 Quiz

1. **What is ROS 2?**
   - A) An operating system for robots
   - B) A middleware framework for robot communication
   - C) A programming language
   - D) A robot simulator

2. **What communication pattern do topics use?**
   - A) Request-response
   - B) Publish-subscribe
   - C) Peer-to-peer
   - D) Client-server

3. **When should you use a service instead of a topic?**
   - A) For continuous sensor data
   - B) For one-time requests that need a response
   - C) For broadcasting to multiple nodes
   - D) Never, topics are always better

4. **What does DDS provide?**
   - A) Only message passing
   - B) Real-time communication with QoS
   - C) Graphics rendering
   - D) File storage

5. **What command shows all active topics?**
   - A) `ros2 node list`
   - B) `ros2 topic list`
   - C) `ros2 service list`
   - D) `ros2 show topics`

**Answers**: 1-B, 2-B, 3-B, 4-B, 5-B

---

## 4.9 Summary

You've learned the foundations of ROS 2:

✅ **ROS 2** is a middleware framework for robot communication
✅ **Nodes** are single-purpose programs
✅ **Topics** use publish-subscribe for data streams
✅ **Services** use request-response for one-time actions
✅ **Actions** handle long-running tasks with feedback
✅ **DDS** provides real-time, secure communication
✅ **Mini Project**: Built a multi-node robot monitoring system

---

## 4.10 Next Chapter Preview

In **Chapter 5: Building Robot Behaviors**, you'll learn:
- Advanced topic patterns
- Service clients and servers
- Action servers for complex tasks
- Parameters and launch files
- **Mini Project**: Autonomous patrol robot

**Get ready to make your robots do complex tasks!** 🤖

---

*This chapter is part of the Physical AI & Humanoid Robotics textbook by Panaversity.*
