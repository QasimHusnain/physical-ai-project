import React, { useState, useEffect, useRef } from 'react';
import styles from './chatbot.module.css';

interface Message {
    role: 'user' | 'bot';
    content: string;
    timestamp: string;
}

interface ChatBotProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function ChatBot({ isOpen, onClose }: ChatBotProps) {
    const [question, setQuestion] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Load history on mount
    useEffect(() => {
        const session = localStorage.getItem('activeSession');
        if (session) {
            const user = JSON.parse(session);
            const historyKey = `chat_history_${user.email}`;
            const savedHistory = localStorage.getItem(historyKey);
            if (savedHistory) {
                setMessages(JSON.parse(savedHistory));
            } else {
                // Initial greeting
                setMessages([{
                    role: 'bot',
                    content: `Hello ${user.name}! I'm your Robotics Course Assistant. How can I help you today?`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            }
        }
    }, []);

    // Save history on update
    useEffect(() => {
        const session = localStorage.getItem('activeSession');
        if (session && messages.length > 0) {
            const user = JSON.parse(session);
            const historyKey = `chat_history_${user.email}`;
            localStorage.setItem(historyKey, JSON.stringify(messages));
        }
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async () => {
        if (!question.trim()) return;

        const userMsg: Message = {
            role: 'user',
            content: question,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMsg]);
        setQuestion('');
        setLoading(true);

        try {
            const res = await fetch("http://localhost:8001/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question: userMsg.content }),
            });

            if (!res.body) throw new Error("No response body");

            // Create a placeholder for the bot's response
            const botMsg: Message = {
                role: 'bot',
                content: "",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            setMessages(prev => [...prev, botMsg]);
            setLoading(false); // Stop loading indicator as soon as stream starts

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let done = false;

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                const chunkValue = decoder.decode(value, { stream: true });

                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMsg = newMessages[newMessages.length - 1];
                    if (lastMsg.role === 'bot') {
                        lastMsg.content += chunkValue;
                    }
                    return newMessages;
                });
            }

        } catch (error) {
            console.error(error);
            const errorMsg: Message = {
                role: 'bot',
                content: "Network error. Please try again later.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorMsg]);
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay}>
            <div className={styles.chatWindow}>
                {/* Header */}
                <div className={styles.header}>
                    <div className={styles.headerInfo}>
                        <div className={styles.avatar}>🤖</div>
                        <div>
                            <h3 className={styles.botName}>RoboChat</h3>
                            <span className={styles.status}>Online</span>
                        </div>
                    </div>
                    <button className={styles.closeButton} onClick={onClose}>×</button>
                </div>

                {/* Messages Area */}
                <div className={styles.messagesContainer}>
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`${styles.messageRow} ${msg.role === 'user' ? styles.userRow : styles.botRow}`}>
                            <div className={`${styles.bubble} ${msg.role === 'user' ? styles.userBubble : styles.botBubble}`}>
                                <div className={styles.messageContent}>{msg.content}</div>
                                <div className={styles.timestamp}>
                                    {msg.timestamp}
                                    {msg.role === 'user' && <span className={styles.tick}>✓✓</span>}
                                </div>
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className={styles.messageRow}>
                            <div className={`${styles.bubble} ${styles.botBubble}`}>
                                <div className={styles.typingIndicator}>
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className={styles.inputArea}>
                    <input
                        type="text"
                        className={styles.input}
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type a message..."
                    />
                    <button className={styles.sendButton} onClick={handleSend}>
                        ➤
                    </button>
                </div>
            </div>
        </div>
    );
}
