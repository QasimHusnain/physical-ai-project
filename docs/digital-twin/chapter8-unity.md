---
sidebar_position: 8
title: "Chapter 8: Unity for Robotics"
---

# Chapter 8: Unity for Robotics

## Learning Objectives
- [ ] Set up Unity Robotics Hub
- [ ] Import URDF models into Unity
- [ ] Create photorealistic environments
- [ ] Integrate Unity ML-Agents
- [ ] Build a pick-and-place simulation (Mini Project)

---

## 8.1 Unity Robotics Hub Setup

```bash
# Install Unity Hub
# Download from: https://unity.com/download

# Create new Unity project (2021.3 LTS recommended)
# Install packages:
# - Unity Robotics Hub
# - URDF Importer
# - ML-Agents
```

---

## 8.2 Importing URDF

1. **Assets → Import Package → URDF Importer**
2. **Drag URDF file** into Unity
3. **Configure materials** and colliders
4. **Add ArticulationBody** components for physics

---

## 8.3 ROS-Unity Communication

**Unity C# Script**:
```csharp
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Geometry;

public class RobotController : MonoBehaviour
{
    ROSConnection ros;
    
    void Start()
    {
        ros = ROSConnection.GetOrCreateInstance();
        ros.RegisterPublisher<TwistMsg>("cmd_vel");
        ros.Subscribe<TwistMsg>("unity/cmd_vel", MoveRobot);
    }
    
    void MoveRobot(TwistMsg msg)
    {
        // Apply velocity to robot
        transform.Translate(Vector3.forward * msg.linear.x * Time.deltaTime);
        transform.Rotate(Vector3.up, msg.angular.z * Mathf.Rad2Deg * Time.deltaTime);
    }
}
```

---

## 8.4 ML-Agents Integration

Train robots using reinforcement learning!

```csharp
using Unity.MLAgents;
using Unity.MLAgents.Sensors;
using Unity.MLAgents.Actuators;

public class RobotAgent : Agent
{
    public Transform target;
    
    public override void OnEpisodeBegin()
    {
        // Reset robot position
        transform.localPosition = Vector3.zero;
    }
    
    public override void CollectObservations(VectorSensor sensor)
    {
        // Add observations
        sensor.AddObservation(transform.localPosition);
        sensor.AddObservation(target.localPosition);
    }
    
    public override void OnActionReceived(ActionBuffers actions)
    {
        // Apply actions
        float moveX = actions.ContinuousActions[0];
        float moveZ = actions.ContinuousActions[1];
        
        transform.Translate(new Vector3(moveX, 0, moveZ) * Time.deltaTime);
        
        // Reward for reaching target
        float distance = Vector3.Distance(transform.localPosition, target.localPosition);
        if (distance < 0.5f)
        {
            SetReward(1.0f);
            EndEpisode();
        }
    }
}
```

---

## Summary

✅ **Unity Robotics Hub**: High-fidelity simulation
✅ **URDF Import**: Bring ROS robots to Unity
✅ **ROS-Unity Bridge**: Real-time communication
✅ **ML-Agents**: Train robots with RL

---

## Next: Chapter 9 - NVIDIA Isaac Sim
