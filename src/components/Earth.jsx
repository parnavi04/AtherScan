import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export default function Earth({ radius = 1 }) {
    // Use a reliable free Blue Marble texture URL
    const earthTexture = useTexture('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
    earthTexture.colorSpace = THREE.SRGBColorSpace;

    return (
        <mesh>
            <sphereGeometry args={[radius, 64, 64]} />
            <meshStandardMaterial map={earthTexture} roughness={0.6} metalness={0.1} />
        </mesh>
    );
}
