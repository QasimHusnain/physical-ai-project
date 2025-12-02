import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Torus, MeshDistortMaterial, MeshTransmissionMaterial, Stars } from '@react-three/drei';
import * as THREE from 'three';
import styles from './roboavatar.module.css';

function SpaceCreature({ onClick }: { onClick: () => void }) {
    const groupRef = useRef<THREE.Group>(null);
    const bodyRef = useRef<any>(null);
    const leftEyeRef = useRef<any>(null);
    const rightEyeRef = useRef<any>(null);
    const [hovered, setHover] = useState(false);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();

        if (groupRef.current) {
            // Gentle floating motion
            groupRef.current.position.y = Math.sin(t * 0.5) * 0.3;
            groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.2;
        }

        if (bodyRef.current) {
            // Subtle breathing effect
            const scale = 1 + Math.sin(t * 0.8) * 0.05;
            bodyRef.current.scale.set(scale, scale, scale);
        }

        // Blinking eyes
        if (leftEyeRef.current && rightEyeRef.current) {
            const blink = Math.floor(t * 2) % 10 === 0 ? 0.1 : 1;
            leftEyeRef.current.scale.y = blink;
            rightEyeRef.current.scale.y = blink;
        }
    });

    return (
        <group
            ref={groupRef}
            onClick={onClick}
            onPointerOver={() => setHover(true)}
            onPointerOut={() => setHover(false)}
        >
            {/* Main Body - Glossy Sphere */}
            <Sphere ref={bodyRef} args={[1.2, 64, 64]} position={[0, 0, 0]}>
                <MeshDistortMaterial
                    color={hovered ? "#00d4ff" : "#0088ff"}
                    attach="material"
                    distort={0.4}
                    speed={2}
                    roughness={0.1}
                    metalness={0.9}
                    envMapIntensity={1.5}
                />
            </Sphere>

            {/* Glass Visor */}
            <Sphere args={[1.25, 32, 32]} position={[0, 0.2, 0]} scale={[0.8, 0.6, 0.5]}>
                <MeshTransmissionMaterial
                    transmission={0.95}
                    thickness={0.2}
                    roughness={0.1}
                    chromaticAberration={0.5}
                    anisotropy={1}
                    color="#00f3ff"
                />
            </Sphere>

            {/* Eyes - Glowing */}
            <Sphere ref={leftEyeRef} args={[0.15, 16, 16]} position={[-0.3, 0.2, 1]}>
                <meshStandardMaterial
                    color="#00f3ff"
                    emissive="#00f3ff"
                    emissiveIntensity={hovered ? 3 : 2}
                />
            </Sphere>
            <Sphere ref={rightEyeRef} args={[0.15, 16, 16]} position={[0.3, 0.2, 1]}>
                <meshStandardMaterial
                    color="#00f3ff"
                    emissive="#00f3ff"
                    emissiveIntensity={hovered ? 3 : 2}
                />
            </Sphere>

            {/* Holographic Data Rings */}
            <HolographicRings />

            {/* Floating Limbs */}
            <FloatingLimb position={[-1.5, 0, 0]} rotation={[0, 0, Math.PI / 4]} />
            <FloatingLimb position={[1.5, 0, 0]} rotation={[0, 0, -Math.PI / 4]} />
        </group>
    );
}

function HolographicRings() {
    const ring1Ref = useRef<any>(null);
    const ring2Ref = useRef<any>(null);
    const ring3Ref = useRef<any>(null);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (ring1Ref.current) ring1Ref.current.rotation.x = t * 0.5;
        if (ring2Ref.current) ring2Ref.current.rotation.y = t * 0.7;
        if (ring3Ref.current) ring3Ref.current.rotation.z = t * 0.3;
    });

    return (
        <>
            <Torus ref={ring1Ref} args={[1.8, 0.02, 16, 100]} position={[0, 0, 0]}>
                <meshStandardMaterial color="#00f3ff" emissive="#00f3ff" emissiveIntensity={1} transparent opacity={0.6} />
            </Torus>
            <Torus ref={ring2Ref} args={[2.0, 0.02, 16, 100]} position={[0, 0, 0]}>
                <meshStandardMaterial color="#0088ff" emissive="#0088ff" emissiveIntensity={1} transparent opacity={0.4} />
            </Torus>
            <Torus ref={ring3Ref} args={[2.2, 0.02, 16, 100]} position={[0, 0, 0]}>
                <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1} transparent opacity={0.3} />
            </Torus>
        </>
    );
}

function FloatingLimb({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
    const limbRef = useRef<any>(null);

    useFrame((state) => {
        if (limbRef.current) {
            const t = state.clock.getElapsedTime();
            limbRef.current.position.y = position[1] + Math.sin(t * 0.8 + position[0]) * 0.2;
        }
    });

    return (
        <group ref={limbRef} position={position} rotation={rotation}>
            <Sphere args={[0.2, 16, 16]}>
                <meshStandardMaterial color="#0088ff" metalness={0.8} roughness={0.2} />
            </Sphere>
        </group>
    );
}

export default function RoboAvatar({ onTalkClick }: { onTalkClick: () => void }) {
    return (
        <div className={styles.container}>
            <div className={styles.canvasContainer}>
                <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
                    {/* Deep Space Background */}
                    <color attach="background" args={['#000510']} />
                    <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

                    {/* Lighting */}
                    <ambientLight intensity={0.3} />
                    <pointLight position={[10, 10, 10]} intensity={1} color="#00f3ff" />
                    <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff00ff" />
                    <spotLight position={[0, 5, 5]} angle={0.3} penumbra={1} intensity={1} color="#00d4ff" />

                    <SpaceCreature onClick={onTalkClick} />
                    <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
                </Canvas>
            </div>
            <div className={styles.controls}>
                <h3 className={styles.title}>RoboChat Assistant</h3>
                <p className={styles.subtitle}>Your AI-powered course companion from the stars ✨</p>
                <button className={styles.talkButton} onClick={onTalkClick}>
                    <span className={styles.buttonGlow}></span>
                    Talk to Bot 🤖
                </button>
            </div>
        </div>
    );
}
