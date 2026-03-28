import { useState, useEffect, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import Earth from './components/Earth';
import Satellites from './components/Satellites';
import DataCard from './components/DataCard';
import { getISSPosition } from './utils/satellite';

function SelectedSatelliteUpdater({ selectedSatellite, onUpdateData }) {
  const lastUpdateRef = useRef(0);

  useFrame((state) => {
    if (!selectedSatellite) return;

    const now = state.clock.elapsedTime;
    if (now - lastUpdateRef.current > 0.1) {
      // "Real-Time" (1x speed) coordinates since we aren't adding the multiplier to elapsed time
      const posData = getISSPosition(selectedSatellite.tleLine1, selectedSatellite.tleLine2, new Date());
      if (posData) {
        onUpdateData({
          name: selectedSatellite.name,
          ...posData
        });
      }
      lastUpdateRef.current = now;
    }
  });
  return null;
}

function App() {
  const [satellites, setSatellites] = useState([]);
  const [selectedSat, setSelectedSat] = useState(null);
  const [activeData, setActiveData] = useState(null);
  const [timeMultiplier, setTimeMultiplier] = useState(1); // Real-time default if toggle is clicked

  useEffect(() => {
    async function loadSatellites() {
      try {
        const response = await fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=json');

        if (!response.ok || response.status === 403) {
          throw new Error('Rate limited by CelesTrak');
        }

        const text = await response.text();
        if (text.startsWith('GP data has not updated')) {
          throw new Error('Rate limited by CelesTrak: Data has not updated');
        }

        const data = JSON.parse(text);
        const filtered = data.slice(0, 200).map(item => ({
          name: item.OBJECT_NAME,
          tleLine1: item.TLE_LINE1,
          tleLine2: item.TLE_LINE2
        }));
        setSatellites(filtered);
      } catch (err) {
        console.warn('Failed to load satellites (Rate Limit). Using fallback dataset.', err);
        setSatellites([
          {
            name: "ISS (ZARYA)",
            tleLine1: "1 25544U 98067A   24087.56455093  .00015488  00000-0  27883-3 0  9994",
            tleLine2: "2 25544  51.6416 247.4627 0006703 130.5360 325.0288 15.50020301411033"
          },
          {
            name: "HST (HUBBLE)",
            tleLine1: "1 20580U 90037B   24088.46820251  .00002871  00000-0  11340-3 0  9995",
            tleLine2: "2 20580  28.4691 268.0815 0002599 359.7896 112.5517 15.06014457639523"
          },
          {
            name: "TIANGONG",
            tleLine1: "1 48274U 21035A   24088.58617887  .00008544  00000-0  12821-3 0  9992",
            tleLine2: "2 48274  41.4721 346.7320 0005735  58.9814  13.6268 15.60228026162383"
          }
        ]);
      }
    }
    loadSatellites();
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#050510', overflow: 'hidden' }}>
      <DataCard
        data={activeData}
        timeMultiplier={timeMultiplier}
        onToggleSpeed={() => setTimeMultiplier(t => t === 1 ? 100 : 1)}
      />

      <Canvas camera={{ position: [0, 0, 3], fov: 45 }}>
        <color attach="background" args={['#050510']} />

        <ambientLight intensity={0.1} />
        <directionalLight position={[5, 3, 5]} intensity={1.5} />

        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <Suspense fallback={null}>
          <Earth radius={1} />
        </Suspense>

        <Satellites
          satellitesData={satellites}
          timeMultiplier={timeMultiplier}
          selectedSatellite={selectedSat}
          onSatelliteClick={(sat) => {
            setSelectedSat(sat);
          }}
        />

        {selectedSat && (
          <SelectedSatelliteUpdater
            selectedSatellite={selectedSat}
            onUpdateData={setActiveData}
          />
        )}

        <OrbitControls enablePan={true} minDistance={1.2} maxDistance={20} />

        <EffectComposer>
          <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={1.5} mipmapBlur />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

export default App;
