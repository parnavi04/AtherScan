import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { getISSPosition, geodeticToCartesian, getOrbitPoints } from '../utils/satellite';

export default function ISS({ tleLine1, tleLine2, onUpdateData, earthRadius = 1, timeMultiplier = 100 }) {
    const meshRef = useRef();
    const [orbitPoints, setOrbitPoints] = useState(null);

    // Track last update time to throttle UI updates for performance without jitter
    const lastUpdateRef = useRef(0);

    // Recalculate orbit path every 60 seconds
    useEffect(() => {
        const calculatePoints = () => {
            const pointsArray = getOrbitPoints(tleLine1, tleLine2, 100, earthRadius);
            setOrbitPoints(pointsArray);
        };

        calculatePoints();
        const interval = setInterval(calculatePoints, 60000);
        return () => clearInterval(interval);
    }, [tleLine1, tleLine2, earthRadius]);

    useFrame((state) => {
        const elapsedTimeMs = state.clock.elapsedTime * 1000;
        const simulatedDate = new Date(Date.now() + (elapsedTimeMs * timeMultiplier));
        const posData = getISSPosition(tleLine1, tleLine2, simulatedDate);
        if (posData && meshRef.current) {
            const [x, y, z] = geodeticToCartesian(posData.latitude, posData.longitude, posData.altitude, earthRadius);
            meshRef.current.position.set(x, y, z);

            // Update UI only every ~100ms
            const now = state.clock.elapsedTime;
            if (now - lastUpdateRef.current > 0.1) {
                onUpdateData(posData);
                lastUpdateRef.current = now;
            }
        }
    });

    return (
        <>
            {orbitPoints && (
                <Line
                    points={orbitPoints}
                    color="#00ffcc"
                    lineWidth={2}
                    transparent
                    opacity={0.5}
                />
            )}
            <mesh ref={meshRef}>
                <sphereGeometry args={[0.02, 16, 16]} />
                {/* High-tech glowing material */}
                <meshBasicMaterial color="#00ffcc" />
            </mesh>
        </>
    );
}
