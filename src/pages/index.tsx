import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import Heading from '@theme/Heading';
import AuthWrapper from '@site/src/components/Auth';
import ChatBot from '@site/src/components/ChatBot';
import RoboAvatar from '@site/src/components/RoboAvatar';
import ProgressTracker from '@site/src/components/ProgressTracker';
import AutoProgressTracker from '@site/src/components/AutoProgressTracker';
import { useState } from 'react';

import styles from './index.module.css';

function HomepageHeader() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <header className={clsx('hero', styles.heroBanner)}>
      {/* Animated Background */}
      <div className={styles.heroBackground}>
        <div className={styles.gradientMesh}></div>
        <div className={styles.floatingParticles}>
          {[...Array(50)].map((_, i) => (
            <div key={i} className={styles.particle} style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `-${Math.random() * 20}s`,
              animationDuration: `${10 + Math.random() * 20}s`
            }}></div>
          ))}
        </div>
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Subtitle Badge */}
        <div className={styles.badge}>
          <span className={styles.badgeIcon}>🤖</span>
          <span>AI-Native Robotics Education</span>
        </div>

        {/* Main Title */}
        <Heading as="h1" className={styles.heroTitle}>
          <span className={styles.titleGradient}>Physical AI & Humanoid Robotics</span>
        </Heading>

        {/* Subtitle */}
        <p className={styles.heroSubtitle}>
          by <strong>Qasim Husnain</strong>
          <br />
          Master the future of robotics with <strong>AI-powered systems</strong>, from ROS 2 to Vision-Language-Action models
        </p>

        {/* CTA Buttons */}
        <div className={styles.buttons}>
          <Link
            className={styles.primaryCta}
            to="/docs/foundations/chapter1-intro">
            <span className={styles.ctaIcon}>⚡</span>
            <span>Start Learning</span>
            <span className={styles.ctaShine}></span>
          </Link>
        </div>

        {/* Stats or Trust Indicators */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <div className={styles.statNumber}>6</div>
            <div className={styles.statLabel}>Modules</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statNumber}>17</div>
            <div className={styles.statLabel}>Chapters</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statNumber}>100%</div>
            <div className={styles.statLabel}>Hands-On</div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Home(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <AuthWrapper>
      <Layout
        title={`Hello from ${siteConfig.title} `}
        description="Description will go into a meta tag in <head />">
        <HomepageHeader />
        <main>
          <HomepageFeatures />

          {/* RoboAvatar Section */}
          <section style={{ padding: '4rem 0', background: '#050a14' }}>
            <div className="container">
              <RoboAvatar onTalkClick={() => setIsChatOpen(true)} />
            </div>
          </section>

          {/* Chat Interface */}
          <ChatBot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

          {/* Progress Tracker */}
          <ProgressTracker />
        </main>
      </Layout>
    </AuthWrapper>
  );
}
