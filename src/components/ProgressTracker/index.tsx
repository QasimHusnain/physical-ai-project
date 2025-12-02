import React, { useState, useEffect } from 'react';
import styles from './progress.module.css';
import Achievements from '../Achievements';

interface Module {
    id: number;
    name: string;
    chapters: number;
}

const MODULES: Module[] = [
    { id: 1, name: 'Foundations', chapters: 3 },
    { id: 2, name: 'ROS 2', chapters: 3 },
    { id: 3, name: 'Digital Twin', chapters: 3 },
    { id: 4, name: 'AI Perception', chapters: 3 },
    { id: 5, name: 'VLA', chapters: 3 },
    { id: 6, name: 'Capstone', chapters: 2 },
];

const TOTAL_CHAPTERS = 17;

export default function ProgressTracker() {
    const [isOpen, setIsOpen] = useState(false);
    const [progress, setProgress] = useState<Record<string, boolean>>({});
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const savedProgress = localStorage.getItem('courseProgress');
        if (savedProgress) {
            setProgress(JSON.parse(savedProgress));
        }

        const handleProgressUpdate = () => {
            const updatedProgress = localStorage.getItem('courseProgress');
            if (updatedProgress) {
                setProgress(JSON.parse(updatedProgress));
            }
        };

        window.addEventListener('progressUpdate', handleProgressUpdate);
        return () => window.removeEventListener('progressUpdate', handleProgressUpdate);
    }, []);

    const toggleChapter = (moduleId: number, chapterNum: number) => {
        const key = `${moduleId}-${chapterNum}`;
        const newProgress = { ...progress, [key]: !progress[key] };
        setProgress(newProgress);
        localStorage.setItem('courseProgress', JSON.stringify(newProgress));
    };

    const getCompletedCount = () => Object.values(progress).filter(Boolean).length;
    const getProgressPercentage = () => Math.round((getCompletedCount() / TOTAL_CHAPTERS) * 100);
    const getModuleProgress = (moduleId: number, chapters: number) => {
        let completed = 0;
        for (let i = 1; i <= chapters; i++) {
            if (progress[`${moduleId}-${i}`]) completed++;
        }
        return completed;
    };

    if (!mounted) return null;

    return (
        <>
            <button className={styles.progressButton} onClick={() => setIsOpen(!isOpen)} aria-label="Track Progress">
                <div className={styles.progressRing}>
                    <svg width="60" height="60">
                        <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(0, 243, 255, 0.2)" strokeWidth="3" />
                        <circle cx="30" cy="30" r="26" fill="none" stroke="#00f3ff" strokeWidth="3"
                            strokeDasharray={`${2 * Math.PI * 26}`}
                            strokeDashoffset={`${2 * Math.PI * 26 * (1 - getProgressPercentage() / 100)}`}
                            strokeLinecap="round" transform="rotate(-90 30 30)" className={styles.progressCircle} />
                    </svg>
                    <span className={styles.progressPercent}>{getProgressPercentage()}%</span>
                </div>
            </button>

            {isOpen && (
                <div className={styles.overlay} onClick={() => setIsOpen(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.header}>
                            <h2 className={styles.title}>📊 Your Learning Progress</h2>
                            <button className={styles.closeButton} onClick={() => setIsOpen(false)}>✕</button>
                        </div>

                        <div className={styles.stats}>
                            <div className={styles.statItem}>
                                <div className={styles.statNumber}>{getCompletedCount()}</div>
                                <div className={styles.statLabel}>Chapters Done</div>
                            </div>
                            <div className={styles.statDivider}></div>
                            <div className={styles.statItem}>
                                <div className={styles.statNumber}>{TOTAL_CHAPTERS - getCompletedCount()}</div>
                                <div className={styles.statLabel}>Remaining</div>
                            </div>
                            <div className={styles.statDivider}></div>
                            <div className={styles.statItem}>
                                <div className={styles.statNumber}>{getProgressPercentage()}%</div>
                                <div className={styles.statLabel}>Complete</div>
                            </div>
                        </div>

                        <div className={styles.moduleList}>
                            {MODULES.map((module) => {
                                const moduleCompleted = getModuleProgress(module.id, module.chapters);
                                const modulePercent = Math.round((moduleCompleted / module.chapters) * 100);

                                return (
                                    <div key={module.id} className={styles.moduleItem}>
                                        <div className={styles.moduleHeader}>
                                            <span className={styles.moduleName}>{module.id}. {module.name}</span>
                                            <span className={styles.moduleProgress}>{moduleCompleted}/{module.chapters}</span>
                                        </div>
                                        <div className={styles.progressBar}>
                                            <div className={styles.progressFill} style={{ width: `${modulePercent}%` }}></div>
                                        </div>
                                        <div className={styles.chapterList}>
                                            {Array.from({ length: module.chapters }, (_, i) => {
                                                const chapterNum = i + 1;
                                                const isCompleted = progress[`${module.id}-${chapterNum}`];
                                                return (
                                                    <button key={chapterNum}
                                                        className={`${styles.chapterCheckbox} ${isCompleted ? styles.completed : ''}`}
                                                        onClick={() => toggleChapter(module.id, chapterNum)}>
                                                        {isCompleted ? '✓' : chapterNum}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <Achievements />

                        <div className={styles.footer}>
                            <p className={styles.footerText}>
                                🤖 Progress tracks automatically as you read! Keep going! 🚀
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
