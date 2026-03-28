import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { getISSPosition, geodeticToCartesian, getOrbitPoints } from '../utils/satellite';

const dummy = new THREE.Object3D();
const color = new THREE.Color();

export default function Satellites({ satellitesData, timeMultiplier, earthRadius = 1, selectedSatellite, onSatelliteClick }) {
    const meshRef = useRef();
    const [hovered, setHovered] = useState(null);

    // Calculate orbit trail if a satellite is selected
    const orbitPoints = useMemo(() => {
        if (!selectedSatellite) return null;
        return getOrbitPoints(selectedSatellite.tleLine1, selectedSatellite.tleLine2, 100, earthRadius);
    }, [selectedSatellite, earthRadius]);

    useFrame((state) => {
        if (!satellitesData || satellitesData.length === 0 || !meshRef.current) return;

        const elapsedTimeMs = state.clock.elapsedTime * 1000;
        const simulatedDate = new Date(Date.now() + (elapsedTimeMs * timeMultiplier));

        for (let i = 0; i < satellitesData.length; i++) {
            const sat = satellitesData[i];
            const posData = getISSPosition(sat.tleLine1, sat.tleLine2, simulatedDate);

            if (posData) {
                const [x, y, z] = geodeticToCartesian(posData.latitude, posData.longitude, posData.altitude, earthRadius);
                dummy.position.set(x, y, z);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);

                // Determine color
                const isSelected = selectedSatellite && selectedSatellite.name === sat.name;
                const isHovered = hovered === parseInt(i);

                if (isSelected) {
                    color.set('#ff003c'); // Highlight color (Neon Red)
                } else if (isHovered) {
                    color.set('#ffffff'); // Hover color (White)
                } else {
                    color.set('#00ffcc'); // Normal color (Neon Cyan)
                }
                meshRef.current.setColorAt(i, color);
            }
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
        meshRef.current.instanceColor.needsUpdate = true;
    });

    useEffect(() => {
        document.body.style.cursor = hovered !== null ? 'pointer' : 'auto';
    }, [hovered]);

    const handleClick = (e) => {
        e.stopPropagation();
        if (e.instanceId !== undefined && satellitesData[e.instanceId]) {
            onSatelliteClick(satellitesData[e.instanceId]);
        }
    };

    if (!satellitesData || satellitesData.length === 0) return null;

    return (
        <group>
            {orbitPoints && (
                <Line
                    points={orbitPoints}
                    color="#ff003c"
                    lineWidth={2}
                    transparent
                    opacity={0.6}
                />
            )}
            <instancedMesh
                ref={meshRef}
                args={[null, null, satellitesData.length]}
                onClick={handleClick}
                onPointerOver={(e) => { e.stopPropagation(); setHovered(e.instanceId); }}
                onPointerOut={(e) => { e.stopPropagation(); setHovered(null); }}
            >
                <sphereGeometry args={[0.04, 16, 16]} />
                <meshBasicMaterial />
            </instancedMesh>
        </group>
    );
}
