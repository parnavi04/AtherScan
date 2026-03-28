import * as satellite from 'satellite.js';

export function getISSPosition(tleLine1, tleLine2, date = new Date()) {
  const satrec = satellite.twoline2satrec(tleLine1, tleLine2);

  const positionAndVelocity = satellite.propagate(satrec, date);
  const positionEci = positionAndVelocity.position;
  const velocityEci = positionAndVelocity.velocity;

  if (!positionEci || !velocityEci) {
    return null;
  }

  const gmst = satellite.gstime(date);
  const positionGd = satellite.eciToGeodetic(positionEci, gmst);

  // Calculate Euclidean velocity (km/s)
  const velocity = Math.sqrt(
    Math.pow(velocityEci.x, 2) +
    Math.pow(velocityEci.y, 2) +
    Math.pow(velocityEci.z, 2)
  );

  return {
    latitude: satellite.degreesLat(positionGd.latitude),
    longitude: satellite.degreesLong(positionGd.longitude),
    altitude: positionGd.height, // km
    velocity: velocity, // km/s
  };
}

export function geodeticToCartesian(lat, lon, alt, earthRadius = 1) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  // Altitude normalized relative to Earth radius (roughly 6371km)
  const r = earthRadius + (alt / 6371) * earthRadius;

  // Three.js uses right-handed coordinate system
  const x = -(r * Math.sin(phi) * Math.cos(theta));
  const z = (r * Math.sin(phi) * Math.sin(theta));
  const y = (r * Math.cos(phi));

  return [x, y, z];
}

export function getOrbitPoints(tleLine1, tleLine2, segments = 100, earthRadius = 1) {
  const satrec = satellite.twoline2satrec(tleLine1, tleLine2);
  const points = [];

  // ISS orbit is ~92.68 minutes
  const orbitDurationMs = 92.68 * 60 * 1000;
  const now = Date.now();

  for (let i = 0; i <= segments; i++) {
    const timeOffset = (i / segments) * orbitDurationMs;
    const date = new Date(now + timeOffset);

    const positionAndVelocity = satellite.propagate(satrec, date);
    const positionEci = positionAndVelocity.position;

    if (positionEci) {
      const gmst = satellite.gstime(date);
      const positionGd = satellite.eciToGeodetic(positionEci, gmst);

      // Ensure we have valid geodetic numbers before math
      if (!isNaN(positionGd.latitude) && !isNaN(positionGd.longitude) && !isNaN(positionGd.height)) {
        const lat = satellite.degreesLat(positionGd.latitude);
        const lon = satellite.degreesLong(positionGd.longitude);
        const alt = positionGd.height;

        const cartesian = geodeticToCartesian(lat, lon, alt, earthRadius);
        // Ensure valid cartesian
        if (!isNaN(cartesian[0]) && !isNaN(cartesian[1]) && !isNaN(cartesian[2])) {
          points.push(cartesian);
        }
      }
    }
  }

  return points;
}
