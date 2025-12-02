import type { ReactNode } from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  icon: string;
  gradient: string;
  link: string;
  description: ReactNode;
  step: number;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Foundations',
    icon: '📚',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    link: '/docs/foundations/chapter1-intro',
    step: 1,
    description: (
      <>
        Master <strong>Python, Math, and Programming</strong> fundamentals for robotics. Build from zero to hero.
      </>
    ),
  },
  {
    title: 'ROS 2 Nervous System',
    icon: '🧠',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    link: '/docs/ros2/chapter4-architecture',
    step: 2,
    description: (
      <>
        Learn the <strong>Robot Operating System 2</strong>. Build nodes, topics, and services to orchestrate intelligence.
      </>
    ),
  },
  {
    title: 'Digital Twin & Simulation',
    icon: '🌐',
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    link: '/docs/digital-twin/chapter7-gazebo',
    step: 3,
    description: (
      <>
        Simulate in <strong>Gazebo, Unity, and Isaac Sim</strong>. Test safely before deploying to real hardware.
      </>
    ),
  },
  {
    title: 'AI-Powered Perception',
    icon: '👁️',
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    link: '/docs/ai-robot-brain/chapter10-vision',
    step: 4,
    description: (
      <>
        Implement <strong>Computer Vision, SLAM, and RL</strong>. Give your robot eyes and spatial awareness.
      </>
    ),
  },
  {
    title: 'Vision-Language-Action',
    icon: '🗣️',
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    link: '/docs/vla/chapter13-vla',
    step: 5,
    description: (
      <>
        Bridge language and movement. Use <strong>LLMs and VLA models</strong> for cognitive planning and voice control.
      </>
    ),
  },
  {
    title: 'Humanoid Capstone',
    icon: '🤖',
    gradient: 'linear-gradient(135deg, #ffd89b 0%, #19547b 100%)',
    link: '/docs/capstone/chapter16-humanoid',
    step: 6,
    description: (
      <>
        Build an <strong>autonomous humanoid robot</strong>. Integrate everything into a final capstone project.
      </>
    ),
  },
];

function Feature({ title, icon, description, link, gradient, step }: FeatureItem) {
  return (
    <div className={clsx('col col--4', styles.featureCol)}>
      <Link to={link} className={styles.featureCard} style={{ '--gradient': gradient } as any}>
        <div className={styles.cardGlow}></div>
        <div className={styles.stepBadge}>Step {step}</div>
        <div className={styles.iconContainer}>
          <span className={styles.icon}>{icon}</span>
        </div>
        <Heading as="h3" className={styles.featureTitle}>{title}</Heading>
        <p className={styles.featureDescription}>{description}</p>
        <div className={styles.ctaContainer}>
          <span className={styles.ctaText}>{step === 1 ? 'Start Here →' : 'Continue →'}</span>
        </div>
      </Link>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Master AI-Native Robotics</h2>
          <p className={styles.sectionSubtitle}>
            Six comprehensive modules to transform you into a Physical AI engineer
          </p>
        </div>
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}