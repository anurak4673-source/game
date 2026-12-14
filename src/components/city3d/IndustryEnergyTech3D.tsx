import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatedTechWrapper } from './AnimatedTechWrapper';
import { cityTextures } from './proceduralTextures';

interface IndustryEnergyTech3DProps {
  selectedTechIds: Set<string>;
  buildOrderMap: Map<string, number>;
  buildTrigger: number;
}

/** แขนกลอุตสาหกรรมรายละเอียดสูง: ฐานโบลต์ ข้อต่อเซอร์โว ก้านไฮดรอลิก และหัวเชื่อมประกายไฟ */
const RoboticArm: React.FC<{ position: [number, number, number]; phase: number }> = ({
  position,
  phase,
}) => {
  const armRef = useRef<THREE.Group>(null);
  const forearmRef = useRef<THREE.Group>(null);
  const sparkRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    if (armRef.current) {
      armRef.current.rotation.y = Math.sin(t * 1.4) * 0.9;
    }
    if (forearmRef.current) {
      forearmRef.current.rotation.z = -0.35 + Math.sin(t * 2.2) * 0.35;
    }
    if (sparkRef.current) {
      const pulse = 0.7 + Math.abs(Math.sin(t * 14)) * 0.85;
      sparkRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={position}>
      {/* Heavy Bolted Pedestal Base */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.52, 0.24, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.38, 0.2, 12]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.35} />
      </mesh>
      <group ref={armRef} position={[0, 0.4, 0]}>
        {/* Lower Shoulder Servo Drum */}
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.34, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        {/* Main Articulated Boom */}
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.24, 1.15, 0.22]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.3} metalness={0.25} />
        </mesh>
        {/* Hydraulic Piston */}
        <mesh position={[0.18, 0.55, 0]} rotation={[0, 0, 0.15]}>
          <cylinderGeometry args={[0.04, 0.04, 0.85, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.15} />
        </mesh>
        <group ref={forearmRef} position={[0, 1.16, 0]}>
          {/* Elbow Servo Drum */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.28, 12]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          <mesh position={[0.48, 0.18, 0]} rotation={[0, 0, -0.45]} castShadow>
            <boxGeometry args={[1.0, 0.17, 0.17]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.3} metalness={0.25} />
          </mesh>
          {/* Precision Welding Torch & Spark */}
          <mesh position={[0.92, 0.36, 0]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.05, 0.08, 0.22, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.7} />
          </mesh>
          <mesh ref={sparkRef} position={[1.02, 0.4, 0]}>
            <octahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial color="#38bdf8" emissive="#22d3ee" emissiveIntensity={1.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const ConveyorAutomation: React.FC = () => {
  const boxesRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!boxesRef.current) return;
    const t = clock.getElapsedTime();
    boxesRef.current.children.forEach((child, idx) => {
      const p = ((t * 0.72 + idx * 0.33) % 1) * 3.1 - 1.55;
      child.position.x = p;
    });
  });

  return (
    <group position={[11.6, 0, -5.2]}>
      {/* Conveyor Steel Frame & Safety Side Rails */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <boxGeometry args={[3.5, 0.22, 0.86]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.48, 0.44]}>
        <boxGeometry args={[3.5, 0.08, 0.05]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
      <mesh position={[0, 0.48, -0.44]}>
        <boxGeometry args={[3.5, 0.08, 0.05]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
      {[-1.5, 0, 1.5].map((lx, i) => (
        <mesh key={i} position={[lx, 0.18, 0]}>
          <boxGeometry args={[0.18, 0.36, 0.78]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
      ))}
      {/* Optical Quality Scanner Arch */}
      <group position={[0, 0.9, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.35, 0.2, 1.15]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0, -0.1, 0.52]}>
          <boxGeometry args={[0.18, 0.85, 0.1]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, -0.1, -0.52]}>
          <boxGeometry args={[0.18, 0.85, 0.1]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <planeGeometry args={[0.06, 0.72]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Moving Shipping Crates */}
      <group ref={boxesRef} position={[0, 0.66, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} castShadow>
            <boxGeometry args={[0.46, 0.38, 0.46]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#f59e0b' : '#38bdf8'} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** กังหันลมรายละเอียดสูง: เสากระบอกเรียว ประตูบำรุงรักษา หัวเครื่อง Nacelle ไฟเตือนการบิน และใบพัด 3 แฉก */
const WindTurbine: React.FC<{ position: [number, number, number]; speed: number }> = ({
  position,
  speed,
}) => {
  const bladesRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z -= delta * speed;
    }
    if (beaconRef.current) {
      const mat = beaconRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.6 + Math.sin(clock.getElapsedTime() * 4) * 0.6;
    }
  });

  return (
    <group position={position}>
      {/* Concrete Octagonal Foundation Pad */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[0.52, 0.62, 0.24, 8]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>
      {/* Tapered Tubular Steel Tower */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.25, 4.8, 14]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.32} metalness={0.2} />
      </mesh>
      {/* Maintenance Door at Tower Base */}
      <mesh position={[0, 0.45, 0.24]}>
        <boxGeometry args={[0.16, 0.38, 0.04]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {/* Aerodynamic Nacelle Housing */}
      <mesh position={[0, 4.9, 0.1]} castShadow>
        <boxGeometry args={[0.36, 0.36, 0.85]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
      </mesh>
      {/* Red Aviation Warning Beacon */}
      <mesh ref={beaconRef} position={[0, 5.14, -0.18]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.2} />
      </mesh>
      {/* Rotor Hub & 3 Sculpted Tapered Airfoil Blades */}
      <group ref={bladesRef} position={[0, 4.9, 0.56]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <mesh position={[0, 1.05, 0]} castShadow>
              <boxGeometry args={[0.14, 2.05, 0.045]} />
              <meshStandardMaterial color="#ffffff" roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.98, 0]}>
              <boxGeometry args={[0.1, 0.22, 0.048]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
          </group>
        ))}
        {/* Conical Spinner Nose */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18, 0.36, 12]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};

const RotatingRingCore: React.FC<{ position: [number, number, number]; color: string }> = ({
  position,
  color,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 1.8;
      ref.current.rotation.x = Math.sin(clock.getElapsedTime()) * 0.35;
    }
  });
  return (
    <group ref={ref} position={position}>
      <mesh>
        <octahedronGeometry args={[0.54, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} wireframe />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshStandardMaterial color="#fef08a" emissive={color} emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
};

/** แผงโซลาร์เซลล์พร้อมลวดลายซิลิคอนเซลล์ ขาตั้งอลูมิเนียม และกล่องอินเวอร์เตอร์ */
const SolarPanelCluster: React.FC<{
  position: [number, number, number];
  scale?: number;
  solarTex: THREE.CanvasTexture;
}> = ({ position, scale = 1, solarTex }) => (
  <group position={position} scale={scale}>
    {/* Aluminum Support Struts */}
    <mesh position={[-0.45, -0.18, -0.15]}>
      <cylinderGeometry args={[0.035, 0.035, 0.36, 6]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.6} />
    </mesh>
    <mesh position={[0.45, -0.18, -0.15]}>
      <cylinderGeometry args={[0.035, 0.035, 0.36, 6]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.6} />
    </mesh>
    {/* Silicon Cell Textured Solar Panel */}
    <mesh rotation={[-0.35, 0, 0]} castShadow>
      <boxGeometry args={[1.4, 0.06, 0.92]} />
      <meshStandardMaterial map={solarTex} metalness={0.55} roughness={0.18} />
    </mesh>
  </group>
);

const SmartGridEnergyPulse: React.FC = () => {
  const orbRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!orbRef.current) return;
    const p = (clock.getElapsedTime() * 0.75) % 1;
    orbRef.current.position.set(6.7 - p * 6.8, 2.65, -0.3 - p * 1.8);
  });
  return (
    <mesh ref={orbRef}>
      <sphereGeometry args={[0.16, 10, 10]} />
      <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={2.0} />
    </mesh>
  );
};

export const IndustryEnergyTech3D: React.FC<IndustryEnergyTech3DProps> = ({
  selectedTechIds,
  buildOrderMap,
  buildTrigger,
}) => {
  const gantryRef = useRef<THREE.Mesh>(null);
  const solarTex = useMemo(() => cityTextures.getSolarPanelTexture(), []);

  useFrame(({ clock }) => {
    if (gantryRef.current) {
      gantryRef.current.position.y = 0.8 + Math.sin(clock.getElapsedTime() * 2.5) * 0.35;
    }
  });

  return (
    <group>
      {/* ==================== INDUSTRY (6) ==================== */}
      {/* IN-01: Industrial Robots */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('industrial-robot')}
        buildOrder={buildOrderMap.get('industrial-robot') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[12.5, 0, -9.2]}
        ringColor="#f59e0b"
      >
        <RoboticArm position={[12.2, 0.05, -9.5]} phase={0} />
        <RoboticArm position={[12.8, 0.05, -7.8]} phase={2.1} />
      </AnimatedTechWrapper>

      {/* IN-02: Factory AI */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('factory-ai')}
        buildOrder={buildOrderMap.get('factory-ai') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[8.9, 0, -8.8]}
        ringColor="#fbbf24"
      >
        <group position={[8.9, 3.05, -8.8]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.72, 0.9, 0.7, 12]} />
            <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <torusGeometry args={[0.74, 0.05, 8, 24]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.1} />
          </mesh>
          <RotatingRingCore position={[0, 1.15, 0]} color="#fbbf24" />
        </group>
      </AnimatedTechWrapper>

      {/* IN-03: Automated Machinery */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('automated-machinery')}
        buildOrder={buildOrderMap.get('automated-machinery') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[11.6, 0, -5.2]}
        ringColor="#d97706"
      >
        <ConveyorAutomation />
      </AnimatedTechWrapper>

      {/* IN-04: 3D Printer FabLab */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('printer-3d')}
        buildOrder={buildOrderMap.get('printer-3d') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[7.8, 0, -5.2]}
        ringColor="#f97316"
      >
        <group position={[7.8, 0, -5.2]}>
          {/* Steel Corner Frame Beams */}
          {[
            [-1.05, 0.95, -0.9],
            [1.05, 0.95, -0.9],
            [-1.05, 0.95, 0.9],
            [1.05, 0.95, 0.9],
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <boxGeometry args={[0.1, 1.9, 0.1]} />
              <meshStandardMaterial color="#334155" metalness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[2.08, 1.82, 1.78]} />
            <meshStandardMaterial color="#fed7aa" transparent opacity={0.36} roughness={0.08} />
          </mesh>
          <mesh position={[0, 1.92, 0]} castShadow>
            <boxGeometry args={[2.3, 0.16, 2.0]} />
            <meshStandardMaterial color="#f97316" roughness={0.35} />
          </mesh>
          {/* Animated XY Gantry + Print Extruder */}
          <mesh ref={gantryRef} position={[0, 0.85, 0]}>
            <boxGeometry args={[1.7, 0.1, 0.24]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.9} />
          </mesh>
          {/* Print Bed & Glowing 3D Sculpture */}
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[1.2, 0.12, 1.1]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <torusKnotGeometry args={[0.28, 0.085, 42, 10]} />
            <meshStandardMaterial color="#fb923c" emissive="#ea580c" emissiveIntensity={0.65} roughness={0.25} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* IN-05: Smart Factory Complex */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('smart-factory')}
        buildOrder={buildOrderMap.get('smart-factory') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[9.2, 0, -8.2]}
        ringRadius={2.8}
        ringColor="#38bdf8"
      >
        <group position={[8.9, 0, -8.8]}>
          <mesh position={[0, 1.65, 1.66]}>
            <boxGeometry args={[4.0, 1.25, 0.1]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.85} roughness={0.12} />
          </mesh>
          <mesh position={[2.45, 1.15, 0]} castShadow>
            <boxGeometry args={[1.3, 2.3, 2.7]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.15} />
          </mesh>
          {/* Glass Skywalk Bridge */}
          <mesh position={[1.45, 1.95, 0]}>
            <boxGeometry args={[1.2, 0.55, 0.85]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.55} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* IN-06: Legacy Single-Use Plastic & Toxic Chemical Plant */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('single-use-plastic-factory')}
        buildOrder={buildOrderMap.get('single-use-plastic-factory') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[17.5, 0, -8.0]}
        ringRadius={2.4}
        ringColor="#ef4444"
      >
        <group position={[17.5, 0, -8.0]}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <boxGeometry args={[3.4, 2.4, 2.6]} />
            <meshStandardMaterial color="#451a03" roughness={0.85} />
          </mesh>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[3.5, 0.22, 2.7]} />
            <meshStandardMaterial color="#b91c1c" />
          </mesh>
          {/* Chemical Tank Spheres */}
          <mesh position={[-2.1, 1.0, -0.5]} castShadow>
            <sphereGeometry args={[0.85, 14, 12]} />
            <meshStandardMaterial color="#78716c" metalness={0.4} roughness={0.6} />
          </mesh>
          {/* Toxic Hazard Drums */}
          {[-1.1, -0.35, 0.4, 1.15].map((ox, i) => (
            <group key={`barrel-${i}`} position={[ox, 0.42, 1.95]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.26, 0.26, 0.82, 12]} />
                <meshStandardMaterial color="#84cc16" emissive="#65a30d" emissiveIntensity={0.65} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.27, 0.27, 0.14, 12]} />
                <meshStandardMaterial color="#18181b" />
              </mesh>
            </group>
          ))}
          {/* Multi-layer Plastic Waste Mound */}
          <mesh position={[0, 0.45, -2.0]} castShadow>
            <dodecahedronGeometry args={[1.05, 0]} />
            <meshStandardMaterial color="#71717a" roughness={1} />
          </mesh>
          <mesh position={[0.9, 0.35, -1.8]} castShadow>
            <dodecahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial color="#52525b" roughness={1} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* ==================== ENERGY (6) ==================== */}
      {/* EN-01: Solar Energy (Solar Farm + Rooftop Solar Panels Citywide) */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('solar-energy')}
        buildOrder={buildOrderMap.get('solar-energy') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[10.5, 0, -1.4]}
        ringRadius={2.4}
        ringColor="#eab308"
      >
        <SolarPanelCluster position={[10.2, 0.52, -2.2]} scale={1.15} solarTex={solarTex} />
        <SolarPanelCluster position={[12.2, 0.52, -2.2]} scale={1.15} solarTex={solarTex} />
        <SolarPanelCluster position={[10.2, 0.52, -0.7]} scale={1.15} solarTex={solarTex} />
        <SolarPanelCluster position={[12.2, 0.52, -0.7]} scale={1.15} solarTex={solarTex} />
        {/* Rooftop Solar Arrays */}
        <SolarPanelCluster position={[-11.5, 3.65, -9.8]} scale={0.95} solarTex={solarTex} />
        <SolarPanelCluster position={[-8.6, 4.85, -9.8]} scale={0.95} solarTex={solarTex} />
        <SolarPanelCluster position={[-8.5, 4.05, -6.3]} scale={0.95} solarTex={solarTex} />
        <SolarPanelCluster position={[-17.4, 5.25, -10.5]} scale={1.0} solarTex={solarTex} />
        <SolarPanelCluster position={[-10.1, 3.92, 5.5]} scale={1.25} solarTex={solarTex} />
      </AnimatedTechWrapper>

      {/* EN-02: Wind Turbines */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('wind-energy')}
        buildOrder={buildOrderMap.get('wind-energy') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[13.4, 0, -1.5]}
        ringColor="#facc15"
      >
        <WindTurbine position={[13.4, 0, -3.0]} speed={1.9} />
        <WindTurbine position={[13.4, 0, 0.1]} speed={2.2} />
        <WindTurbine position={[13.4, 0, 3.2]} speed={1.7} />
        <WindTurbine position={[19.8, 0, 1.5]} speed={2.0} />
      </AnimatedTechWrapper>

      {/* EN-03: Grid Energy Storage (BESS Containers with HVAC & Charge Bars) */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('energy-storage')}
        buildOrder={buildOrderMap.get('energy-storage') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[7.7, 0, -2.5]}
        ringColor="#84cc16"
      >
        {[0, 1, 2].map((i) => (
          <group key={`bess-${i}`} position={[7.0 + i * 0.95, 0.55, -2.7]}>
            <mesh castShadow>
              <boxGeometry args={[0.74, 1.05, 1.38]} />
              <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.35} />
            </mesh>
            {/* Rooftop Cooling Fans */}
            <mesh position={[0, 0.56, -0.3]}>
              <cylinderGeometry args={[0.2, 0.2, 0.08, 10]} />
              <meshStandardMaterial color="#64748b" />
            </mesh>
            <mesh position={[0, 0.56, 0.3]}>
              <cylinderGeometry args={[0.2, 0.2, 0.08, 10]} />
              <meshStandardMaterial color="#64748b" />
            </mesh>
            {/* Segmented Glowing Charge Indicator Bars */}
            {[-0.2, 0.05, 0.3].map((by, bi) => (
              <mesh key={bi} position={[0, by, 0.71]}>
                <boxGeometry args={[0.48, 0.14, 0.03]} />
                <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={1.2} />
              </mesh>
            ))}
          </group>
        ))}
      </AnimatedTechWrapper>

      {/* EN-04: Smart Grid Lattice Pylon & Animated Energy Flow */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('smart-grid')}
        buildOrder={buildOrderMap.get('smart-grid') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[6.7, 0, -0.3]}
        ringColor="#fde047"
      >
        <group position={[6.7, 0, -0.3]}>
          <mesh position={[0, 1.7, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.38, 3.4, 6]} />
            <meshStandardMaterial color="#facc15" metalness={0.55} roughness={0.28} />
          </mesh>
          {/* Steel Crossarms */}
          <mesh position={[0, 2.8, 0]} castShadow>
            <boxGeometry args={[1.45, 0.12, 0.14]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.6} />
          </mesh>
          <mesh position={[0, 3.45, 0]}>
            <torusGeometry args={[0.52, 0.07, 10, 24]} />
            <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.3} />
          </mesh>
          <mesh position={[-3.3, 2.65, -0.9]} rotation={[0, 0.25, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 7.0, 8]} />
            <meshStandardMaterial color="#fde047" emissive="#fde047" emissiveIntensity={1.1} />
          </mesh>
        </group>
        <SmartGridEnergyPulse />
      </AnimatedTechWrapper>

      {/* EN-05: Biomass Bioenergy Plant */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('biomass-energy')}
        buildOrder={buildOrderMap.get('biomass-energy') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[11.2, 0, 2.4]}
        ringColor="#a3e635"
      >
        <group position={[11.3, 0, 2.6]}>
          {/* Anaerobic Concrete Base Rings + Ribbed Digester Domes */}
          <mesh position={[-0.7, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.98, 1.0, 0.5, 18]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh position={[-0.7, 0.5, 0]} castShadow>
            <sphereGeometry args={[0.95, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#84cc16" roughness={0.42} />
          </mesh>
          <mesh position={[0.95, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.78, 0.8, 0.4, 16]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh position={[0.95, 0.4, 0]} castShadow>
            <sphereGeometry args={[0.75, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#a3e635" roughness={0.42} />
          </mesh>
          {/* Connecting Gas Pipe & Generator House */}
          <mesh position={[0.1, 0.5, -0.78]} castShadow>
            <boxGeometry args={[0.9, 1.0, 0.65]} />
            <meshStandardMaterial color="#fef08a" roughness={0.5} />
          </mesh>
        </group>
      </AnimatedTechWrapper>

      {/* EN-06: Legacy Coal Fossil Power Plant with Hyperbolic Cooling Towers */}
      <AnimatedTechWrapper
        visible={selectedTechIds.has('coal-power-plant')}
        buildOrder={buildOrderMap.get('coal-power-plant') ?? 0}
        buildTrigger={buildTrigger}
        ringPosition={[17.6, 0, -1.5]}
        ringRadius={2.6}
        ringColor="#dc2626"
      >
        <group position={[17.6, 0, -1.5]}>
          {/* Boiler Turbine Hall */}
          <mesh position={[-0.6, 1.35, 0]} castShadow>
            <boxGeometry args={[3.0, 2.7, 2.8]} />
            <meshStandardMaterial color="#374151" roughness={0.88} />
          </mesh>
          {/* Dark Coal Stockpile */}
          <mesh position={[-2.6, 0.45, 0.6]} castShadow>
            <coneGeometry args={[1.1, 0.9, 9]} />
            <meshStandardMaterial color="#18181b" roughness={1} />
          </mesh>
          {/* Twin Hyperbolic-Profile Cooling Towers */}
          {[-0.85, 0.95].map((cz, i) => (
            <group key={i} position={[1.45, 0, cz]}>
              <mesh position={[0, 1.1, 0]} castShadow>
                <cylinderGeometry args={[0.68, 1.12, 2.2, 16]} />
                <meshStandardMaterial color="#4b5563" roughness={0.88} />
              </mesh>
              <mesh position={[0, 3.1, 0]} castShadow>
                <cylinderGeometry args={[0.85, 0.68, 1.9, 16]} />
                <meshStandardMaterial color="#6b7280" roughness={0.88} />
              </mesh>
            </group>
          ))}
          {/* Warning Red Beacon */}
          <mesh position={[-0.6, 2.95, 0]}>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
          </mesh>
        </group>
      </AnimatedTechWrapper>
    </group>
  );
};
