import React, { useState, useEffect } from 'react';
import styles from './achievements.module.css';

interface Achievement {
    id: string;
    icon: string;
    title: string;
    description: string;
    unlocked: boolean;
}

const ACHIEVEMENTS_LIST = [
    {
        id: 'first_chapter',
        icon: '🎯',
        title: 'First Steps',
        description: 'Complete your first chapter',
        condition: (progress: Record<string, boolean>) => Object.values(progress).some(v => v),
    },
    {
        id: 'module_1',
        icon: '📚',
        title: 'Foundation Master',
        description: 'Complete Module 1: Foundations',
        condition: (progress: Record<string, boolean>) =>
            progress['1-1'] && progress['1-2'] && progress['1-3'],
    },
    {
        id: 'module_2',
        icon: '🧠',
        title: 'ROS 2 Expert',
        description: 'Complete Module 2: ROS 2',
        condition: (progress: Record<string, boolean>) =>
            progress['2-1'] && progress['2-2'] && progress['2-3'],
    },
    {
        id: 'half_way',
        icon: '⚡',
        title: 'Half Way There',
        description: 'Complete 50% of the course',
        condition: (progress: Record<string, boolean>) =>
            Object.values(progress).filter(Boolean).length >= 9,
    },
    {
        id: 'speed_learner',
        icon: '🚀',
        title: 'Speed Learner',
        description: 'Complete 5 chapters in one session',
        condition: (progress: Record<string, boolean>) =>
            Object.values(progress).filter(Boolean).length >= 5,
    },
    {
        id: 'module_complete',
        icon: '🏅',
        title: 'Module Champion',
        description: 'Complete any full module',
        condition: (progress: Record<string, boolean>) => {
            const modules = [
                [progress['1-1'], progress['1-2'], progress['1-3']],
                [progress['2-1'], progress['2-2'], progress['2-3']],
                [progress['3-1'], progress['3-2'], progress['3-3']],
                [progress['4-1'], progress['4-2'], progress['4-3']],
                [progress['5-1'], progress['5-2'], progress['5-3']],
                [progress['6-1'], progress['6-2']],
            ];
            return modules.some(module => module.every(Boolean));
        },
    },
    {
        id: 'completion',
        icon: '🏆',
        title: 'Course Complete',
        description: 'Complete all 17 chapters',
        condition: (progress: Record<string, boolean>) =>
            Object.values(progress).filter(Boolean).length === 17,
    },
];

export default function Achievements() {
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [mounted, setMounted] = useState(false);
    const [newlyUnlocked, setNewlyUnlocked] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
        checkAchievements();

        // Listen for progress updates
        window.addEventListener('progressUpdate', checkAchievements);
        return () => window.removeEventListener('progressUpdate', checkAchievements);
    }, []);

    const checkAchievements = () => {
        const progressData = localStorage.getItem('courseProgress');
        const progress = progressData ? JSON.parse(progressData) : {};

        const unlockedAchievements = localStorage.getItem('achievements');
        const previouslyUnlocked = unlockedAchievements ? JSON.parse(unlockedAchievements) : [];

        const updatedAchievements = ACHIEVEMENTS_LIST.map(achievement => {
            const isUnlocked = achievement.condition(progress);
            const wasUnlocked = previouslyUnlocked.includes(achievement.id);

            // Show notification for newly unlocked achievement
            if (isUnlocked && !wasUnlocked) {
                setNewlyUnlocked(achievement.id);
                setTimeout(() => setNewlyUnlocked(null), 3000);
            }

            return {
                id: achievement.id,
                icon: achievement.icon,
                title: achievement.title,
                description: achievement.description,
                unlocked: isUnlocked,
            };
        });

        setAchievements(updatedAchievements);

        // Save unlocked achievements
        const nowUnlocked = updatedAchievements
            .filter(a => a.unlocked)
            .map(a => a.id);
        localStorage.setItem('achievements', JSON.stringify(nowUnlocked));
    };

    if (!mounted) return null;

    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const totalCount = achievements.length;

    return (
        <>
            {/* Achievement Notification */}
            {newlyUnlocked && (
                <div className={styles.notification}>
                    <div className={styles.notificationContent}>
                        <span className={styles.notificationIcon}>
                            {achievements.find(a => a.id === newlyUnlocked)?.icon}
                        </span>
                        <div>
                            <div className={styles.notificationTitle}>Achievement Unlocked!</div>
                            <div className={styles.notificationDesc}>
                                {achievements.find(a => a.id === newlyUnlocked)?.title}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Achievements Display in Progress Tracker */}
            <div className={styles.achievementsSection}>
                <div className={styles.header}>
                    <h3 className={styles.title}>🏆 Achievements</h3>
                    <span className={styles.count}>
                        {unlockedCount}/{totalCount}
                    </span>
                </div>

                <div className={styles.grid}>
                    {achievements.map((achievement) => (
                        <div
                            key={achievement.id}
                            className={`${styles.badge} ${achievement.unlocked ? styles.unlocked : styles.locked
                                }`}
                        >
                            <div className={styles.icon}>{achievement.icon}</div>
                            <div className={styles.info}>
                                <div className={styles.badgeTitle}>{achievement.title}</div>
                                <div className={styles.badgeDesc}>{achievement.description}</div>
                            </div>
                            {achievement.unlocked && (
                                <div className={styles.checkmark}>✓</div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
