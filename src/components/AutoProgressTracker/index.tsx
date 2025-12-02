import { useEffect } from 'react';
import { useLocation } from '@docusaurus/router';

// Mapping of chapter paths to module/chapter IDs
const CHAPTER_MAP: Record<string, { module: number; chapter: number }> = {
    // Module 1: Foundations
    '/docs/foundations/chapter1-intro': { module: 1, chapter: 1 },
    '/docs/foundations/chapter2-programming': { module: 1, chapter: 2 },
    '/docs/foundations/chapter3-mathematics': { module: 1, chapter: 3 },

    // Module 2: ROS 2
    '/docs/ros2/chapter4-architecture': { module: 2, chapter: 1 },
    '/docs/ros2/chapter5-behaviors': { module: 2, chapter: 2 },
    '/docs/ros2/chapter6-urdf': { module: 2, chapter: 3 },

    // Module 3: Digital Twin
    '/docs/digital-twin/chapter7-gazebo': { module: 3, chapter: 1 },
    '/docs/digital-twin/chapter8-unity': { module: 3, chapter: 2 },
    '/docs/digital-twin/chapter9-isaac': { module: 3, chapter: 3 },

    // Module 4: AI Perception
    '/docs/ai-robot-brain/chapter10-vision': { module: 4, chapter: 1 },
    '/docs/ai-robot-brain/chapter11-slam': { module: 4, chapter: 2 },
    '/docs/ai-robot-brain/chapter12-rl': { module: 4, chapter: 3 },

    // Module 5: VLA
    '/docs/vla/chapter13-vla': { module: 5, chapter: 1 },
    '/docs/vla/chapter14-llm-planning': { module: 5, chapter: 2 },
    '/docs/vla/chapter15-voice': { module: 5, chapter: 3 },

    // Module 6: Capstone
    '/docs/capstone/chapter16-humanoid': { module: 6, chapter: 1 },
    '/docs/capstone/chapter17-capstone': { module: 6, chapter: 2 },
};

const TIME_THRESHOLD = 60000; // 1 minute in milliseconds
const SCROLL_THRESHOLD = 0.9; // 90% scroll

export default function AutoProgressTracker() {
    const location = useLocation();

    useEffect(() => {
        // Check if current page is a chapter
        const chapterInfo = CHAPTER_MAP[location.pathname];
        if (!chapterInfo) return;

        const { module, chapter } = chapterInfo;
        const progressKey = `${module}-${chapter}`;

        // Check if already completed
        const savedProgress = localStorage.getItem('courseProgress');
        const progress = savedProgress ? JSON.parse(savedProgress) : {};

        if (progress[progressKey]) {
            // Already completed, no need to track
            return;
        }

        let timeSpent = 0;
        let startTime = Date.now();
        let maxScroll = 0;
        let isCompleted = false;

        // Timer to track time spent
        const timer = setInterval(() => {
            if (document.hidden) return; // Don't count time when tab is not visible

            timeSpent += 1000; // Increment by 1 second

            if (timeSpent >= TIME_THRESHOLD && !isCompleted) {
                markAsComplete();
            }
        }, 1000);

        // Scroll listener
        const handleScroll = () => {
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;
            const scrollTop = window.scrollY || document.documentElement.scrollTop;

            const scrollPercentage = (scrollTop + windowHeight) / documentHeight;
            maxScroll = Math.max(maxScroll, scrollPercentage);

            if (scrollPercentage >= SCROLL_THRESHOLD && !isCompleted) {
                markAsComplete();
            }
        };

        // Visibility change listener (pause timer when tab is hidden)
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                startTime = Date.now();
            }
        };

        const markAsComplete = () => {
            if (isCompleted) return;
            isCompleted = true;

            // Update progress in localStorage
            const currentProgress = localStorage.getItem('courseProgress');
            const updatedProgress = currentProgress ? JSON.parse(currentProgress) : {};
            updatedProgress[progressKey] = true;
            localStorage.setItem('courseProgress', JSON.stringify(updatedProgress));

            // Dispatch custom event to update ProgressTracker UI
            window.dispatchEvent(new CustomEvent('progressUpdate', {
                detail: { module, chapter }
            }));

            // Show subtle notification
            showCompletionNotification(module, chapter);
        };

        // Add event listeners
        window.addEventListener('scroll', handleScroll);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        // Initial scroll check
        handleScroll();

        // Cleanup
        return () => {
            clearInterval(timer);
            window.removeEventListener('scroll', handleScroll);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [location.pathname]);

    return null; // This is a hook component, no UI
}

function showCompletionNotification(module: number, chapter: number) {
    // Create a subtle notification
    const notification = document.createElement('div');
    notification.style.cssText = `
    position: fixed;
    bottom: 180px;
    right: 2rem;
    background: linear-gradient(135deg, #00f3ff 0%, #667eea 100%);
    color: #000;
    padding: 1rem 1.5rem;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 243, 255, 0.4);
    font-weight: bold;
    font-size: 0.9rem;
    z-index: 9999;
    animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s;
    font-family: 'Orbitron', sans-serif;
  `;
    notification.textContent = `✓ Chapter ${chapter} marked complete!`;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}
