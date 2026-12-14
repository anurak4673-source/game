import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatedTechWrapper } from './AnimatedTechWrapper';
import { cityTextures } from './proceduralTextures';

interface AgriHealthDigitalEnvTech3DProps {
  selectedTechIds: Set<string>;
  buildOrderMap: Map<string, number>;
  buildTrigger: number;
  envScore: number;
}

/** เสาส่งสัญญาณ 5G / Telemedicine รายละเอียดสูง พร้อมแผงสายอากาศ 3 ทิศทางและตู้ควบคุมฐาน */
const DetailedSignalTower: React.FC<{
  position: [number, number, number];
  height: number;
  color: string;
  withDish?: boolean;
}> = ({ position, height, color, withDish = false }) => {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1.current) {
      const c = (t * 0.9) % 1;
      const s = 0.5 + c * 2.0;
      ring1.current.scale.set(s, s, s);
      (ring1.current.material as THREE.MeshBasicMaterial).opacity = (1 - c) * 0.72;
    }
    if (ring2.current) {
      const c = (t * 0.9 + 0.5) % 1;
      const s = 0.5 + c * 2.0;
      ring2.current.scale.set(s, s, s);
      (ring2.current.material as THREE.MeshBasicMaterial).opacity = (1 - c) * 0.72;
    }
  });

  return (
    <group position={position}>
      {/* Equipment Shelter Cabinet at Base */}
      <mesh position={[0.42, 0.32, 0]} castShadow>
        <boxGeometry args={[0.55, 0.64, 0.45]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      {/* Tapered Steel Monopole */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.24, height, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.28} />
      </mesh>
      {/* 3-Sector MIMO Antenna Panels */}
      {[0, 1, 2].map((i) => {
        const a = (i * Math.PI * 2) / 3;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.22, height - 0.35, Math.sin(a) * 0.22]}
            rotation={[0, -a, 0]}
          >
            <boxGeometry args={[0.08, 0.65, 0.22]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
        );
      })}
      {/* Optional Satellite Dish for Telemedicine */}
      {withDish && (
        <mesh position={[0, height - 1.1, 0.3]} rotation={[0.5, 0, 0]}>
          <sphereGeometry args={[0.48, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
          <meshStandardMaterial color="#f8fafc" side={THREE.DoubleSide} />
        </mesh>
      )}
      <mesh position={[0, height + 0.14, 0]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.3} />
      </mesh>
      <mesh ref={ring1} position={[0, height + 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.56, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2} position={[0, height + 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.56, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const AgriHealthDigitalEnvTech3D: React.FC<AgriHealthDigitalEnvTech3DProps> = ({
  selectedTechIds,
  buildOrderMap,
  buildTrigger,
  envScore,
}) => {
  const agriDroneRef = useRef<THREE.Group>(null);
  const aiOrbRef = useRef<THREE.Group>(null);
  const hologramRef = useRef<THREE.Group>(null);
  const sprinkler1 = useRef<THREE.Group>(null);
  const sprinkler2 = useRef<THREE.Group>(null);
  const scraper1 = useRef<THREE.Mesh>(null);
  const scraper2 = useRef<THREE.Mesh>(null);
  const heliRotorRef = useRef<THREE.Mesh>(null);

  const officeWindowTex = useMemo(() => cityTextures.getWindowFacadeTexture('office'), []);
  const darkServerTex = useMemo(() => cityTextures.getWindowFacadeTexture('dark'), []);
  const helipadTex = useMemo(() => cityTextures.getHelipadTexture(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (agriDroneRef.current) {
      agriDroneRef.current.position.set(
        9.0 + Math.cos(t * 1.1) * 2.4,
        2.0 + Math.sin(t * 3) * 0.12,
        6.0 + Math.sin(t * 2.2) * 1.7,
      );
      agriDroneRef.current.rotation.y = t * 1.5;
    }
    if (aiOrbRef.current) {
      aiOrbRef.current.rotation.y = t * 1.25;
      aiOrbRef.current.position.y = 4.9 + Math.sin(t * 2.1) * 0.22;
    }
    if (hologramRef.current) {
      hologramRef.current.rotation.y = -t * 1.6;
    }
    if (sprinkler1.current) sprinkler1.current.rotation.y = t * 3.4;
    if (sprinkler2.current) sprinkler2.current.rotation.y = -t * 3.4;
    if (scraper1.current) scraper1.current.rotation.y = t * 0.5;
    if (scraper2.current) scraper2.current.rotation.y = -t * 0.5;
    if (heliRotorRef.current) heliRotorRef.current.rotation.y = t * 14;
  });

  const aqiColor = envScore >= 68 ? '#10b981' : envScore >= 50 ? '#facc15' : '#f97316';

  return (
    <group>
      {/* ==================== AGRICULTURE (6) ==================== */}
      {/* AG-01: Smart Farming Weather & Telemetry Tower */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('smart-farming')}
        buildOrder={buildOrderMap.get('smart-farming') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[6.8, 0, 4.1]}
        ringColor="#22c55e"
      >
        <group position={[6.8, 0, 4.1]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.7, 0.44, 0.7]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.2, 2.5, 10]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.3} />
          </mesh>
          <mesh position={[0, 2.7, 0]}>
            <boxGeometry args={[0.92, 0.55, 0.14]} />
            <meshStandardMaterial color="#0f172a" emissive="#22c55e" emissiveIntensity={0.85} />
          </mesh>
          {/* Weather Anemometer Crossbar */}
          <mesh position={[0, 3.15, 0]}>
            <boxGeometry args={[0.75, 0.05, 0.05]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* AG-02: Detailed Agricultural Spraying Hexacopter Drone */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('agri-drone')}
        buildOrder={buildOrderMap.get('agri-drone') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[9.2, 0, 6.2]}
        ringColor="#4ade80"
      >
        <group ref={agriDroneRef} position={[9.2, 2.0, 6.0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.32, 0.26, 0.16, 8]} />
            <meshStandardMaterial color="#16a34a" roughness={0.3} />
          </mesh>
          {/* Spray Tank Underneath */}
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[0.34, 0.18, 0.28]} />
            <meshStandardMaterial color="#e0f2fe" />
          </mesh>
          {/* Spray Boom Bar */}
          <mesh position={[0, -0.22, 0]}>
            <boxGeometry args={[1.15, 0.04, 0.04]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          {/* 4 Rotors */}
          {[
            [-0.45, 0.1, -0.45],
            [0.45, 0.1, -0.45],
            [-0.45, 0.1, 0.45],
            [0.45, 0.1, 0.45],
          ].map((p, idx) => (
            <mesh key={idx} position={p as [number, number, number]}>
              <cylinderGeometry args={[0.2, 0.2, 0.02, 12]} />
              <meshBasicMaterial color="#dcfce7" transparent opacity={0.65} />
            </mesh>
          ))}
          {/* Translucent Mist Fan */}
          <mesh position={[0, -0.55, 0]}>
            <coneGeometry args={[0.68, 0.72, 14, 1, true]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* AG-03: Detailed Auto Irrigation Rotating Sprinklers */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('auto-irrigation')}
        buildOrder={buildOrderMap.get('auto-irrigation') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[8.6, 0, 6.0]}
        ringColor="#38bdf8"
      >
        {[
          { pos: [7.8, 0.35, 5.3] as [number, number, number], ref: sprinkler1 },
          { pos: [9.8, 0.35, 6.8] as [number, number, number], ref: sprinkler2 },
        ].map((sp, i) => (
          <group key={`spr-${i}`} position={sp.pos}>
            <mesh>
              <cylinderGeometry args={[0.06, 0.08, 0.58, 8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.5} />
            </mesh>
            <group ref={sp.ref} position={[0, 0.3, 0]}>
              <mesh>
                <boxGeometry args={[0.42, 0.05, 0.05]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.7} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.35, 0.98, 24]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.42} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
        ))}
      </AnimatedTechWrapper>

      {/* AG-04: Soil Moisture Telemetry Probes */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('moisture-sensor')}
        buildOrder={buildOrderMap.get('moisture-sensor') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[8.8, 0, 5.9]}
        ringColor="#34d399"
      >
        {[
          [7.4, 0.45, 4.1],
          [9.0, 0.45, 5.3],
          [10.5, 0.45, 6.5],
          [7.6, 0.45, 7.7],
        ].map((pos, idx) => (
          <group key={`ms-${idx}`} position={pos as [number, number, number]}>
            <mesh>
              <cylinderGeometry args={[0.05, 0.05, 0.68, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <boxGeometry args={[0.24, 0.06, 0.18]} />
              <meshStandardMaterial color="#1d4ed8" />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}
      </AnimatedTechWrapper>

      {/* AG-05: Geodesic-Ribbed Smart Greenhouse Dome with Hydroponic Grow Lights */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('smart-greenhouse')}
        buildOrder={buildOrderMap.get('smart-greenhouse') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[12.5, 0, 7.2]}
        ringColor="#10b981"
      >
        <group position={[12.4, 0.06, 7.1]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[1.68, 1.76, 0.28, 22]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          {/* Glass Dome */}
          <mesh position={[0, 0.24, 0]} castShadow>
            <sphereGeometry args={[1.58, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#a7f3d0" transparent opacity={0.42} roughness={0.08} metalness={0.15} />
          </mesh>
          {/* Structural Aluminum Arches */}
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rot, i) => (
            <mesh key={i} position={[0, 0.24, 0]} rotation={[0, rot, 0]}>
              <torusGeometry args={[1.59, 0.04, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.5} />
            </mesh>
          ))}
          {/* Tiered Hydroponic Vertical Racks + Magenta/Emerald Grow Lights */}
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[1.08, 1.08, 0.28, 14]} />
            <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.72, 0.72, 0.24, 14]} />
            <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <torusGeometry args={[0.68, 0.04, 8, 20]} />
            <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={1.2} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* EV-06: Biodegradable Eco-Packaging Innovation Center */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('biodegradable-packaging')}
        buildOrder={buildOrderMap.get('biodegradable-packaging') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[16.8, 0, 6.2]}
        ringColor="#10b981"
      >
        <group position={[16.8, 0, 6.2]}>
          <mesh position={[0, 1.0, 0]} castShadow>
            <boxGeometry args={[2.9, 2.0, 2.3]} />
            <meshStandardMaterial color="#ecfdf5" roughness={0.38} />
          </mesh>
          {/* Timber-Style Eco Louvers */}
          {[-0.9, -0.3, 0.3, 0.9].map((lx, i) => (
            <mesh key={i} position={[lx, 1.0, 1.18]}>
              <boxGeometry args={[0.14, 1.75, 0.08]} />
              <meshStandardMaterial color="#92400e" roughness={0.8} />
            </mesh>
          ))}
          {/* Green Living Roof */}
          <mesh position={[0, 2.1, 0]}>
            <boxGeometry args={[3.05, 0.24, 2.45]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0, 2.95, 0]} rotation={[0, 0, 0.3]}>
            <octahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={1.0} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* ==================== HEALTHCARE (5) ==================== */}
      {/* HE-01: Hospital AI Diagnostic Glass Tower */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('ai-diagnosis')}
        buildOrder={buildOrderMap.get('ai-diagnosis') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-12.7, 0, 5.5]}
        ringColor="#f43f5e"
      >
        <group position={[-12.7, 0, 5.5]}>
          <mesh position={[0, 1.75, 0]} castShadow>
            <boxGeometry args={[1.8, 3.5, 2.3]} />
            <meshStandardMaterial map={officeWindowTex} color="#e0f2fe" roughness={0.18} metalness={0.25} />
          </mesh>
          <group ref={hologramRef} position={[0, 4.15, 0]}>
            <mesh>
              <torusGeometry args={[0.58, 0.07, 10, 24]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.3} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.42, 0.05, 8, 20]} />
              <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={1.2} />
            </mesh>
          </group>
        </group>
      </AnimatedTechWrapper>

      {/* HE-02: Surgical Robot Dome + Helipad with Rescue Helicopter */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('surgical-robot')}
        buildOrder={buildOrderMap.get('surgical-robot') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-10.1, 0, 5.5]}
        ringColor="#e11d48"
      >
        <group position={[-10.1, 3.72, 5.5]}>
          {/* Helipad Deck with Crisp Canvas H-Texture */}
          <mesh castShadow>
            <cylinderGeometry args={[1.22, 1.25, 0.14, 24]} />
            <meshStandardMaterial map={helipadTex} roughness={0.5} />
          </mesh>
          {/* Medical Rescue Helicopter on Helipad */}
          <group position={[0, 0.34, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.48, 0.36, 0.92]} />
              <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.02, 0.15]}>
              <boxGeometry args={[0.5, 0.12, 0.45]} />
              <meshStandardMaterial color="#f43f5e" />
            </mesh>
            <mesh position={[0, 0.04, -0.75]}>
              <boxGeometry args={[0.12, 0.14, 0.72]} />
              <meshStandardMaterial color="#f43f5e" />
            </mesh>
            <mesh ref={heliRotorRef} position={[0, 0.26, 0]}>
              <boxGeometry args={[1.45, 0.03, 0.1]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
          {/* Glass Surgical Theater Dome */}
          <mesh position={[1.65, 0.1, 0]}>
            <sphereGeometry args={[0.72, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#fda4af" transparent opacity={0.72} roughness={0.2} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* HE-03: Telemedicine Satellite Comms Tower */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('telemedicine')}
        buildOrder={buildOrderMap.get('telemedicine') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-7.6, 0, 4.3]}
        ringColor="#fb7185"
      >
        <DetailedSignalTower position={[-7.6, 0, 4.3]} height={4.5} color="#fb7185" withDish />
      </AnimatedTechWrapper>

      {/* HE-04: Health Wearables Wellness Track & Kiosk in Park */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('health-wearable')}
        buildOrder={buildOrderMap.get('health-wearable') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[0.6, 0, 6.2]}
        ringColor="#fda4af"
      >
        <group position={[0.6, 0.09, 6.2]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.08, 1.44, 32]} />
            <meshStandardMaterial color="#fb7185" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.62, 1.44, 0.48]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <boxGeometry args={[0.92, 0.1, 0.75]} />
            <meshStandardMaterial color="#f43f5e" />
          </mesh>
          <mesh position={[0, 0.9, 0.26]}>
            <boxGeometry args={[0.42, 0.58, 0.04]} />
            <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.0} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* HE-05: Electronic Health Records Server Annex */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('ehr-system')}
        buildOrder={buildOrderMap.get('ehr-system') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-7.6, 0, 7.6]}
        ringColor="#f472b6"
      >
        <group position={[-7.6, 0, 7.6]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[1.65, 1.9, 1.45]} />
            <meshStandardMaterial map={darkServerTex} roughness={0.3} metalness={0.4} />
          </mesh>
          {[0.4, 0.95, 1.5].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0.74]}>
              <boxGeometry args={[1.25, 0.14, 0.04]} />
              <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={1.1} />
            </mesh>
          ))}
        </group>
      </AnimatedTechWrapper>

      {/* ==================== DIGITAL & COMMUNICATIONS (6) ==================== */}
      {/* DG-01: 5G Network Spires */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('network-5g')}
        buildOrder={buildOrderMap.get('network-5g') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[2.4, 0, -4.1]}
        ringColor="#a855f7"
      >
        <DetailedSignalTower position={[2.4, 0, -4.1]} height={5.4} color="#a855f7" />
        <DetailedSignalTower position={[-6.8, 0, -10.8]} height={4.8} color="#c084fc" />
        <DetailedSignalTower position={[5.8, 0, 3.6]} height={4.8} color="#a855f7" />
      </AnimatedTechWrapper>

      {/* DG-02: Detailed Gooseneck IoT Smart Streetlamps */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('iot-network')}
        buildOrder={buildOrderMap.get('iot-network') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-3.7, 0, 0.1]}
        ringColor="#c084fc"
      >
        {[
          [-3.8, 0, 0.1],
          [3.2, 0, 0.1],
          [-3.8, 0, 3.0],
          [3.2, 0, 3.0],
          [-6.6, 0, -1.6],
          [6.0, 0, -4.5],
          [-13.5, 0, 0.1],
          [13.0, 0, 0.1],
        ].map((pos, idx) => (
          <group key={`iot-${idx}`} position={pos as [number, number, number]}>
            <mesh position={[0, 1.15, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.08, 2.3, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
            </mesh>
            {/* Gooseneck Arm + Luminaire */}
            <mesh position={[0.22, 2.28, 0]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.48, 0.06, 0.06]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[0.42, 2.22, 0]}>
              <sphereGeometry args={[0.15, 10, 10]} />
              <meshStandardMaterial color="#38bdf8" emissive="#22d3ee" emissiveIntensity={1.5} />
            </mesh>
          </group>
        ))}
      </AnimatedTechWrapper>

      {/* DG-03: Detailed Cloud Data Center with Rooftop Chillers */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('cloud-computing')}
        buildOrder={buildOrderMap.get('cloud-computing') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[2.1, 0, -1.2]}
        ringColor="#818cf8"
      >
        <group position={[2.1, 0, -1.1]}>
          <mesh position={[0, 1.5, 0]} castShadow>
            <boxGeometry args={[2.1, 3.0, 1.9]} />
            <meshStandardMaterial map={darkServerTex} roughness={0.25} metalness={0.45} />
          </mesh>
          {/* Rooftop Industrial Cooling Units */}
          {[-0.52, 0.52].map((cx, i) => (
            <mesh key={i} position={[cx, 3.16, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.38, 0.3, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.5} />
            </mesh>
          ))}
          {[0.6, 1.2, 1.8, 2.4].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0.97]}>
              <boxGeometry args={[1.65, 0.14, 0.04]} />
              <meshStandardMaterial color="#818cf8" emissive="#6366f1" emissiveIntensity={1.3} />
            </mesh>
          ))}
        </group>
      </AnimatedTechWrapper>

      {/* DG-04: Sculptural Civic AI Spire */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('general-ai')}
        buildOrder={buildOrderMap.get('general-ai') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-1.8, 0, -3.0]}
        ringColor="#8b5cf6"
      >
        <group position={[-1.8, 0, -3.0]}>
          <mesh position={[0, 3.8, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.68, 2.4, 12]} />
            <meshStandardMaterial color="#ede9fe" metalness={0.35} roughness={0.22} />
          </mesh>
          {/* Observation Halo Deck */}
          <mesh position={[0, 4.3, 0]}>
            <cylinderGeometry args={[0.78, 0.58, 0.22, 16]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} />
          </mesh>
          <group ref={aiOrbRef} position={[0, 4.9, 0]}>
            <mesh>
              <icosahedronGeometry args={[0.48, 0]} />
              <meshStandardMaterial color="#c084fc" emissive="#8b5cf6" emissiveIntensity={1.4} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[0.92, 0.055, 8, 28]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.25} />
            </mesh>
            <mesh rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
              <torusGeometry args={[0.72, 0.04, 8, 24]} />
              <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.1} />
            </mesh>
          </group>
        </group>
      </AnimatedTechWrapper>

      {/* DG-05: Geodesic Smart School Online Learning & Cultural Dome */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('online-learning')}
        buildOrder={buildOrderMap.get('online-learning') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[1.1, 0, -6.9]}
        ringColor="#ec4899"
      >
        <group position={[1.1, 0.06, -6.9]}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[1.32, 1.38, 0.2, 20]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <sphereGeometry args={[1.25, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f472b6" transparent opacity={0.5} roughness={0.12} />
          </mesh>
          {[0, Math.PI / 2].map((r, i) => (
            <mesh key={i} position={[0, 0.16, 0]} rotation={[0, r, 0]}>
              <torusGeometry args={[1.26, 0.04, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#fdf2f8" metalness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 1.55, 0]}>
            <torusGeometry args={[0.46, 0.06, 8, 20]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={1.2} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* DG-06: Sleek Stepped Online Finance & E-Ticketing Skyscraper */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('online-finance-booking')}
        buildOrder={buildOrderMap.get('online-finance-booking') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-0.2, 0, -4.4]}
        ringColor="#38bdf8"
      >
        <group position={[-0.2, 0, -4.4]}>
          <mesh position={[0, 2.35, 0]} castShadow>
            <boxGeometry args={[1.75, 4.7, 1.6]} />
            <meshStandardMaterial map={officeWindowTex} color="#bae6fd" metalness={0.45} roughness={0.18} />
          </mesh>
          {/* Glowing Financial Ticker Wrap Banner */}
          <mesh position={[0, 3.85, 0]}>
            <boxGeometry args={[1.82, 0.34, 1.68]} />
            <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={1.1} />
          </mesh>
          {/* Crown Spire */}
          <mesh position={[0, 4.95, 0]} castShadow>
            <boxGeometry args={[1.2, 0.48, 1.1]} />
            <meshStandardMaterial color="#0f172a" metalness={0.5} />
          </mesh>
          <mesh position={[0, 5.65, 0]}>
            <cylinderGeometry args={[0.03, 0.08, 1.0, 8]} />
            <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.2} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* ==================== ENVIRONMENT (5+1) ==================== */}
      {/* EV-01: Detailed Smart Recycling Hub */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('smart-recycling')}
        buildOrder={buildOrderMap.get('smart-recycling') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-2.2, 0, 7.6]}
        ringColor="#14b8a6"
      >
        <group position={[-2.2, 0.08, 7.6]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[2.2, 1.2, 1.15]} />
            <meshStandardMaterial color="#0f766e" roughness={0.38} />
          </mesh>
          <mesh position={[0, 1.32, 0.15]} castShadow>
            <boxGeometry args={[2.4, 0.14, 1.55]} />
            <meshStandardMaterial color="#14b8a6" />
          </mesh>
          {['#38bdf8', '#facc15', '#22c55e', '#f472b6'].map((c, idx) => (
            <mesh key={idx} position={[-0.75 + idx * 0.5, 0.48, 0.68]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.78, 12]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.4} />
            </mesh>
          ))}
        </group>
      </AnimatedTechWrapper>

      {/* EV-02: Detailed Wastewater Clarifier Basins with Rotating Scraper Bridges */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('wastewater-treatment')}
        buildOrder={buildOrderMap.get('wastewater-treatment') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-1.0, 0, 9.1]}
        ringColor="#0d9488"
      >
        <group position={[-1.0, 0.05, 9.1]}>
          {[
            { ox: -0.98, ref: scraper1 },
            { ox: 0.98, ref: scraper2 },
          ].map((b, i) => (
            <group key={`ww-${i}`} position={[b.ox, 0, 0]}>
              <mesh position={[0, 0.28, 0]} castShadow>
                <cylinderGeometry args={[0.84, 0.9, 0.54, 22]} />
                <meshStandardMaterial color="#cbd5e1" />
              </mesh>
              <mesh position={[0, 0.53, 0]}>
                <cylinderGeometry args={[0.72, 0.72, 0.08, 22]} />
                <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.7} roughness={0.12} />
              </mesh>
              {/* Rotating Steel Clarifier Bridge */}
              <mesh ref={b.ref} position={[0, 0.62, 0]}>
                <boxGeometry args={[1.52, 0.08, 0.14]} />
                <meshStandardMaterial color="#334155" metalness={0.5} />
              </mesh>
            </group>
          ))}
        </group>
      </AnimatedTechWrapper>

      {/* EV-03: Architectural Air Quality Purifier & Monitor Towers */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('air-quality-monitor')}
        buildOrder={buildOrderMap.get('air-quality-monitor') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[1.9, 0, 4.2]}
        ringColor="#2dd4bf"
      >
        {[
          [1.9, 0, 4.2],
          [-3.2, 0, -6.5],
        ].map((pos, idx) => (
          <group key={`aqi-${idx}`} position={pos as [number, number, number]}>
            <mesh position={[0, 1.4, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.32, 2.8, 14]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.15} />
            </mesh>
            <mesh position={[0, 2.35, 0]}>
              <torusGeometry args={[0.35, 0.075, 10, 22]} />
              <meshStandardMaterial color={aqiColor} emissive={aqiColor} emissiveIntensity={1.3} />
            </mesh>
            <mesh position={[0, 2.85, 0]}>
              <sphereGeometry args={[0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
          </group>
        ))}
      </AnimatedTechWrapper>

      {/* EV-04: Carbon Capture Scrubbing Columns + Pipe Bridge */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('carbon-capture')}
        buildOrder={buildOrderMap.get('carbon-capture') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[7.4, 0, -10.5]}
        ringColor="#06b6d4"
      >
        <group position={[7.4, 0, -10.4]}>
          {[-0.68, 0.68].map((ox, i) => (
            <group key={`ccs-${i}`} position={[ox, 0, 0]}>
              <mesh position={[0, 1.85, 0]} castShadow>
                <cylinderGeometry args={[0.46, 0.54, 3.7, 16]} />
                <meshStandardMaterial color="#f0fdfa" roughness={0.32} metalness={0.25} />
              </mesh>
              <mesh position={[0, 3.25, 0]}>
                <cylinderGeometry args={[0.5, 0.5, 0.28, 16]} />
                <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.85} />
              </mesh>
            </group>
          ))}
          {/* Overhead Interconnect Pipe Bridge */}
          <mesh position={[0, 2.85, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 1.4, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* EV-05: Automated Pneumatic Waste Kiosks */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('auto-waste-mgmt')}
        buildOrder={buildOrderMap.get('auto-waste-mgmt') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[-7.0, 0, -4.6]}
        ringColor="#059669"
      >
        {[
          [-6.9, 0.06, -4.6],
          [-6.9, 0.06, -8.2],
          [-3.0, 0.06, 4.3],
        ].map((pos, idx) => (
          <group key={`waste-${idx}`} position={pos as [number, number, number]}>
            <mesh position={[0, 0.48, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.34, 0.96, 14]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.35} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <sphereGeometry args={[0.3, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.95} />
            </mesh>
          </group>
        ))}
      </AnimatedTechWrapper>
    </group>
  );
};
