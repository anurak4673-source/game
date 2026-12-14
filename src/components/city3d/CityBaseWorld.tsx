import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CITY_ZONES } from '../../data/zones';
import type { CityOutcome, CityZoneId } from '../../types/game';
import { cityTextures } from './proceduralTextures';

interface CityBaseWorldProps {
  selectedTechIds: Set<string>;
  envScore: number;
  outcomeMode?: CityOutcome | null;
  showZoneLabels: boolean;
  inspectedZone: CityZoneId | null;
  onSelectZone: (zoneId: CityZoneId) => void;
}

/** ต้นไม้ 3 มิติแบบมีรายละเอียดลำต้น กิ่ง และพุ่มใบหลายชั้น (มีทั้งทรงพุ่มกลมและสน) */
const DetailedTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  lush?: boolean;
  scorched?: boolean;
  variant?: 'broadleaf' | 'pine';
}> = ({ position, scale = 1, lush = false, scorched = false, variant = 'pine' }) => {
  const leafDark = scorched ? '#57534e' : lush ? '#15803d' : '#3f7d58';
  const leafMid = scorched ? '#78716c' : lush ? '#22c55e' : '#4d9a6a';
  const leafLight = scorched ? '#a8a29e' : lush ? '#4ade80' : '#65b37c';

  if (variant === 'broadleaf') {
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.17, 0.96, 8]} />
          <meshStandardMaterial color={scorched ? '#292524' : '#6b4423'} roughness={0.92} />
        </mesh>
        <mesh position={[0, 1.15, 0]} castShadow>
          <dodecahedronGeometry args={[0.58, 1]} />
          <meshStandardMaterial color={leafDark} roughness={0.78} />
        </mesh>
        <mesh position={[0.32, 1.32, 0.18]} castShadow>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color={leafMid} roughness={0.74} />
        </mesh>
        <mesh position={[-0.28, 1.38, -0.15]} castShadow>
          <dodecahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial color={leafLight} roughness={0.7} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.15, 0.72, 8]} />
        <meshStandardMaterial color={scorched ? '#292524' : '#6b4423'} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow>
        <coneGeometry args={[0.56, 0.9, 8]} />
        <meshStandardMaterial color={leafDark} roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow>
        <coneGeometry args={[0.44, 0.82, 8]} />
        <meshStandardMaterial color={leafMid} roughness={0.74} />
      </mesh>
      <mesh position={[0, 1.8, 0]} castShadow>
        <coneGeometry args={[0.3, 0.65, 8]} />
        <meshStandardMaterial color={leafLight} roughness={0.7} />
      </mesh>
    </group>
  );
};

const SmokePuffs: React.FC<{ position: [number, number, number]; clean: boolean; dark?: boolean }> = ({
  position,
  clean,
  dark = false,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((child, idx) => {
      const cycle = (t * 0.55 + idx * 0.25) % 1;
      child.position.y = cycle * (dark ? 4.2 : 2.6);
      child.position.x = Math.sin(t + idx) * 0.4 * cycle;
      child.position.z = Math.cos(t * 0.8 + idx) * 0.25 * cycle;
      const s = 0.24 + cycle * (dark ? 0.95 : clean ? 0.3 : 0.58);
      child.scale.set(s, s, s);
    });
  });

  return (
    <group ref={ref} position={position}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i}>
          <dodecahedronGeometry args={[0.48, 1]} />
          <meshStandardMaterial
            color={dark ? '#1f2937' : clean ? '#e0f2fe' : '#64748b'}
            transparent
            opacity={dark ? 0.84 : clean ? 0.32 : 0.62}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
};

/** อาคารที่พักอาศัยแบบมีระเบียง ล็อบบี้ กันสาด ชั้นหน้าต่างกระจก และอุปกรณ์ดาดฟ้า */
const DetailedResidentialTower: React.FC<{
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
  roof: string;
  isExplosion: boolean;
  windowTex: THREE.CanvasTexture;
}> = ({ pos, size, color, roof, isExplosion, windowTex }) => {
  const [w, h, d] = size;
  return (
    <group position={pos}>
      {/* Ground floor podium & lobby glass */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.16, 0.7, d + 0.16]} />
        <meshStandardMaterial color={isExplosion ? '#475569' : '#334155'} roughness={0.65} />
      </mesh>
      {/* Lobby awning */}
      <mesh position={[0, 0.65, d / 2 + 0.22]} castShadow>
        <boxGeometry args={[w * 0.55, 0.08, 0.38]} />
        <meshStandardMaterial color={isExplosion ? '#475569' : roof} roughness={0.4} />
      </mesh>
      {/* Main building body with architectural window texture */}
      <mesh position={[0, h / 2 + 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 0.35, d]} />
        <meshStandardMaterial
          map={windowTex}
          color={isExplosion ? '#78716c' : color}
          roughness={0.42}
          metalness={0.12}
        />
      </mesh>
      {/* Stepping Balcony Ledges */}
      {h > 2.4 && (
        <mesh position={[0, h * 0.55, d / 2 + 0.08]} castShadow>
          <boxGeometry args={[w * 0.76, 0.12, 0.22]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
      )}
      {h > 3.3 && (
        <mesh position={[0, h * 0.8, d / 2 + 0.08]} castShadow>
          <boxGeometry args={[w * 0.76, 0.12, 0.22]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
      )}
      {/* Roof Parapet Frame */}
      <mesh position={[0, h + 0.22, 0]} castShadow>
        <boxGeometry args={[w + 0.14, 0.18, d + 0.14]} />
        <meshStandardMaterial color={isExplosion ? '#475569' : roof} roughness={0.45} />
      </mesh>
      {/* Rooftop Mechanical Penthouse & AC Unit */}
      <mesh position={[-w * 0.22, h + 0.48, -d * 0.18]} castShadow>
        <boxGeometry args={[w * 0.36, 0.36, d * 0.36]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.6} />
      </mesh>
      <mesh position={[w * 0.25, h + 0.38, d * 0.15]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.22, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.4} />
      </mesh>
    </group>
  );
};

export const CityBaseWorld: React.FC<CityBaseWorldProps> = ({
  selectedTechIds,
  envScore,
  outcomeMode = null,
  showZoneLabels,
  inspectedZone,
  onSelectZone,
}) => {
  const riverRef = useRef<THREE.Mesh>(null);
  const fountainJetRef = useRef<THREE.Mesh>(null);

  const asphaltEW = useMemo(() => cityTextures.getAsphaltTexture(14, 1), []);
  const asphaltNS = useMemo(() => cityTextures.getAsphaltTexture(1, 10), []);
  const resWindowTex = useMemo(() => cityTextures.getWindowFacadeTexture('residential'), []);
  const hospWindowTex = useMemo(() => cityTextures.getWindowFacadeTexture('hospital'), []);
  const corrugatedTex = useMemo(() => cityTextures.getCorrugatedMetalTexture(), []);
  const plazaTex = useMemo(() => cityTextures.getPlazaTileTexture(), []);
  const soilTex = useMemo(() => cityTextures.getSoilFurrowsTexture(), []);

  const hasWastewater = selectedTechIds.has('wastewater-treatment');
  const hasToxicLegacy =
    selectedTechIds.has('coal-power-plant') ||
    selectedTechIds.has('single-use-plastic-factory');
  const hasCleanFactory =
    (selectedTechIds.has('smart-factory') || selectedTechIds.has('carbon-capture')) &&
    !hasToxicLegacy;
  const isExplosion = outcomeMode === 'explosion';
  const isLush = !isExplosion && envScore >= 60;

  const waterColor = isExplosion
    ? '#4b5563'
    : hasWastewater && !hasToxicLegacy
      ? '#22d3ee'
      : envScore >= 58
        ? '#38bdf8'
        : '#537b78';
  const grassColor = isExplosion ? '#4b4b42' : isLush ? '#3ea866' : '#538d65';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (riverRef.current) {
      riverRef.current.position.y = -0.14 + Math.sin(t * 1.8) * 0.025;
    }
    if (fountainJetRef.current) {
      const s = 0.85 + Math.sin(t * 4.2) * 0.2;
      fountainJetRef.current.scale.set(1, s, 1);
    }
  });

  const residentialBuildings = useMemo(
    () => [
      { pos: [-11.5, 0, -9.8] as [number, number, number], size: [2.1, 3.2, 2.0] as [number, number, number], color: '#f8fafc', roof: '#38bdf8' },
      { pos: [-8.6, 0, -9.8] as [number, number, number], size: [2.2, 4.4, 2.1] as [number, number, number], color: '#e2e8f0', roof: '#0ea5e9' },
      { pos: [-11.5, 0, -6.5] as [number, number, number], size: [2.0, 2.6, 2.0] as [number, number, number], color: '#fef3c7', roof: '#f59e0b' },
      { pos: [-8.5, 0, -6.3] as [number, number, number], size: [2.3, 3.6, 2.2] as [number, number, number], color: '#f1f5f9', roof: '#6366f1' },
      { pos: [-11.4, 0, -3.2] as [number, number, number], size: [2.1, 2.2, 1.9] as [number, number, number], color: '#ffe4e6', roof: '#fb7185' },
      { pos: [-8.5, 0, -3.1] as [number, number, number], size: [2.1, 2.9, 2.0] as [number, number, number], color: '#e0f2fe', roof: '#0284c7' },
      { pos: [-17.4, 0, -10.5] as [number, number, number], size: [2.4, 4.8, 2.2] as [number, number, number], color: '#f1f5f9', roof: '#14b8a6' },
      { pos: [-17.4, 0, -6.8] as [number, number, number], size: [2.2, 3.4, 2.1] as [number, number, number], color: '#fef9c3', roof: '#eab308' },
      { pos: [-17.4, 0, -3.2] as [number, number, number], size: [2.3, 2.8, 2.0] as [number, number, number], color: '#e0f2fe', roof: '#38bdf8' },
      { pos: [-20.5, 0, -8.5] as [number, number, number], size: [2.0, 2.6, 2.0] as [number, number, number], color: '#fce7f3', roof: '#ec4899' },
      { pos: [-20.5, 0, -4.6] as [number, number, number], size: [2.1, 3.2, 2.0] as [number, number, number], color: '#f8fafc', roof: '#8b5cf6' },
      { pos: [-17.2, 0, 5.8] as [number, number, number], size: [2.4, 3.1, 2.2] as [number, number, number], color: '#ecfeff', roof: '#06b6d4' },
    ],
    [],
  );

  const perimeterTrees: [number, number, number, number, 'pine' | 'broadleaf'][] = useMemo(
    () => [
      [-21.8, 0, -17.5, 1.15, 'pine'],
      [-18.2, 0, -18.2, 1.0, 'broadleaf'],
      [-12.5, 0, -17.8, 1.1, 'pine'],
      [-6.5, 0, -18.5, 0.95, 'broadleaf'],
      [1.5, 0, -18.0, 1.2, 'pine'],
      [8.5, 0, -18.2, 1.05, 'broadleaf'],
      [15.8, 0, -17.8, 1.1, 'pine'],
      [21.2, 0, -16.5, 1.15, 'broadleaf'],
      [21.5, 0, -9.2, 1.0, 'pine'],
      [21.6, 0, -1.5, 1.15, 'broadleaf'],
      [21.4, 0, 6.2, 1.05, 'pine'],
      [20.8, 0, 16.5, 1.2, 'broadleaf'],
      [14.2, 0, 17.6, 1.05, 'pine'],
      [6.8, 0, 17.2, 1.15, 'broadleaf'],
      [-1.5, 0, 17.8, 1.1, 'pine'],
      [-9.5, 0, 17.5, 1.05, 'broadleaf'],
      [-17.2, 0, 17.4, 1.2, 'pine'],
      [-21.5, 0, 15.8, 1.1, 'broadleaf'],
      [-21.8, 0, 7.0, 1.0, 'pine'],
      [-21.8, 0, 0.2, 1.05, 'broadleaf'],
      [-14.2, 0, -15.5, 0.95, 'broadleaf'],
      [-4.2, 0, -15.8, 1.0, 'pine'],
      [3.5, 0, -15.6, 1.1, 'broadleaf'],
    ],
    [],
  );

  return (
    <group>
      {/* Grand Expanded Floating Stylized Island Base (48 x 44) */}
      <mesh position={[0, -0.55, 0]} receiveShadow>
        <boxGeometry args={[48, 1.1, 44]} />
        <meshStandardMaterial color={grassColor} roughness={0.88} />
      </mesh>
      {/* Layered Stratified Cliff Bedrock */}
      <mesh position={[0, -1.55, 0]}>
        <boxGeometry args={[47.0, 1.0, 43.0]} />
        <meshStandardMaterial color="#475569" roughness={0.94} />
      </mesh>
      <mesh position={[0, -2.55, 0]}>
        <boxGeometry args={[45.2, 1.1, 41.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.98} />
      </mesh>

      {/* Rolling Hills along Island Corners */}
      {[
        [-19.5, 0.7, -18.5, 4.2, 1.6, 3.4],
        [19.2, 0.85, -18.0, 4.6, 1.9, 3.8],
        [-18.8, 0.65, 18.2, 4.5, 1.4, 3.2],
        [18.5, 0.75, 18.0, 4.8, 1.6, 3.5],
      ].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={`hill-${i}`} position={[x, y, z]} scale={[sx, sy, sz]} receiveShadow>
          <dodecahedronGeometry args={[0.9, 1]} />
          <meshStandardMaterial color={isExplosion ? '#57534e' : isLush ? '#2ea85d' : '#4a8f63'} roughness={0.9} />
        </mesh>
      ))}

      {/* ==================== GRAND WIDE RIVER & WATERFRONT ==================== */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('river');
        }}
      >
        <mesh position={[0, -0.26, 11.4]} receiveShadow>
          <boxGeometry args={[48.05, 0.36, 4.2]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        <mesh ref={riverRef} position={[0, -0.14, 11.4]} receiveShadow>
          <boxGeometry args={[48.08, 0.14, 3.7]} />
          <meshStandardMaterial
            color={waterColor}
            roughness={0.14}
            metalness={0.28}
            emissive={isExplosion ? '#7f1d1d' : hasWastewater ? '#0891b2' : '#0f172a'}
            emissiveIntensity={isExplosion ? 0.25 : hasWastewater ? 0.32 : 0.08}
          />
        </mesh>
        {/* Stone Embankment Promenades with Railings */}
        <mesh position={[0, 0.04, 9.25]} receiveShadow>
          <boxGeometry args={[48, 0.1, 0.7]} />
          <meshStandardMaterial map={plazaTex} color="#e2e8f0" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.04, 13.55]} receiveShadow>
          <boxGeometry args={[48, 0.1, 0.7]} />
          <meshStandardMaterial map={plazaTex} color="#e2e8f0" roughness={0.75} />
        </mesh>
        {/* Wooden Waterfront Observation Pier */}
        <group position={[-10.0, 0.08, 9.8]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.1, 1.4]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
          {[-0.95, 0.95].map((px, i) => (
            <mesh key={i} position={[px, -0.18, 0.55]}>
              <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          ))}
        </group>
        {/* South Waterfront Park Strip */}
        <mesh position={[0, 0.02, 16.0]} receiveShadow>
          <boxGeometry args={[38, 0.05, 3.6]} />
          <meshStandardMaterial color={isExplosion ? '#44403c' : isLush ? '#34d399' : '#529b6d'} roughness={0.88} />
        </mesh>
      </group>

      {/* ==================== EXPANDED ASPHALT ROAD NETWORK & ARCH BRIDGES ==================== */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('transport');
        }}
      >
        <mesh position={[0, 0.02, 1.5]} receiveShadow>
          <boxGeometry args={[46.8, 0.06, 2.6]} />
          <meshStandardMaterial map={asphaltEW} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.02, -13.2]} receiveShadow>
          <boxGeometry args={[41.5, 0.06, 2.0]} />
          <meshStandardMaterial map={asphaltEW} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.02, 15.2]} receiveShadow>
          <boxGeometry args={[41.5, 0.06, 1.8]} />
          <meshStandardMaterial map={asphaltEW} roughness={0.88} />
        </mesh>
        <mesh position={[-5.2, 0.02, 1.0]} receiveShadow>
          <boxGeometry args={[2.3, 0.06, 30.4]} />
          <meshStandardMaterial map={asphaltNS} roughness={0.88} />
        </mesh>
        <mesh position={[4.6, 0.02, 1.0]} receiveShadow>
          <boxGeometry args={[2.3, 0.06, 30.4]} />
          <meshStandardMaterial map={asphaltNS} roughness={0.88} />
        </mesh>
        <mesh position={[-14.8, 0.02, 1.0]} receiveShadow>
          <boxGeometry args={[1.9, 0.06, 30.2]} />
          <meshStandardMaterial map={asphaltNS} roughness={0.88} />
        </mesh>
        <mesh position={[14.4, 0.02, 1.0]} receiveShadow>
          <boxGeometry args={[1.9, 0.06, 30.2]} />
          <meshStandardMaterial map={asphaltNS} roughness={0.88} />
        </mesh>

        {/* Road Lane Dashes */}
        {Array.from({ length: 19 }).map((_, i) => (
          <mesh key={`ew-${i}`} position={[-21.5 + i * 2.38, 0.056, 1.5]}>
            <boxGeometry args={[1.1, 0.01, 0.12]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <React.Fragment key={`ns-${i}`}>
            <mesh position={[-5.2, 0.056, -12.0 + i * 2.3]}>
              <boxGeometry args={[0.12, 0.01, 1.0]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[4.6, 0.056, -12.0 + i * 2.3]}>
              <boxGeometry args={[0.12, 0.01, 1.0]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
          </React.Fragment>
        ))}

        {/* Zebra Crosswalks at Main Intersections */}
        {[-5.2, 4.6].map((ix) =>
          [-0.7, -0.35, 0, 0.35, 0.7].map((off, si) => (
            <React.Fragment key={`cw-${ix}-${si}`}>
              <mesh position={[ix + off, 0.058, 3.0]}>
                <boxGeometry args={[0.18, 0.01, 0.75]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[ix + off, 0.058, 0.0]}>
                <boxGeometry args={[0.18, 0.01, 0.75]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </React.Fragment>
          )),
        )}

        {/* 4 Architectural Arch Bridges across the Grand River */}
        {[-14.8, -5.2, 4.6, 14.4].map((bx, idx) => (
          <group key={`bridge-${idx}`} position={[bx, 0.2, 11.4]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.6, 0.24, 4.6]} />
              <meshStandardMaterial color="#475569" roughness={0.65} />
            </mesh>
            {/* Steel Arch Ribs on Bridge Sides */}
            {[-1.22, 1.22].map((sx, si) => (
              <group key={si} position={[sx, 0.25, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.14, 0.28, 4.6]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.3} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[1.9, 0.09, 8, 20, Math.PI]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.3} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* ==================== ZONE 1: DETAILED RESIDENTIAL DISTRICT ==================== */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('residential');
        }}
      >
        <mesh position={[-10.1, 0.02, -6.5]} receiveShadow>
          <boxGeometry args={[7.2, 0.06, 10.2]} />
          <meshStandardMaterial map={plazaTex} color="#cbd5e1" roughness={0.85} />
        </mesh>
        <mesh position={[-19.0, 0.02, -6.5]} receiveShadow>
          <boxGeometry args={[6.4, 0.06, 10.2]} />
          <meshStandardMaterial map={plazaTex} color="#cbd5e1" roughness={0.85} />
        </mesh>
        {residentialBuildings.map((b, i) => (
          <DetailedResidentialTower
            key={`res-${i}`}
            pos={b.pos}
            size={b.size}
            color={b.color}
            roof={b.roof}
            isExplosion={isExplosion}
            windowTex={resWindowTex}
          />
        ))}
      </group>

      {/* ==================== ZONE 2: DETAILED SCHOOL CAMPUS ==================== */}
      <group
        position={[-0.3, 0, -8.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('school');
        }}
      >
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[7.2, 0.06, 5.8]} />
          <meshStandardMaterial map={plazaTex} color="#e2e8f0" roughness={0.82} />
        </mesh>
        {/* Main 2-Story School Hall with Glazed Facade */}
        <mesh position={[0, 1.05, -1.1]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 2.1, 2.1]} />
          <meshStandardMaterial map={hospWindowTex} color="#fff7ed" roughness={0.5} />
        </mesh>
        {/* Colonnade Porch Columns */}
        {[-2.0, -1.0, 0, 1.0, 2.0].map((cx, i) => (
          <mesh key={i} position={[cx, 0.55, 0.05]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 1.1, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        ))}
        {/* Pitched Roof & Clock Gable */}
        <mesh position={[0, 2.55, -1.1]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.6, 1.15, 4]} />
          <meshStandardMaterial color="#ec4899" roughness={0.5} />
        </mesh>
        {/* Clock face medallion */}
        <mesh position={[0, 2.25, 0.08]}>
          <cylinderGeometry args={[0.28, 0.28, 0.08, 16]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={0.4} />
        </mesh>
        {/* Lined Soccer Pitch with Goalposts */}
        <mesh position={[-1.4, 0.06, 1.5]} receiveShadow>
          <boxGeometry args={[3.4, 0.04, 1.9]} />
          <meshStandardMaterial color="#16a34a" roughness={0.85} />
        </mesh>
        <mesh position={[-1.4, 0.085, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.35, 20]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Flagpole */}
        <mesh position={[-2.9, 1.35, 0.4]} castShadow>
          <cylinderGeometry args={[0.04, 0.06, 2.7, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[-2.52, 2.45, 0.4]}>
          <boxGeometry args={[0.7, 0.4, 0.04]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
      </group>

      {/* ==================== ZONE 3: DETAILED CIVIC & CULTURAL PLAZA ==================== */}
      <group
        position={[-0.3, 0, -2.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('community');
        }}
      >
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[7.2, 0.08, 4.8]} />
          <meshStandardMaterial map={plazaTex} color="#f1f5f9" roughness={0.72} />
        </mesh>
        {/* Civic City Hall with Entrance Columns & Dome */}
        <mesh position={[-1.6, 1.35, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[2.7, 2.7, 2.3]} />
          <meshStandardMaterial map={hospWindowTex} color="#f8fafc" roughness={0.45} />
        </mesh>
        {[-2.4, -1.6, -0.8].map((px, i) => (
          <mesh key={i} position={[px, 0.8, 0.78]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, 1.6, 10]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        ))}
        <mesh position={[-1.6, 2.95, -0.5]} castShadow>
          <cylinderGeometry args={[0.92, 1.18, 0.6, 16]} />
          <meshStandardMaterial color="#8b5cf6" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[-1.6, 3.35, -0.5]} castShadow>
          <sphereGeometry args={[0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#a78bfa" roughness={0.3} metalness={0.3} />
        </mesh>
        {/* Tiered Cascading Fountain */}
        <group position={[1.4, 0.06, 0.4]}>
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.1, 1.25, 0.36, 20]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.95, 0.95, 0.14, 20]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} roughness={0.12} />
          </mesh>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.24, 0.45, 16]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh ref={fountainJetRef} position={[0, 0.92, 0]}>
            <coneGeometry args={[0.25, 0.65, 12]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.75} emissive="#38bdf8" emissiveIntensity={0.4} />
          </mesh>
        </group>
      </group>

      {/* ==================== ZONE 4: DETAILED INDUSTRIAL DISTRICT ==================== */}
      <group
        position={[10.0, 0, -7.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('industrial');
        }}
      >
        <mesh position={[2.8, 0.02, 0]} receiveShadow>
          <boxGeometry args={[14.2, 0.06, 8.2]} />
          <meshStandardMaterial color="#475569" roughness={0.92} />
        </mesh>
        {/* Main Factory Hall with Corrugated Steel Walls & Sawtooth Roof */}
        <mesh position={[-1.1, 1.35, -1.0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 2.7, 3.2]} />
          <meshStandardMaterial
            map={corrugatedTex}
            color={hasCleanFactory ? '#f1f5f9' : '#94a3b8'}
            roughness={hasCleanFactory ? 0.35 : 0.72}
            metalness={0.28}
          />
        </mesh>
        {/* Sawtooth Skylight Roof Bays */}
        {[-2.4, -1.1, 0.2].map((rx, i) => (
          <mesh key={i} position={[rx, 2.95, -1.0]} rotation={[0, 0, 0.35]} castShadow>
            <boxGeometry args={[1.25, 0.42, 3.24]} />
            <meshStandardMaterial
              color={hasCleanFactory ? '#38bdf8' : '#f59e0b'}
              roughness={0.35}
              metalness={0.2}
            />
          </mesh>
        ))}
        {/* Loading Dock Shutters */}
        {[-2.1, -0.9, 0.3].map((dx, i) => (
          <mesh key={i} position={[dx, 0.62, 0.63]}>
            <boxGeometry args={[0.85, 1.1, 0.08]} />
            <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.5} />
          </mesh>
        ))}
        {/* Industrial Storage Silos */}
        {[-3.8, -3.8].map((_, i) => (
          <mesh key={`silo-${i}`} position={[-3.7, 1.4, -1.8 + i * 1.4]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 2.8, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.45} roughness={0.35} />
          </mesh>
        ))}
        {/* Striped Smokestacks */}
        <mesh position={[-2.5, 3.3, -2.2]} castShadow>
          <cylinderGeometry args={[0.28, 0.46, 3.8, 12]} />
          <meshStandardMaterial color={hasCleanFactory ? '#cbd5e1' : '#475569'} />
        </mesh>
        <mesh position={[-2.5, 4.7, -2.2]}>
          <cylinderGeometry args={[0.31, 0.32, 0.35, 12]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[-1.5, 3.0, -2.2]} castShadow>
          <cylinderGeometry args={[0.25, 0.4, 3.2, 12]} />
          <meshStandardMaterial color={hasCleanFactory ? '#cbd5e1' : '#475569'} />
        </mesh>
        <SmokePuffs position={[-2.5, 5.2, -2.2]} clean={hasCleanFactory} dark={hasToxicLegacy || isExplosion} />
        <SmokePuffs position={[-1.5, 4.6, -2.2]} clean={hasCleanFactory} dark={hasToxicLegacy || isExplosion} />
      </group>

      {/* ==================== ZONE 5: DETAILED HOSPITAL COMPLEX ==================== */}
      <group
        position={[-10.1, 0, 5.9]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('hospital');
        }}
      >
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[7.4, 0.06, 5.8]} />
          <meshStandardMaterial map={plazaTex} color="#e2e8f0" roughness={0.78} />
        </mesh>
        {/* Main Medical Center with Window Facade */}
        <mesh position={[0, 1.8, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 3.6, 2.8]} />
          <meshStandardMaterial map={hospWindowTex} color="#ffffff" roughness={0.38} />
        </mesh>
        {/* Emergency Ambulance Entrance Canopy */}
        <mesh position={[0, 1.15, 1.48]} castShadow>
          <boxGeometry args={[2.6, 0.16, 1.05]} />
          <meshStandardMaterial color="#f43f5e" roughness={0.35} />
        </mesh>
        {[-1.1, 1.1].map((px, i) => (
          <mesh key={i} position={[px, 0.58, 1.85]}>
            <cylinderGeometry args={[0.08, 0.08, 1.15, 8]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
        ))}
        {/* Parked Stylized Ambulance */}
        <group position={[0.4, 0.25, 1.65]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[1.05, 0.45, 0.55]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[1.07, 0.1, 0.57]} />
            <meshStandardMaterial color="#f43f5e" />
          </mesh>
          <mesh position={[0.2, 0.46, 0]}>
            <boxGeometry args={[0.18, 0.08, 0.24]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
          </mesh>
        </group>
        {/* Medical Red Accent Crown & Glowing Cross */}
        <mesh position={[0, 3.55, -0.4]}>
          <boxGeometry args={[4.95, 0.28, 2.95]} />
          <meshStandardMaterial color="#f43f5e" roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.35, 1.05]}>
          <boxGeometry args={[0.34, 1.08, 0.12]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={0.75} />
        </mesh>
        <mesh position={[0, 2.35, 1.05]}>
          <boxGeometry args={[1.08, 0.34, 0.12]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={0.75} />
        </mesh>
      </group>

      {/* ==================== ZONE 6: DETAILED CENTRAL ECO PARK ==================== */}
      <group
        position={[-0.3, 0, 5.9]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('park');
        }}
      >
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[7.4, 0.08, 5.8]} />
          <meshStandardMaterial color={isExplosion ? '#4b4b42' : isLush ? '#2ea85d' : '#4a8f63'} roughness={0.85} />
        </mesh>
        {/* Cross Walking Paths */}
        <mesh position={[0, 0.075, 0]} receiveShadow>
          <boxGeometry args={[7.0, 0.03, 0.7]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.075, 0]} receiveShadow>
          <boxGeometry args={[0.7, 0.03, 5.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
        {/* Park Lake with Stone Rim */}
        <mesh position={[-1.6, 0.08, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.18, 1.34, 24]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        <mesh position={[-1.6, 0.085, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.2, 24]} />
          <meshStandardMaterial color={isExplosion ? '#475569' : '#38bdf8'} roughness={0.14} metalness={0.2} />
        </mesh>
        {/* Park Benches */}
        {[
          [1.2, 0.16, -0.55],
          [-1.3, 0.16, -0.55],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]} castShadow>
            <boxGeometry args={[0.75, 0.18, 0.25]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
        ))}
        <DetailedTree position={[-2.6, 0.06, -1.7]} scale={1.1} lush={isLush} scorched={isExplosion} variant="broadleaf" />
        <DetailedTree position={[-1.2, 0.06, -2.0]} scale={0.95} lush={isLush} scorched={isExplosion} variant="pine" />
        <DetailedTree position={[2.3, 0.06, -1.6]} scale={1.15} lush={isLush} scorched={isExplosion} variant="broadleaf" />
        <DetailedTree position={[2.2, 0.06, 1.8]} scale={1.0} lush={isLush} scorched={isExplosion} variant="pine" />
        <DetailedTree position={[-2.8, 0.06, 2.0]} scale={0.95} lush={isLush} scorched={isExplosion} variant="broadleaf" />
        {isLush && (
          <>
            <DetailedTree position={[0.8, 0.06, -1.9]} scale={0.9} lush variant="pine" />
            <DetailedTree position={[1.0, 0.06, 2.1]} scale={0.95} lush variant="broadleaf" />
          </>
        )}
      </group>

      {/* ==================== ZONE 7: DETAILED ENERGY SUBSTATION ==================== */}
      <group
        position={[10.0, 0, -1.4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('energy');
        }}
      >
        <mesh position={[2.8, 0.02, 0]} receiveShadow>
          <boxGeometry args={[14.2, 0.06, 4.4]} />
          <meshStandardMaterial color="#475569" roughness={0.88} />
        </mesh>
        {/* Main Substation Control House + Transformers */}
        <mesh position={[-2.4, 0.9, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 1.8, 2.0]} />
          <meshStandardMaterial map={corrugatedTex} color="#e2e8f0" roughness={0.5} />
        </mesh>
        <mesh position={[-2.4, 1.9, 0.2]}>
          <boxGeometry args={[2.3, 0.2, 2.1]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
        {/* High-Voltage Insulator Bushings */}
        {[-2.9, -2.4, -1.9].map((bx, i) => (
          <mesh key={i} position={[bx, 2.35, 0.2]} castShadow>
            <cylinderGeometry args={[0.07, 0.11, 0.75, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* ==================== ZONE 8: DETAILED AGRICULTURE VALLEY ==================== */}
      <group
        position={[10.0, 0, 5.9]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone('agriculture');
        }}
      >
        <mesh position={[2.8, 0.03, 0]} receiveShadow>
          <boxGeometry args={[14.2, 0.08, 5.8]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        {/* Detailed Furrowed Crop Rows with Leafy Plant Clusters */}
        {[-1.8, -0.6, 0.6, 1.8].map((rz, idx) => (
          <group key={`crop-${idx}`} position={[-1.2, 0.18, rz]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[4.4, 0.2, 0.62]} />
              <meshStandardMaterial color="#5c3f2e" roughness={0.95} />
            </mesh>
            {[-1.8, -1.0, -0.2, 0.6, 1.4].map((cx, ci) => (
              <mesh key={ci} position={[cx, 0.22, 0]} castShadow>
                <dodecahedronGeometry args={[0.26, 0]} />
                <meshStandardMaterial
                  color={isExplosion ? '#78716c' : selectedTechIds.has('smart-farming') ? '#22c55e' : '#65a30d'}
                  roughness={0.82}
                />
              </mesh>
            ))}
          </group>
        ))}
        {/* Detailed Barn + Grain Silo */}
        <group position={[2.6, 0, -1.5]}>
          <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 1.7, 1.85]} />
            <meshStandardMaterial color="#dc2626" roughness={0.72} />
          </mesh>
          {/* White Barn X-Door */}
          <mesh position={[0, 0.55, 0.94]}>
            <boxGeometry args={[0.78, 0.95, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 2.08, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.65, 0.95, 4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.55} />
          </mesh>
          {/* Adjacent Metallic Grain Silo */}
          <mesh position={[1.45, 1.25, -0.2]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 2.5, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[1.45, 2.5, -0.2]}>
            <sphereGeometry args={[0.55, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* Perimeter Scenic Trees across Expanded Island */}
      {perimeterTrees.map(([x, y, z, s, variant], idx) => (
        <DetailedTree
          key={`ptree-${idx}`}
          position={[x, y, z]}
          scale={s}
          lush={isLush}
          scorched={isExplosion}
          variant={variant}
        />
      ))}

      {/* Interactive Floating Zone Pins */}
      {showZoneLabels &&
        CITY_ZONES.map((zone) => {
          const isSelected = inspectedZone === zone.id;
          return (
            <Html
              key={zone.id}
              position={[zone.position[0], 5.4, zone.position[2]]}
              center
              distanceFactor={30}
              zIndexRange={[10, 0]}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectZone(zone.id);
                }}
                className={`pointer-events-auto whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-lg backdrop-blur-md transition-all hover:scale-105 ${
                  isSelected
                    ? 'border-cyan-300 bg-cyan-500/90 text-slate-950 ring-2 ring-cyan-300/60'
                    : 'border-white/25 bg-slate-950/80 text-slate-100 hover:border-cyan-400/70'
                }`}
              >
                <span
                  className="mr-1.5 inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: zone.color }}
                />
                {zone.name}
              </button>
            </Html>
          );
        })}
    </group>
  );
};
