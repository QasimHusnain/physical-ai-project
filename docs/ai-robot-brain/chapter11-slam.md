---
sidebar_position: 11
title: "Chapter 11: SLAM and Navigation"
---

# Chapter 11: SLAM and Navigation

## Learning Objectives
- [ ] Understand SLAM (Simultaneous Localization and Mapping)
- [ ] Use RTAB-Map for Visual SLAM
- [ ] Implement Nav2 for autonomous navigation
- [ ] Plan paths with A* and DWA
- [ ] Build an autonomous delivery robot (Mini Project)

---

## 11.1 What is SLAM?

**SLAM** solves two problems simultaneously:
1. **Localization**: Where am I?
2. **Mapping**: What does the environment look like?

---

## 11.2 Visual SLAM with RTAB-Map

```bash
# Install RTAB-Map
sudo apt install ros-humble-rtabmap-ros

# Launch with camera
ros2 launch rtabmap_ros rtabmap.launch.py \
    rtabmap_args:="--delete_db_on_start" \
    rgb_topic:=/camera/rgb/image_raw \
    depth_topic:=/camera/depth/image_raw \
    camera_info_topic:=/camera/rgb/camera_info
```

---

## 11.3 Nav2 Navigation Stack

**Install**:
```bash
sudo apt install ros-humble-navigation2 ros-humble-nav2-bringup
```

**Launch**:
```python
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='nav2_map_server',
            executable='map_server',
            parameters=[{'yaml_filename': 'map.yaml'}]
        ),
        Node(
            package='nav2_amcl',
            executable='amcl',
            parameters=[{'use_sim_time': True}]
        ),
        Node(
            package='nav2_controller',
            executable='controller_server',
            parameters=[{'controller_frequency': 20.0}]
        ),
        Node(
            package='nav2_planner',
            executable='planner_server',
            parameters=[{'expected_planner_frequency': 20.0}]
        ),
    ])
```

---

## 11.4 Path Planning

**Send navigation goal**:
```python
from nav2_simple_commander.robot_navigator import BasicNavigator
from geometry_msgs.msg import PoseStamped

navigator = BasicNavigator()

# Set initial pose
initial_pose = PoseStamped()
initial_pose.header.frame_id = 'map'
initial_pose.pose.position.x = 0.0
initial_pose.pose.position.y = 0.0
navigator.setInitialPose(initial_pose)

# Wait for Nav2
navigator.waitUntilNav2Active()

# Send goal
goal_pose = PoseStamped()
goal_pose.header.frame_id = 'map'
goal_pose.pose.position.x = 5.0
goal_pose.pose.position.y = 3.0
navigator.goToPose(goal_pose)

# Wait for completion
while not navigator.isTaskComplete():
    feedback = navigator.getFeedback()
    print(f'Distance remaining: {feedback.distance_remaining:.2f}m')

print('Goal reached!')
```

---

## 11.5 Mini Project: Autonomous Delivery

```python
class DeliveryRobot(Node):
    def __init__(self):
        super().__init__('delivery_robot')
        self.navigator = BasicNavigator()
        
        # Delivery locations
        self.locations = {
            'warehouse': (0.0, 0.0),
            'office_a': (5.0, 2.0),
            'office_b': (3.0, 5.0),
            'charging': (0.0, 0.0)
        }
        
    def deliver(self, destination):
        goal = PoseStamped()
        goal.header.frame_id = 'map'
        goal.pose.position.x, goal.pose.position.y = self.locations[destination]
        
        self.get_logger().info(f'Delivering to {destination}...')
        self.navigator.goToPose(goal)
        
        while not self.navigator.isTaskComplete():
            time.sleep(0.1)
        
        self.get_logger().info(f'Delivered to {destination}!')
        
    def run_deliveries(self):
        deliveries = ['office_a', 'office_b', 'charging']
        for dest in deliveries:
            self.deliver(dest)
```

---

## Summary

✅ **SLAM**: Build maps while localizing
✅ **RTAB-Map**: Visual SLAM with RGB-D cameras
✅ **Nav2**: Complete navigation stack
✅ **Path planning**: A*, DWA for obstacle avoidance

---

## Next: Chapter 12 - Reinforcement Learning
