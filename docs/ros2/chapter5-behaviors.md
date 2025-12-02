---
sidebar_position: 5
title: "Chapter 5: Building Robot Behaviors"
---

# Chapter 5: Building Robot Behaviors

## Learning Objectives
- [ ] Create service clients and servers
- [ ] Implement action servers for long-running tasks
- [ ] Use parameters for robot configuration
- [ ] Write launch files for multi-node systems
- [ ] Build an autonomous patrol robot (Mini Project)

## Prerequisites
- Chapter 4 completed
- ROS 2 workspace set up

---

## 5.1 Services: Request-Response Communication

### Creating a Service Server

```python
#!/usr/bin/env python3
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class AddService(Node):
    def __init__(self):
        super().__init__('add_service')
        self.srv = self.create_service(
            AddTwoInts, 'add_two_ints', self.add_callback)
        self.get_logger().info('Add service ready')
        
    def add_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'{request.a} + {request.b} = {response.sum}')
        return response

def main():
    rclpy.init()
    node = AddService()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()
```

### Creating a Service Client

```python
#!/usr/bin/env python3
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class AddClient(Node):
    def __init__(self):
        super().__init__('add_client')
        self.client = self.create_client(AddTwoInts, 'add_two_ints')
        while not self.client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Waiting for service...')
            
    def send_request(self, a, b):
        request = AddTwoInts.Request()
        request.a = a
        request.b = b
        future = self.client.call_async(request)
        return future

def main():
    rclpy.init()
    node = AddClient()
    future = node.send_request(5, 3)
    rclpy.spin_until_future_complete(node, future)
    result = future.result()
    node.get_logger().info(f'Result: {result.sum}')
    node.destroy_node()
    rclpy.shutdown()
```

---

## 5.2 Actions: Long-Running Tasks with Feedback

Actions are perfect for tasks like navigation that take time and provide progress updates.

### Action Server Example

```python
#!/usr/bin/env python3
import rclpy
from rclpy.action import ActionServer
from rclpy.node import Node
from example_interfaces.action import Fibonacci
import time

class FibonacciActionServer(Node):
    def __init__(self):
        super().__init__('fibonacci_server')
        self._action_server = ActionServer(
            self, Fibonacci, 'fibonacci',
            self.execute_callback)
        
    def execute_callback(self, goal_handle):
        self.get_logger().info('Executing goal...')
        
        feedback_msg = Fibonacci.Feedback()
        feedback_msg.sequence = [0, 1]
        
        for i in range(1, goal_handle.request.order):
            feedback_msg.sequence.append(
                feedback_msg.sequence[i] + feedback_msg.sequence[i-1])
            goal_handle.publish_feedback(feedback_msg)
            time.sleep(1)
            
        goal_handle.succeed()
        result = Fibonacci.Result()
        result.sequence = feedback_msg.sequence
        return result

def main():
    rclpy.init()
    node = FibonacciActionServer()
    rclpy.spin(node)
```

---

## 5.3 Parameters: Configuring Your Robot

Parameters let you configure nodes without recompiling.

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node

class ParameterNode(Node):
    def __init__(self):
        super().__init__('parameter_node')
        
        # Declare parameters with defaults
        self.declare_parameter('robot_name', 'DefaultBot')
        self.declare_parameter('max_speed', 1.0)
        self.declare_parameter('debug_mode', False)
        
        # Get parameter values
        self.robot_name = self.get_parameter('robot_name').value
        self.max_speed = self.get_parameter('max_speed').value
        self.debug_mode = self.get_parameter('debug_mode').value
        
        self.get_logger().info(f'Robot: {self.robot_name}')
        self.get_logger().info(f'Max speed: {self.max_speed} m/s')
        self.get_logger().info(f'Debug: {self.debug_mode}')

def main():
    rclpy.init()
    node = ParameterNode()
    rclpy.spin(node)
```

**Set parameters from command line**:
```bash
ros2 run my_package parameter_node --ros-args -p robot_name:=Atlas -p max_speed:=2.5
```

---

## 5.4 Launch Files: Starting Multiple Nodes

Launch files start multiple nodes with one command.

**Create `robot_launch.py`**:
```python
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='my_package',
            executable='battery_node',
            name='battery',
            parameters=[{'initial_charge': 100.0}]
        ),
        Node(
            package='my_package',
            executable='motor_node',
            name='motors'
        ),
        Node(
            package='my_package',
            executable='monitor_node',
            name='monitor'
        ),
    ])
```

**Run**:
```bash
ros2 launch my_package robot_launch.py
```

---

## 5.5 Mini Project: Autonomous Patrol Robot

Build a robot that patrols waypoints and reports status!

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from rclpy.action import ActionServer
from geometry_msgs.msg import Twist, Point
from std_msgs.msg import String
import math

class PatrolRobot(Node):
    def __init__(self):
        super().__init__('patrol_robot')
        
        # Publishers
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        self.status_pub = self.create_publisher(String, 'status', 10)
        
        # Waypoints
        self.waypoints = [
            Point(x=0.0, y=0.0),
            Point(x=5.0, y=0.0),
            Point(x=5.0, y=5.0),
            Point(x=0.0, y=5.0)
        ]
        self.current_waypoint = 0
        self.position = Point(x=0.0, y=0.0)
        
        # Timer
        self.timer = self.create_timer(0.1, self.patrol_callback)
        
    def patrol_callback(self):
        target = self.waypoints[self.current_waypoint]
        
        # Calculate distance
        dx = target.x - self.position.x
        dy = target.y - self.position.y
        distance = math.sqrt(dx**2 + dy**2)
        
        if distance < 0.1:  # Reached waypoint
            self.current_waypoint = (self.current_waypoint + 1) % len(self.waypoints)
            self.get_logger().info(f'Reached waypoint {self.current_waypoint}')
            
            # Publish status
            msg = String()
            msg.data = f'At waypoint {self.current_waypoint}'
            self.status_pub.publish(msg)
        else:
            # Move towards waypoint
            cmd = Twist()
            cmd.linear.x = min(0.5, distance)
            cmd.angular.z = math.atan2(dy, dx)
            self.cmd_vel_pub.publish(cmd)
            
            # Update simulated position
            self.position.x += cmd.linear.x * 0.1 * math.cos(cmd.angular.z)
            self.position.y += cmd.linear.x * 0.1 * math.sin(cmd.angular.z)

def main():
    rclpy.init()
    node = PatrolRobot()
    rclpy.spin(node)
```

---

## Quiz

1. **When should you use a service instead of a topic?**
   - B) For one-time requests needing a response

2. **What do actions provide that services don't?**
   - B) Progress feedback during execution

3. **How do you set a parameter from the command line?**
   - A) `--ros-args -p param_name:=value`

4. **What is the purpose of launch files?**
   - C) Start multiple nodes with one command

5. **In the patrol robot, what determines when a waypoint is reached?**
   - A) Distance threshold (< 0.1 meters)

---

## Summary

✅ **Services**: Request-response for one-time actions
✅ **Actions**: Long-running tasks with feedback
✅ **Parameters**: Runtime configuration
✅ **Launch files**: Multi-node orchestration
✅ **Mini Project**: Autonomous patrol robot

---

## Next: Chapter 6 - Robot Modeling with URDF

Learn to describe robot geometry and kinematics!
