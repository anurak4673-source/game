import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatedTechWrapper } from './AnimatedTechWrapper';
import { cityTextures } from './proceduralTextures';

interface TransportTech3DProps {
  selectedTechIds: Set<string>;
  buildOrderMap: Map<string, number>;
  buildTrigger: number;
}

/** ยานพาหนะ 3 มิติรายละเอียดสูง: มีล้อ 4 ล้อพร้อมขอบล้อ กระจกหน้า-หลัง ไฟหน้า ไฟท้าย และควันไอเสียสำหรับรถสันดาป */
const MovingVehicle: React.FC<{
  axis: 'x' | 'z';
  fixedCoord: number;
  offset: number;
  speed: number;
  range: number;
  color: string;
  isBus?: boolean;
  hasLidar?: boolean;
  isEv?: boolean;
  hasExhaust?: boolean;
}> = ({
  axis,
  fixedCoord,
  offset,
  speed,
  range,
  color,
  isBus = false,
  hasLidar = false,
  isEv = false,
  hasExhaust = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const lidarRef = useRef<THREE.Group>(null);
  const exhaustRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const raw = ((t * speed + offset) % (range * 2)) - range;
    if (groupRef.current) {
      if (axis === 'x') {
        groupRef.current.position.set(raw, 0.12, fixedCoord);
        groupRef.current.rotation.y = speed > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        groupRef.current.position.set(fixedCoord, 0.12, raw);
        groupRef.current.rotation.y = speed > 0 ? 0 : Math.PI;
      }
    }
    if (lidarRef.current) {
      lidarRef.current.rotation.y = t * 6.5;
    }
    if (exhaustRef.current) {
      const c = (t * 2.2 + offset) % 1;
      exhaustRef.current.position.set(0, 0.25 + c * 0.45, -0.7 - c * 0.7);
      const s = 0.12 + c * 0.24;
      exhaustRef.current.scale.set(s, s, s);
    }
  });

  const length = isBus ? 2.15 : 1.24;
  const height = isBus ? 0.64 : 0.34;
  const width = isBus ? 0.68 : 0.6;
  const wheelZ = length * 0.32;

  return (
    <group ref={groupRef}>
      {/* Chassis Lower Body */}
      <mesh position={[0, height / 2 + 0.12, 0]} castShadow>
        <boxGeometry args={[width, height, length]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.35} />
      </mesh>
      {/* Cabin / Glazed Upper Greenhouse */}
      <mesh position={[0, height + (isBus ? 0.16 : 0.24), isBus ? 0 : -0.06]} castShadow>
        <boxGeometry args={[width * 0.88, isBus ? 0.14 : 0.26, length * (isBus ? 0.92 : 0.56)]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.5} />
      </mesh>
      {/* Side & Windshield Glass Reflection Strip */}
      <mesh position={[0, isBus ? height * 0.72 + 0.12 : height + 0.24, isBus ? 0 : -0.06]}>
        <boxGeometry args={[width * (isBus ? 1.02 : 0.91), isBus ? 0.28 : 0.18, length * (isBus ? 0.86 : 0.52)]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.08} metalness={0.35} />
      </mesh>
      {/* 4 Detailed Wheels + Alloy Rims */}
      {[
        [-width / 2 - 0.02, 0.14, wheelZ],
        [width / 2 + 0.02, 0.14, wheelZ],
        [-width / 2 - 0.02, 0.14, -wheelZ],
        [width / 2 + 0.02, 0.14, -wheelZ],
      ].map((wp, i) => (
        <group key={i} position={wp as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.075, 0.075, 0.11, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {/* Glowing Headlights */}
      <mesh position={[-width * 0.28, 0.26, length / 2 + 0.015]}>
        <boxGeometry args={[0.14, 0.08, 0.03]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[width * 0.28, 0.26, length / 2 + 0.015]}>
        <boxGeometry args={[0.14, 0.08, 0.03]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={1.4} />
      </mesh>
      {/* Red Taillights */}
      <mesh position={[0, 0.28, -length / 2 - 0.015]}>
        <boxGeometry args={[width * 0.8, 0.07, 0.03]} />
        <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={1.1} />
      </mesh>
      {/* EV Glowing Cyan Trim Strip */}
      {isEv && (
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[width + 0.02, 0.05, length * 0.88]} />
          <meshStandardMaterial color="#38bdf8" emissive="#22d3ee" emissiveIntensity={1.1} />
        </mesh>
      )}
      {/* Autonomous Rotating LiDAR Sensor Turret */}
      {hasLidar && (
        <group ref={lidarRef} position={[0, height + 0.44, 0]}>
          <mesh>
            <cylinderGeometry args={[0.15, 0.18, 0.16, 14]} />
            <meshStandardMaterial color="#0f172a" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.165, 0.165, 0.05, 14]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.3} />
          </mesh>
        </group>
      )}
      {/* Legacy Exhaust Smoke Puff */}
      {hasExhaust && (
        <mesh ref={exhaustRef} position={[0, 0.3, -0.8]}>
          <dodecahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#475569" transparent opacity={0.62} roughness={1} />
        </mesh>
      )}
    </group>
  );
};

const AnimatedSkytrain: React.FC = () => {
  const trainRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!trainRef.current) return;
    const t = clock.getElapsedTime();
    const x = Math.sin(t * 0.42) * 18.2;
    trainRef.current.position.set(x, 3.08, 1.5);
  });

  return (
    <group>
      {/* Concrete Box-Girder Viaduct Track spanning Expanded 48u City */}
      <mesh position={[0, 2.65, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[45.0, 0.32, 1.18]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
      </mesh>
      {/* Acoustic Side Parapets */}
      <mesh position={[0, 2.86, 2.08]}>
        <boxGeometry args={[45.0, 0.22, 0.08]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[0, 2.86, 0.92]}>
        <boxGeometry args={[45.0, 0.22, 0.08]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      {/* Twin Steel Guide Rails + Glowing Third Rail */}
      <mesh position={[0, 2.83, 1.25]}>
        <boxGeometry args={[44.8, 0.05, 0.07]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.83, 1.75]}>
        <boxGeometry args={[44.8, 0.05, 0.07]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.82, 1.5]}>
        <boxGeometry args={[44.8, 0.04, 0.14]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.8} />
      </mesh>
      {/* Sculpted Concrete Support Piers with T-Cap Beams */}
      {[-20, -14.8, -9.6, -4.8, 0, 4.8, 9.6, 14.8, 20].map((px, i) => (
        <group key={`pillar-${i}`} position={[px, 0, 1.5]}>
          <mesh position={[0, 1.25, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.34, 2.5, 12]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.65} />
          </mesh>
          <mesh position={[0, 2.42, 0]} castShadow>
            <boxGeometry args={[0.7, 0.22, 1.32]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* Modern Glass-and-Steel Central Skytrain Station */}
      <group position={[-0.3, 2.9, 1.5]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[4.8, 0.16, 2.6]} />
          <meshStandardMaterial color="#0284c7" metalness={0.35} roughness={0.3} />
        </mesh>
        {/* Structural Arches */}
        {[-2.1, -0.7, 0.7, 2.1].map((ax, i) => (
          <mesh key={i} position={[ax, 0.55, 1.22]}>
            <boxGeometry args={[0.12, 1.1, 0.12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.5} />
          </mesh>
        ))}
        {/* Glass Platform Screen Wall */}
        <mesh position={[0, 0.48, 1.18]}>
          <boxGeometry args={[4.5, 0.88, 0.06]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.4} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.48, -1.18]}>
          <boxGeometry args={[4.5, 0.88, 0.06]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.4} roughness={0.1} />
        </mesh>
      </group>
      {/* Articulated 3-Car Aerodynamic Electric Skytrain */}
      <group ref={trainRef}>
        {[-1.62, 0, 1.62].map((cx, i) => (
          <group key={`car-${i}`} position={[cx, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.48, 0.62, 0.76]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.2} />
            </mesh>
            {/* Dark Tinted Passenger Window Band */}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[1.5, 0.24, 0.78]} />
              <meshStandardMaterial color="#0c4a6e" emissive="#38bdf8" emissiveIntensity={0.42} roughness={0.1} />
            </mesh>
            {/* Cyan Speed Stripe */}
            <mesh position={[0, -0.14, 0]}>
              <boxGeometry args={[1.51, 0.08, 0.78]} />
              <meshStandardMaterial color="#06b6d4" emissive="#22d3ee" emissiveIntensity={0.6} />
            </mesh>
            {/* Rooftop HVAC Pods */}
            <mesh position={[0, 0.35, 0]}>
              <boxGeometry args={[0.7, 0.08, 0.44]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
          </group>
        ))}
        {/* Headlamps at both ends */}
        <mesh position={[2.38, -0.05, 0]}>
          <boxGeometry args={[0.04, 0.14, 0.55]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[-2.38, -0.05, 0]}>
          <boxGeometry args={[0.04, 0.14, 0.55]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.5} />
        </mesh>
      </group>
    </group>
  );
};

const DeliveryDronesFleet: React.FC = () => {
  const drone1 = useRef<THREE.Group>(null);
  const drone2 = useRef<THREE.Group>(null);
  const drone3 = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (drone1.current) {
      drone1.current.position.set(Math.cos(t * 0.72) * 12, 5.5 + Math.sin(t * 2.5) * 0.25, Math.sin(t * 0.72) * 8);
      drone1.current.rotation.y = -t * 0.72;
    }
    if (drone2.current) {
      drone2.current.position.set(Math.sin(t * 0.58 + 2) * 11, 6.4 + Math.cos(t * 2.2) * 0.2, Math.cos(t * 0.58 + 2) * 9);
      drone2.current.rotation.y = t * 0.58;
    }
    if (drone3.current) {
      drone3.current.position.set(-2 + Math.cos(t * 0.85 + 4) * 10, 5.9 + Math.sin(t * 3) * 0.2, 2 + Math.sin(t * 0.85 + 4) * 7);
    }
  });

  const renderDrone = (ref: React.RefObject<THREE.Group>) => (
    <group ref={ref}>
      {/* Central Carbon Drone Body */}
      <mesh castShadow>
        <boxGeometry args={[0.42, 0.14, 0.42]} />
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.3, 0.06, 0.3]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.7} />
      </mesh>
      {/* X-Frame Carbon Arms + 4 Rotor Hubs & Translucent Spinning Discs */}
      <mesh rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[1.05, 0.04, 0.06]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh rotation={[0, -Math.PI / 4, 0]}>
        <boxGeometry args={[1.05, 0.04, 0.06]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {[
        [-0.38, 0.08, -0.38],
        [0.38, 0.08, -0.38],
        [-0.38, 0.08, 0.38],
        [0.38, 0.08, 0.38],
      ].map((p, idx) => (
        <group key={idx} position={p as [number, number, number]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.015, 14]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
      {/* Strapped Delivery Cardboard Parcel */}
      <mesh position={[0, -0.22, 0]} castShadow>
        <boxGeometry args={[0.36, 0.28, 0.34]} />
        <meshStandardMaterial color="#d97706" roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <boxGeometry args={[0.38, 0.06, 0.36]} />
        <meshStandardMaterial color="#fef3c7" />
      </mesh>
    </group>
  );

  return (
    <group>
      {renderDrone(drone1)}
      {renderDrone(drone2)}
      {renderDrone(drone3)}
    </group>
  );
};

export const TransportTech3D: React.FC<TransportTech3DProps> = ({
  selectedTechIds,
  buildOrderMap,
  buildTrigger,
}) => {
  const solarTex = useMemo(() => cityTextures.getSolarPanelTexture(), []);

  return (
    <group>
      {/* Baseline Commuter Cars */}
      <MovingVehicle axis="x" fixedCoord={2.05} offset={0} speed={2.2} range={19} color="#cbd5e1" />
      <MovingVehicle axis="x" fixedCoord={0.95} offset={11} speed={-2.0} range={19} color="#94a3b8" />
      <MovingVehicle axis="z" fixedCoord={-4.65} offset={4} speed={1.9} range={13} color="#f87171" />

      {/* TR-01: Electric Vehicles + Detailed Solar-Canopy EV Charging Stations */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('ev-car')}
        buildOrder={buildOrderMap.get('ev-car') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-3.3, 0, 3.0]}
        ringColor="#38bdf8"
      >
        <MovingVehicle axis="x" fixedCoord={2.05} offset={7} speed={2.8} range={20} color="#38bdf8" isEv />
        <MovingVehicle axis="z" fixedCoord={5.1} offset={2} speed={2.6} range={13} color="#0ea5e9" isEv />
        <MovingVehicle axis="z" fixedCoord={-5.75} offset={9} speed={-2.5} range={13} color="#7dd3fc" isEv />
        {[
          [-3.2, 0, 3.3],
          [3.1, 0, -4.6],
        ].map((pos, idx) => (
          <group key={`ev-st-${idx}`} position={pos as [number, number, number]}>
            <mesh position={[0, 0.06, 0]} receiveShadow>
              <boxGeometry args={[2.1, 0.12, 1.4]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            {/* Solar-Topped EV Canopy */}
            <mesh position={[0, 1.32, 0]} castShadow>
              <boxGeometry args={[2.2, 0.12, 1.5]} />
              <meshStandardMaterial map={solarTex} roughness={0.25} metalness={0.4} />
            </mesh>
            {/* Steel Support Pillars */}
            {[-0.82, 0.82].map((px, pi) => (
              <mesh key={pi} position={[px, 0.68, -0.52]} castShadow>
                <cylinderGeometry args={[0.07, 0.09, 1.28, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.5} />
              </mesh>
            ))}
            {/* Dual Glowing Fast-Charger Stalls */}
            {[-0.45, 0.45].map((cx, ci) => (
              <group key={ci} position={[cx, 0.55, -0.4]}>
                <mesh castShadow>
                  <boxGeometry args={[0.28, 0.9, 0.22]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.15, 0.12]}>
                  <boxGeometry args={[0.18, 0.35, 0.02]} />
                  <meshStandardMaterial color="#38bdf8" emissive="#22d3ee" emissiveIntensity={1.2} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </AnimatedTechWrapper>

      {/* TR-02: Autonomous Cars with Spinning LiDAR */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('autonomous-car')}
        buildOrder={buildOrderMap.get('autonomous-car') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[4.6, 0, 1.5]}
        ringColor="#22d3ee"
      >
        <MovingVehicle axis="x" fixedCoord={0.95} offset={3} speed={-3.1} range={20} color="#ffffff" hasLidar isEv />
        <MovingVehicle axis="z" fixedCoord={4.05} offset={6} speed={-2.8} range={13} color="#f0f9ff" hasLidar isEv />
      </AnimatedTechWrapper>

      {/* TR-03: Elevated Electric Skytrain */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('electric-rail')}
        buildOrder={buildOrderMap.get('electric-rail') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[0, 0, 1.5]}
        ringRadius={3.4}
        ringColor="#06b6d4"
      >
        <AnimatedSkytrain />
      </AnimatedTechWrapper>

      {/* TR-04: Smart Public Transit (Detailed Electric Buses & Glass Shelters) */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('smart-transit')}
        buildOrder={buildOrderMap.get('smart-transit') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-1.5, 0, 3.1]}
        ringColor="#22d3ee"
      >
        <MovingVehicle axis="x" fixedCoord={2.05} offset={16} speed={2.3} range={20} color="#06b6d4" isBus isEv />
        <MovingVehicle axis="z" fixedCoord={-4.65} offset={12} speed={2.1} range={13} color="#0891b2" isBus isEv />
        {[
          [-1.5, 0, 3.0],
          [1.8, 0, 0.05],
        ].map((p, idx) => (
          <group key={`bus-stop-${idx}`} position={p as [number, number, number]}>
            <mesh position={[0, 0.96, 0]} castShadow>
              <boxGeometry args={[1.8, 0.1, 0.8]} />
              <meshStandardMaterial color="#0284c7" metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.48, -0.3]}>
              <boxGeometry args={[1.65, 0.88, 0.05]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.42} roughness={0.1} />
            </mesh>
            {/* Waiting Bench */}
            <mesh position={[-0.25, 0.25, -0.1]}>
              <boxGeometry args={[0.9, 0.12, 0.26]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            {/* Illuminated Digital Arrival Board */}
            <mesh position={[0.72, 0.54, 0.14]}>
              <boxGeometry args={[0.28, 0.72, 0.08]} />
              <meshStandardMaterial color="#0f172a" emissive="#22d3ee" emissiveIntensity={1.0} />
            </mesh>
          </group>
        ))}
      </AnimatedTechWrapper>

      {/* TR-05: Delivery Drones Fleet */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('delivery-drone')}
        buildOrder={buildOrderMap.get('delivery-drone') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[0, 0, 0]}
        ringColor="#67e8f9"
      >
        <DeliveryDronesFleet />
      </AnimatedTechWrapper>

      {/* TR-06: Legacy Combustion Cars with Exhaust Smoke & Detailed Petrol Station */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('combustion-car')}
        buildOrder={buildOrderMap.get('combustion-car') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-16.8, 0, 3.2]}
        ringColor="#ef4444"
      >
        <MovingVehicle axis="x" fixedCoord={2.05} offset={4} speed={2.5} range={20} color="#7f1d1d" hasExhaust />
        <MovingVehicle axis="x" fixedCoord={0.95} offset={15} speed={-2.3} range={20} color="#991b1b" hasExhaust />
        <MovingVehicle axis="z" fixedCoord={-14.8} offset={6} speed={2.1} range={13} color="#475569" hasExhaust />
        {/* Vintage Petrol Gas Station with Pumps & Price Pylon */}
        <group position={[-16.8, 0, 3.2]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[2.9, 0.12, 2.0]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <boxGeometry args={[2.8, 0.26, 1.9]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.58, 0]}>
            <boxGeometry args={[2.86, 0.08, 1.96]} />
            <meshStandardMaterial color="#fde047" />
          </mesh>
          {[-1.05, 1.05].map((px, i) => (
            <mesh key={i} position={[px, 0.72, -0.55]}>
              <cylinderGeometry args={[0.1, 0.12, 1.4, 8]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
          ))}
          {/* Fuel Dispenser Pumps */}
          {[-0.45, 0.45].map((fx, i) => (
            <mesh key={i} position={[fx, 0.5, 0]} castShadow>
              <boxGeometry args={[0.42, 0.88, 0.32]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
          ))}
          {/* Price Pylon Sign */}
          <mesh position={[1.85, 1.1, 0.4]} castShadow>
            <boxGeometry args={[0.45, 2.1, 0.18]} />
            <meshStandardMaterial color="#1e293b" emissive="#ef4444" emissiveIntensity={0.4} />
          </mesh>
        </group>
      </AnimatedTechWrapper>
    </group>
  );
};
