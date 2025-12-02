import React, { useState, useEffect } from 'react';
import styles from './auth.module.css';

interface UserProfile {
    name: string;
    email: string;
    password: string;
    level: string;
    programmingExp?: string;
    roboticsBackground?: string;
    primaryInterest?: string;
}

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [level, setLevel] = useState('Beginner');
    const [programmingExp, setProgrammingExp] = useState('Beginner');
    const [roboticsBackground, setRoboticsBackground] = useState('None');
    const [primaryInterest, setPrimaryInterest] = useState('Both');
    const [mounted, setMounted] = useState(false);
    const [error, setError] = useState('');
    const [recoveredPassword, setRecoveredPassword] = useState('');

    useEffect(() => {
        setMounted(true);
        const session = localStorage.getItem('activeSession');
        if (session) {
            setUser(JSON.parse(session));
        }
    }, []);

    const handleSignIn = () => {
        setError('');

        if (!email.trim() || !password.trim()) {
            setError('Email and password are required');
            return;
        }

        const usersData = localStorage.getItem('registeredUsers');
        const users: UserProfile[] = usersData ? JSON.parse(usersData) : [];

        const foundUser = users.find(u => u.email === email && u.password === password);

        if (!foundUser) {
            setError('Invalid email or password');
            return;
        }

        localStorage.setItem('activeSession', JSON.stringify(foundUser));
        setUser(foundUser);
    };

    const handleSignUp = () => {
        setError('');

        if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
            setError('All fields are required');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        const usersData = localStorage.getItem('registeredUsers');
        const users: UserProfile[] = usersData ? JSON.parse(usersData) : [];

        if (users.find(u => u.email === email)) {
            setError('Email already registered. Please sign in.');
            return;
        }

        const newUser = { name, email, password, level, programmingExp, roboticsBackground, primaryInterest };
        users.push(newUser);
        localStorage.setItem('registeredUsers', JSON.stringify(users));

        localStorage.setItem('activeSession', JSON.stringify(newUser));
        setUser(newUser);
    };

    const handleForgotPassword = () => {
        setError('');
        setRecoveredPassword('');

        if (!email.trim()) {
            setError('Please enter your email address');
            return;
        }

        const usersData = localStorage.getItem('registeredUsers');
        const users: UserProfile[] = usersData ? JSON.parse(usersData) : [];

        const foundUser = users.find(u => u.email === email);

        if (!foundUser) {
            setError('Email not found. Please sign up.');
            return;
        }

        setRecoveredPassword(foundUser.password);
    };

    const handleLogout = () => {
        localStorage.removeItem('activeSession');
        setUser(null);
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setLevel('Beginner');
        setError('');
        setRecoveredPassword('');
        setMode('signin');
    };

    if (!mounted) return null;

    if (user) {
        return (
            <>
                <div className={styles.logoutContainer}>
                    <button className={styles.logoutButton} onClick={handleLogout}>
                        Logout
                    </button>
                    <span className={styles.welcomeText}>Welcome, {user.name}!</span>
                </div>
                {children}
            </>
        );
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <h2 className={styles.title}>
                    {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Sign Up' : 'Forgot Password'}
                </h2>
                <p className={styles.description}>
                    {mode === 'signin'
                        ? 'Access the Robotics Course materials'
                        : mode === 'signup'
                            ? 'Register to access the Robotics Course'
                            : 'Enter your email to recover your password'}
                </p>

                {mode === 'signup' && (
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Name</label>
                        <input
                            type="text"
                            className={styles.input}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                        />
                    </div>
                )}

                <div className={styles.formGroup}>
                    <label className={styles.label}>Email</label>
                    <input
                        type="email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                    />
                </div>

                {mode !== 'forgot' && (
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Password</label>
                        <input
                            type="password"
                            className={styles.input}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                        />
                    </div>
                )}

                {mode === 'signup' && (
                    <>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Confirm Password</label>
                            <input
                                type="password"
                                className={styles.input}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter password"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Experience Level</label>
                            <select
                                className={styles.select}
                                value={level}
                                onChange={(e) => setLevel(e.target.value)}
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Programming Experience</label>
                            <select
                                className={styles.select}
                                value={programmingExp}
                                onChange={(e) => setProgrammingExp(e.target.value)}
                            >
                                <option value="None">None</option>
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Robotics Background</label>
                            <select
                                className={styles.select}
                                value={roboticsBackground}
                                onChange={(e) => setRoboticsBackground(e.target.value)}
                            >
                                <option value="None">None</option>
                                <option value="Hobby">Hobby</option>
                                <option value="Student">Student</option>
                                <option value="Professional">Professional</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Primary Interest</label>
                            <select
                                className={styles.select}
                                value={primaryInterest}
                                onChange={(e) => setPrimaryInterest(e.target.value)}
                            >
                                <option value="AI">Artificial Intelligence</option>
                                <option value="Robotics">Robotics</option>
                                <option value="Both">Both AI & Robotics</option>
                            </select>
                        </div>
                    </>
                )}

                {error && <div className={styles.error}>{error}</div>}

                {recoveredPassword && (
                    <div className={styles.success}>
                        Your password is: <strong>{recoveredPassword}</strong>
                    </div>
                )}

                <button
                    className={styles.button}
                    onClick={mode === 'signin' ? handleSignIn : mode === 'signup' ? handleSignUp : handleForgotPassword}
                >
                    {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Sign Up' : 'Recover Password'}
                </button>

                <div className={styles.toggleMode}>
                    {mode === 'signin' && (
                        <>
                            <p>
                                <span
                                    className={styles.link}
                                    onClick={() => {
                                        setMode('forgot');
                                        setError('');
                                        setRecoveredPassword('');
                                    }}
                                >
                                    Forgot Password?
                                </span>
                            </p>
                            <p>
                                Don't have an account?{' '}
                                <span
                                    className={styles.link}
                                    onClick={() => {
                                        setMode('signup');
                                        setError('');
                                    }}
                                >
                                    Sign Up
                                </span>
                            </p>
                        </>
                    )}
                    {mode === 'signup' && (
                        <p>
                            Already have an account?{' '}
                            <span
                                className={styles.link}
                                onClick={() => {
                                    setMode('signin');
                                    setError('');
                                    setName('');
                                    setConfirmPassword('');
                                }}
                            >
                                Sign In
                            </span>
                        </p>
                    )}
                    {mode === 'forgot' && (
                        <p>
                            Remember your password?{' '}
                            <span
                                className={styles.link}
                                onClick={() => {
                                    setMode('signin');
                                    setError('');
                                    setRecoveredPassword('');
                                }}
                            >
                                Sign In
                            </span>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
