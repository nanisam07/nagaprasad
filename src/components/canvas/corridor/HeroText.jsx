import { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

// ============================================================
// FONTS
// ============================================================

const RUBIK_SCRIBBLE_URL =
    '/fonts/RubikScribble-Regular.ttf';

const CABIN_SKETCH_URL =
    '/fonts/CabinSketch-Regular.ttf';

// ============================================================
// HERO TEXT
// ============================================================

const HeroText = ({ position = [0, 0.3, 0] }) => {

    const groupRef = useRef();

    const titleRef = useRef();
    const taglineRef = useRef();

    const { camera } = useThree();

    // ========================================================
    // RESPONSIVE SCALE
    // ========================================================

    const [scale, setScale] = useState(1);

    useEffect(() => {

        const updateScale = () => {

            const width = window.innerWidth;

            const minWidth = 320;
            const maxWidth = 1200;

            const minScale = 0.65;
            const maxScale = 1.0;

            const clampedWidth = Math.max(
                minWidth,
                Math.min(maxWidth, width)
            );

            const t =
                (clampedWidth - minWidth) /
                (maxWidth - minWidth);

            setScale(
                minScale +
                t * (maxScale - minScale)
            );
        };

        updateScale();

        window.addEventListener(
            'resize',
            updateScale
        );

        return () => {
            window.removeEventListener(
                'resize',
                updateScale
            );
        };

    }, []);

    // ========================================================
    // ANIMATION
    // ========================================================

    const splitAmount = useRef(0);
    const targetSplit = useRef(0);

    const floatY = useRef(0);

    const worldPosVec =
        useRef(new THREE.Vector3());

    // ========================================================
    // FRAME ANIMATION
    // ========================================================

    useFrame((state) => {

        if (!groupRef.current) return;

        const time =
            state.clock.elapsedTime;

        // ----------------------------------------------------
        // WORLD POSITION
        // ----------------------------------------------------

        groupRef.current.getWorldPosition(
            worldPosVec.current
        );

        const distance =
            camera.position.z -
            worldPosVec.current.z;

        // ----------------------------------------------------
        // SPLIT SETTINGS
        // ----------------------------------------------------

        const SPLIT_START = 3;
        const SPLIT_PEAK = 0;
        const SPLIT_END = -2;

        const SPLIT_AMOUNT = 0.35;

        // ----------------------------------------------------
        // SPLIT LOGIC
        // ----------------------------------------------------

        if (
            distance > SPLIT_PEAK &&
            distance < SPLIT_START
        ) {

            const t =
                (SPLIT_START - distance) /
                (SPLIT_START - SPLIT_PEAK);

            targetSplit.current =
                SPLIT_AMOUNT *
                easeOutQuad(t);

        } else if (
            distance <= SPLIT_PEAK &&
            distance > SPLIT_END
        ) {

            const t =
                (distance - SPLIT_END) /
                (SPLIT_PEAK - SPLIT_END);

            targetSplit.current =
                SPLIT_AMOUNT *
                easeOutQuad(t);

        } else {

            targetSplit.current = 0;
        }

        // Smooth movement
        splitAmount.current =
            THREE.MathUtils.lerp(
                splitAmount.current,
                targetSplit.current,
                0.08
            );

        // ----------------------------------------------------
        // TITLE
        // ----------------------------------------------------

        if (titleRef.current) {

            if (titleRef.current.material) {
                titleRef.current.material.opacity = 1;
            }

            // Very small horizontal movement.
            // This keeps the title stable instead of
            // breaking individual letters apart.

            titleRef.current.position.x =
                splitAmount.current * 0.03;

            titleRef.current.position.y =
                0.25 +
                Math.sin(time * 0.7) * 0.006;

            titleRef.current.rotation.z =
                Math.sin(time * 0.5) * 0.004;
        }

        // ----------------------------------------------------
        // TAGLINE
        // ----------------------------------------------------

        if (taglineRef.current) {

            if (taglineRef.current.material) {
                taglineRef.current.material.opacity = 1;
            }

            taglineRef.current.position.x =
                splitAmount.current * 0.02;

            taglineRef.current.position.y =
                -0.42 +
                Math.sin(time * 0.6) * 0.004;
        }

        // ----------------------------------------------------
        // FLOATING
        // ----------------------------------------------------

        floatY.current =
            Math.sin(time * 0.5) * 0.02;

        groupRef.current.position.y =
            position[1] + floatY.current;
    });

    // ========================================================
    // RENDER
    // ========================================================

    return (

        <group
            ref={groupRef}
            position={position}
            scale={[scale, scale, 1]}
        >

            {/* ================================================= */}
            {/* NAGA PRASAD */}
            {/* ================================================= */}

            <Text
                ref={titleRef}
                position={[
                    0,
                    0.25,
                    0
                ]}
                fontSize={0.58}
                font={RUBIK_SCRIBBLE_URL}
                color="#ffffff"
                outlineWidth={0.008}
                outlineColor="#1a1a1a"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.01}
            >
                NAGA PRASAD
            </Text>


            {/* ================================================= */}
            {/* MOTIVATIONAL SPEAKER */}
            {/* ================================================= */}

            <Text
                ref={taglineRef}
                position={[
                    0,
                    -0.42,
                    0.3
                ]}
                fontSize={0.14}
                font={CABIN_SKETCH_URL}
                color="#555555"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.02}
            >
                &lt; MOTIVATIONAL SPEAKER /&gt;
            </Text>


            {/* ================================================= */}
            {/* DECORATIVE STARS */}
            {/* ================================================= */}

            <SmallStar
                position={[-1.35, 0.58, 0]}
                scale={0.07}
            />

            <SmallStar
                position={[1.35, 0.50, 0]}
                scale={0.05}
            />

            <SmallStar
                position={[-1.10, -0.62, 0]}
                scale={0.04}
            />

            <SmallStar
                position={[1.15, -0.58, 0]}
                scale={0.035}
            />

        </group>
    );
};


// ============================================================
// EASING
// ============================================================

const easeOutQuad = (t) => {
    return t * (2 - t);
};


// ============================================================
// SMALL STAR
// ============================================================

const SmallStar = ({
    position,
    scale = 0.1
}) => {

    return (

        <group
            position={position}
            scale={scale}
        >

            {[0, 1, 2, 3].map((i) => (

                <mesh
                    key={i}
                    rotation={[
                        0,
                        0,
                        (i * Math.PI) / 4
                    ]}
                >

                    <planeGeometry
                        args={[1, 0.12]}
                    />

                    <meshBasicMaterial
                        color="#333"
                        transparent
                        opacity={0.6}
                        side={THREE.DoubleSide}
                    />

                </mesh>

            ))}

        </group>
    );
};


export default HeroText;