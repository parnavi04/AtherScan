import { motion } from 'framer-motion';

export default function DataCard({ data, timeMultiplier, onToggleSpeed }) {
    if (!data) return (
        <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'rgba(10, 15, 30, 0.75)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(0, 255, 204, 0.3)',
            borderRadius: '16px',
            padding: '24px',
            color: '#fff',
            fontFamily: "'Inter', sans-serif",
            zIndex: 10
        }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '1rem', color: '#00ffcc' }}>AetherScan active</h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#8892b0' }}>Click a satellite to view data...</p>
            <button
                onClick={onToggleSpeed}
                style={{
                    marginTop: '16px',
                    padding: '8px 16px',
                    background: timeMultiplier === 1 ? 'rgba(0, 255, 204, 0.1)' : 'rgba(255, 50, 150, 0.2)',
                    border: `1px solid ${timeMultiplier === 1 ? '#00ffcc' : '#ff3296'}`,
                    color: timeMultiplier === 1 ? '#00ffcc' : '#ff3296',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    width: '100%',
                    fontWeight: 'bold',
                    transition: 'all 0.3s ease'
                }}
            >
                {timeMultiplier === 1 ? 'Speed: Real-Time (1x)' : 'Speed: Fast-Forward (100x)'}
            </button>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: [0, -10, 0] }}
            transition={{
                y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 1 }
            }}
            style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'rgba(10, 15, 30, 0.75)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(0, 255, 204, 0.3)',
                borderRadius: '16px',
                padding: '24px',
                color: '#fff',
                fontFamily: "'Inter', sans-serif",
                boxShadow: '0 8px 32px rgba(0, 255, 204, 0.15)',
                width: '300px',
                zIndex: 10
            }}
        >
            <h2 style={{ margin: '0 0 16px', fontSize: '1.2rem', color: '#00ffcc', textTransform: 'uppercase', letterSpacing: '2px', wordBreak: 'break-all' }}>
                {data.name || 'AetherScan'}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#8892b0' }}>Latitude</span>
                    <span style={{ fontWeight: '500' }}>{data.latitude.toFixed(4)}°</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#8892b0' }}>Longitude</span>
                    <span style={{ fontWeight: '500' }}>{data.longitude.toFixed(4)}°</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#8892b0' }}>Altitude</span>
                    <span style={{ fontWeight: '500' }}>{data.altitude.toFixed(2)} km</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#8892b0' }}>Velocity</span>
                    <span style={{ fontWeight: '500' }}>{data.velocity.toFixed(2)} km/s</span>
                </div>
            </div>

            <button
                onClick={onToggleSpeed}
                style={{
                    marginTop: '20px',
                    padding: '8px 16px',
                    background: timeMultiplier === 1 ? 'rgba(0, 255, 204, 0.1)' : 'rgba(255, 50, 150, 0.2)',
                    border: `1px solid ${timeMultiplier === 1 ? '#00ffcc' : '#ff3296'}`,
                    color: timeMultiplier === 1 ? '#00ffcc' : '#ff3296',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    width: '100%',
                    fontWeight: 'bold',
                    transition: 'all 0.3s ease'
                }}
            >
                {timeMultiplier === 1 ? 'Speed: Real-Time (1x)' : 'Speed: Fast-Forward (100x)'}
            </button>
        </motion.div>
    );
}
