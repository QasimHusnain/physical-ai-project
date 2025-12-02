---
sidebar_position: 12
title: "Chapter 12: Reinforcement Learning for Control"
---

# Chapter 12: Reinforcement Learning for Control

## Learning Objectives
- [ ] Understand RL fundamentals (MDP, Q-learning, policy gradients)
- [ ] Train robots in Isaac Gym
- [ ] Implement sim-to-real transfer
- [ ] Use Stable-Baselines3 for robot control
- [ ] Train a quadruped to walk (Mini Project)

---

## 12.1 RL Basics

**Markov Decision Process (MDP)**:
- **State** (s): Robot's current situation
- **Action** (a): What the robot can do
- **Reward** (r): Feedback for actions
- **Policy** (π): Strategy for choosing actions

---

## 12.2 Training with Stable-Baselines3

```python
import gymnasium as gym
from stable_baselines3 import PPO

# Create environment
env = gym.make('CartPole-v1')

# Create model
model = PPO('MlpPolicy', env, verbose=1)

# Train
model.learn(total_timesteps=10000)

# Save
model.save("ppo_cartpole")

# Test
obs, info = env.reset()
for i in range(1000):
    action, _states = model.predict(obs)
    obs, reward, done, truncated, info = env.step(action)
    if done or truncated:
        obs, info = env.reset()
```

---

## 12.3 Isaac Gym for Parallel Training

```python
from isaacgym import gymapi
import torch

# Create gym
gym = gymapi.acquire_gym()

# Create simulation
sim_params = gymapi.SimParams()
sim = gym.create_sim(0, 0, gymapi.SIM_PHYSX, sim_params)

# Create 1000 parallel environments
num_envs = 1000
envs = []
for i in range(num_envs):
    env = gym.create_env(sim, gymapi.Vec3(-1, 0, -1), 
                        gymapi.Vec3(1, 1, 1), int(np.sqrt(num_envs)))
    envs.append(env)

# Train in parallel (1000x faster!)
```

---

## 12.4 Sim-to-Real Transfer

**Domain Randomization**:
```python
# Randomize physics parameters
friction = np.random.uniform(0.5, 1.5)
mass = np.random.uniform(0.8, 1.2) * nominal_mass
damping = np.random.uniform(0.9, 1.1) * nominal_damping

# Randomize visual appearance
texture = random.choice(textures)
lighting = np.random.uniform(0.5, 2.0) * nominal_lighting
```

---

## Summary

✅ **RL fundamentals**: MDP, rewards, policies
✅ **Stable-Baselines3**: Easy RL training
✅ **Isaac Gym**: Massively parallel training
✅ **Sim-to-real**: Domain randomization

---

## Next: Chapter 13 - Vision-Language-Action Models
