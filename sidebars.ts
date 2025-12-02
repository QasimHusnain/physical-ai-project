import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

/**
 * Sidebar configuration for Physical AI & Humanoid Robotics textbook
 */
const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Module 1: Foundations',
      collapsed: false,
      items: [
        'foundations/chapter1-intro',
        'foundations/chapter2-programming',
        'foundations/chapter3-mathematics',
      ],
    },
    {
      type: 'category',
      label: 'Module 2: ROS 2 - The Robotic Nervous System',
      collapsed: false,
      items: [
        'ros2/chapter4-architecture',
        'ros2/chapter5-behaviors',
        'ros2/chapter6-urdf',
        'ros2/foundations',
        'ros2/urdf_modeling',
        'ros2/control_principles',
      ],
    },
    {
      type: 'category',
      label: 'Module 3: Digital Twin (Gazebo & Unity)',
      items: [
        'digital-twin/chapter7-gazebo',
        'digital-twin/chapter8-unity',
        'digital-twin/chapter9-isaac',
        'digital-twin/gazebo_simulation',
        'digital-twin/unity_integration',
      ],
    },
    {
      type: 'category',
      label: 'Module 4: AI-Robot Brain (NVIDIA Isaac)',
      items: [
        'ai-robot-brain/chapter10-vision',
        'ai-robot-brain/chapter11-slam',
        'ai-robot-brain/chapter12-rl',
        'ai-robot-brain/isaac_ros',
        'ai-robot-brain/navigation',
        'ai-robot-brain/sim_to_real',
      ],
    },
    {
      type: 'category',
      label: 'Module 5: Vision-Language-Action (VLA)',
      items: [
        'vla/chapter13-vla',
        'vla/chapter14-llm-planning',
        'vla/chapter15-voice',
        'vla/voice_command',
        'vla/cognitive_planning',
        'vla/pla_pipeline',
      ],
    },
    {
      type: 'category',
      label: 'Capstone Project',
      items: [
        'capstone/chapter16-humanoid',
        'capstone/chapter17-capstone',
        'capstone',
        'assessments',
      ],
    },
  ],
};

export default sidebars;
