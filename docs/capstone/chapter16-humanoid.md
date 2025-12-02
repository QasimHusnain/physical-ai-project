---
sidebar_position: 16
title: "Chapter 16: Humanoid Robot Design"
---

# Chapter 16: Humanoid Robot Design

## Learning Objectives
- [ ] Understand humanoid kinematics and dynamics
- [ ] Implement bipedal locomotion
- [ ] Control whole-body motion
- [ ] Simulate humanoid robots
- [ ] Design a walking humanoid (Mini Project)

---

## 16.1 Humanoid Kinematics

**Degrees of Freedom (DOF)**:
- Head: 3 DOF
- Arms: 7 DOF each (shoulder 3, elbow 1, wrist 3)
- Torso: 3 DOF
- Legs: 6 DOF each (hip 3, knee 1, ankle 2)
- **Total**: ~30 DOF

---

## 16.2 Bipedal Locomotion

**Zero Moment Point (ZMP)**:
```python
def calculate_zmp(forces, positions):
    """
    Calculate Zero Moment Point for stability
    """
    total_force = sum(forces)
    moment = sum(f * p for f, p in zip(forces, positions))
    zmp = moment / total_force
    return zmp

def is_stable(zmp, support_polygon):
    """Check if ZMP is inside support polygon"""
    return point_in_polygon(zmp, support_polygon)
```

---

## 16.3 Whole-Body Control

```python
import pinocchio as pin

class HumanoidController:
    def __init__(self, urdf_path):
        self.model = pin.buildModelFromUrdf(urdf_path)
        self.data = self.model.createData()
        
    def inverse_kinematics(self, target_pose):
        """Solve IK for end effector"""
        q = pin.neutral(self.model)
        
        for _ in range(100):  # Iterations
            pin.forwardKinematics(self.model, self.data, q)
            pin.updateFramePlacements(self.model, self.data)
            
            # Get current pose
            current_pose = self.data.oMf[self.ee_frame_id]
            
            # Compute error
            error = pin.log(current_pose.inverse() * target_pose)
            
            # Update q
            J = pin.computeFrameJacobian(self.model, self.data, q, self.ee_frame_id)
            v = -J.T @ error.vector
            q = pin.integrate(self.model, q, v * 0.1)
            
            if error.norm() < 1e-4:
                break
                
        return q
```

---

## 16.4 Simulating Humanoids

**MuJoCo Humanoid**:
```python
import mujoco
import mujoco.viewer

# Load model
model = mujoco.MjModel.from_xml_path("humanoid.xml")
data = mujoco.MjData(model)

# Simulation loop
with mujoco.viewer.launch_passive(model, data) as viewer:
    while viewer.is_running():
        # Apply control
        data.ctrl[:] = controller.compute_torques(data.qpos, data.qvel)
        
        # Step simulation
        mujoco.mj_step(model, data)
        
        # Update viewer
        viewer.sync()
```

---

## 16.5 Mini Project: Walking Humanoid

```python
class WalkingController:
    def __init__(self):
        self.phase = 0  # Gait phase
        self.step_length = 0.3  # meters
        self.step_height = 0.05  # meters
        
    def generate_footstep(self, t):
        """Generate foot trajectory"""
        # Swing phase
        if 0 <= self.phase < 0.5:
            x = self.step_length * (self.phase / 0.5)
            z = self.step_height * np.sin(np.pi * self.phase / 0.5)
        # Stance phase
        else:
            x = self.step_length
            z = 0
            
        return np.array([x, 0, z])
    
    def step(self, dt):
        self.phase += dt / self.step_duration
        if self.phase >= 1.0:
            self.phase = 0
            self.swap_feet()
```

---

## Summary

✅ **Humanoid kinematics**: 30+ DOF systems
✅ **Bipedal locomotion**: ZMP stability
✅ **Whole-body control**: IK and dynamics
✅ **Simulation**: MuJoCo, Isaac Sim

---

## Next: Chapter 17 - Autonomous Humanoid Capstone
