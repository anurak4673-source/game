import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Check, Eye, EyeOff, Flame, MapPin, Maximize2, RefreshCw, RotateCcw, Sparkles } from 'lucide-react';
import { Html } from '@react-three/drei';
import { DISCOVERY_MISSIONS } from '../../data/discoveryMissions';
import { ZONE_MAP } from '../../data/zones';
import type { CauseId, CitizenMood, CityOutcome, CityZoneId } from '../../types/game';
import { CityBaseWorld } from './CityBaseWorld';
import { TransportTech3D } from './TransportTech3D';
import { IndustryEnergyTech3D } from './IndustryEnergyTech3D';
import { AgriHealthDigitalEnvTech3D } from './AgriHealthDigitalEnvTech3D';
import { CityOutcomeEffects3D } from './CityOutcomeEffects3D';

export type CameraPreset = 'default' | 'top' | 'focus';

interface CameraRigProps {
  preset: CameraPreset;
  presetVersion: number;
  focusTarget: [number, number, number] | null;
  autoRotate: boolean;
  shakeTrigger: number;
  isExplosion: boolean;
}

const DEFAULT_POS = new THREE.Vector3(31, 24, 31);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.6, 1.0);
const TOP_POS = new THREE.Vector3(0.1, 46, 15);

const CameraRig: React.FC<CameraRigProps> = ({
  preset,
  presetVersion,
  focusTarget,
  autoRotate,
  shakeTrigger,
  isExplosion,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const desiredPos = useRef<THREE.Vector3 | null>(null);
  const desiredTarget = useRef<THREE.Vector3 | null>(null);
  const shakeEnergyRef = useRef(0);
  const lastShakeRef = useRef(shakeTrigger);

  useEffect(() => {
    if (preset === 'default') {
      desiredPos.current = DEFAULT_POS.clone();
      desiredTarget.current = DEFAULT_TARGET.clone();
    } else if (preset === 'top') {
      desiredPos.current = TOP_POS.clone();
      desiredTarget.current = DEFAULT_TARGET.clone();
    } else if (preset === 'focus' && focusTarget) {
      const t = new THREE.Vector3(focusTarget[0], 1.2, focusTarget[2]);
      desiredTarget.current = t;
      desiredPos.current = new THREE.Vector3(t.x + 12, 12.5, t.z + 13);
    }
  }, [preset, presetVersion, focusTarget]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (isExplosion && shakeTrigger !== lastShakeRef.current) {
      lastShakeRef.current = shakeTrigger;
      shakeEnergyRef.current = 1.0;
    }

    if (desiredPos.current && desiredTarget.current && controlsRef.current) {
      camera.position.lerp(desiredPos.current, delta * 4.2);
      controlsRef.current.target.lerp(desiredTarget.current, delta * 4.2);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredPos.current) < 0.18 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.14
      ) {
        desiredPos.current = null;
        desiredTarget.current = null;
      }
    }

    // Subtle decaying explosion camera rumble
    if (shakeEnergyRef.current > 0.01) {
      const t = clock.getElapsedTime();
      const mag = shakeEnergyRef.current * 0.42;
      camera.position.x += Math.sin(t * 42) * mag;
      camera.position.y += Math.cos(t * 37) * mag * 0.7;
      shakeEnergyRef.current = Math.max(0, shakeEnergyRef.current - delta * 0.42);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      autoRotate={autoRotate}
      autoRotateSpeed={0.55}
      minDistance={12}
      maxDistance={74}
      maxPolarAngle={Math.PI / 2.12}
      minPolarAngle={0.2}
      onStart={() => {
        desiredPos.current = null;
        desiredTarget.current = null;
      }}
    />
  );
};

const FloatingClouds: React.FC<{ clean: boolean; crisis: boolean }> = ({ clean, crisis }) => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      child.position.x = (((idx * 14 - 28 + t * (0.4 + idx * 0.08)) % 68) + 68) % 68 - 34;
    });
  });

  const color = crisis ? '#451a03' : clean ? '#ffffff' : '#cbd5e1';
  return (
    <group ref={groupRef}>
      {[
        [-22, 15.5, -18, 1.3],
        [4, 17.5, -14, 1.5],
        [22, 15.8, 10, 1.2],
        [-14, 16.6, 16, 1.4],
        [14, 18.2, -2, 1.25],
      ].map(([x, y, z, s], idx) => (
        <group key={idx} position={[x, y, z]} scale={s}>
          <mesh>
            <sphereGeometry args={[1.2, 10, 10]} />
            <meshStandardMaterial color={color} transparent opacity={crisis ? 0.65 : 0.85} roughness={1} />
          </mesh>
          <mesh position={[1.1, -0.15, 0.1]}>
            <sphereGeometry args={[0.92, 10, 10]} />
            <meshStandardMaterial color={color} transparent opacity={crisis ? 0.65 : 0.85} roughness={1} />
          </mesh>
          <mesh position={[-1.05, -0.2, -0.1]}>
            <sphereGeometry args={[0.85, 10, 10]} />
            <meshStandardMaterial color={color} transparent opacity={crisis ? 0.65 : 0.85} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#F6F8FC] p-6 text-center text-slate-700">
          <p className="text-lg font-bold text-blue-700">ไม่สามารถแสดงผล WebGL 3D บนอุปกรณ์นี้ได้</p>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            กรุณาตรวจสอบว่าเบราว์เซอร์เปิดใช้งาน Hardware Acceleration และรองรับ WebGL
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface FutureCityCanvasProps {
  selectedTechIds: string[];
  envScore: number;
  outcomeMode?: CityOutcome | null;
  citizenMood?: CitizenMood | null;
  buildTrigger: number;
  showZoneLabels: boolean;
  onToggleZoneLabels: () => void;
  inspectedZone: CityZoneId | null;
  onSelectZone: (zoneId: CityZoneId) => void;
  /** โหมดสำรวจเมือง (Step 1: Observe) แสดงจุดสำรวจ 5 จุดโดยไม่เฉลยชื่อปัจจัย */
  observeMode?: boolean;
  observedHotspots?: CauseId[];
  activeHotspotId?: CauseId | null;
  onSelectHotspot?: (causeId: CauseId) => void;
  interactiveControls?: boolean;
  autoRotateDefault?: boolean;
  onReplayBuild?: () => void;
  showReplayButton?: boolean;
  canvasId?: string;
}

export const FutureCityCanvas: React.FC<FutureCityCanvasProps> = ({
  selectedTechIds,
  envScore,
  outcomeMode = null,
  citizenMood = null,
  buildTrigger,
  showZoneLabels,
  onToggleZoneLabels,
  inspectedZone,
  onSelectZone,
  observeMode = false,
  observedHotspots = [],
  activeHotspotId = null,
  onSelectHotspot,
  interactiveControls = true,
  autoRotateDefault = false,
  onReplayBuild,
  showReplayButton = false,
  canvasId = 'future-city-3d-canvas',
}) => {
  const [preset, setPreset] = useState<CameraPreset>('default');
  const [presetVersion, setPresetVersion] = useState(0);
  const [autoRotate, setAutoRotate] = useState(autoRotateDefault);
  const [focusTarget, setFocusTarget] = useState<[number, number, number] | null>(null);

  useEffect(() => {
    setAutoRotate(autoRotateDefault);
  }, [autoRotateDefault]);

  const selectedSet = useMemo(() => new Set(selectedTechIds), [selectedTechIds]);
  const buildOrderMap = useMemo(() => {
    const m = new Map<string, number>();
    selectedTechIds.forEach((id, idx) => m.set(id, idx));
    return m;
  }, [selectedTechIds]);

  const handleZoneClick = (zoneId: CityZoneId) => {
    if (observeMode) return;
    onSelectZone(zoneId);
    const meta = ZONE_MAP[zoneId];
    if (meta && interactiveControls) {
      setAutoRotate(false);
      setFocusTarget(meta.position);
      setPreset('focus');
      setPresetVersion((v) => v + 1);
    }
  };

  const handleHotspotClick = (causeId: CauseId, position: [number, number, number]) => {
    setAutoRotate(false);
    setFocusTarget(position);
    setPreset('focus');
    setPresetVersion((v) => v + 1);
    onSelectHotspot?.(causeId);
  };

  const isExplosion = outcomeMode === 'explosion';
  const isJoyful = outcomeMode === 'joyful';

  // Light-theme bright daylight sky (switches to dark crimson only in explosion crisis)
  const skyColor = isExplosion
    ? '#451212'
    : isJoyful
      ? '#CFE7FF'
      : envScore >= 60
        ? '#DCEBFF'
        : '#E6EEF8';
  const fogColor = isExplosion
    ? '#5C1919'
    : isJoyful
      ? '#D7ECFF'
      : '#E8F0FA';
  const isClean = !isExplosion && envScore >= 55;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#DCEBFF]">
      <WebGLErrorBoundary>
        <Canvas
          id={canvasId}
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [31, 24, 31], fov: 42, near: 0.5, far: 210 }}
          gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[skyColor]} />
          <fog attach="fog" args={[fogColor, 66, 148]} />

          {/* Crisp Daylight Lighting matched to Light Theme */}
          <ambientLight
            intensity={isExplosion ? 0.55 : 0.85}
            color={isExplosion ? '#fca5a5' : '#ffffff'}
          />
          <hemisphereLight
            args={[
              isExplosion ? '#f87171' : '#e0f2fe',
              isExplosion ? '#1c1917' : '#cbd5e1',
              isExplosion ? 0.45 : 0.72,
            ]}
          />
          <directionalLight
            position={[26, 38, 22]}
            intensity={isExplosion ? 1.2 : 1.55}
            color={isExplosion ? '#fdba74' : '#fffbeb'}
            castShadow
            shadow-mapSize-width={1536}
            shadow-mapSize-height={1536}
            shadow-camera-left={-32}
            shadow-camera-right={32}
            shadow-camera-top={32}
            shadow-camera-bottom={-32}
            shadow-bias={-0.0004}
          />
          <directionalLight
            position={[-22, 16, -20]}
            intensity={isExplosion ? 0.65 : 0.45}
            color={isExplosion ? '#ef4444' : '#93c5fd'}
          />

          {/* Glowing Sun / Crisis Red Orb in the Horizon Sky */}
          <mesh position={[34, 28, -36]}>
            <sphereGeometry args={[3.6, 20, 20]} />
            <meshBasicMaterial color={isExplosion ? '#f97316' : '#fde047'} />
          </mesh>

          <FloatingClouds clean={isClean} crisis={isExplosion} />

          <CityBaseWorld
            selectedTechIds={selectedSet}
            envScore={envScore}
            outcomeMode={outcomeMode}
            showZoneLabels={showZoneLabels && interactiveControls && !observeMode}
            inspectedZone={inspectedZone}
            onSelectZone={handleZoneClick}
          />

          {/* Interactive 5 Observation Hotspots during Step 1 (Observe) */}
          {observeMode &&
            DISCOVERY_MISSIONS.map((mission) => {
              const visited = observedHotspots.includes(mission.id);
              const active = activeHotspotId === mission.id;
              return (
                <Html
                  key={mission.id}
                  position={[mission.hotspotPosition[0], 5.6, mission.hotspotPosition[2]]}
                  center
                  distanceFactor={32}
                  zIndexRange={[12, 0]}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleHotspotClick(mission.id, mission.hotspotPosition);
                    }}
                    className={`pointer-events-auto flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold shadow-lg transition-all hover:scale-105 ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white ring-4 ring-blue-300/60'
                        : visited
                          ? 'border-green-500 bg-white/95 text-green-700'
                          : 'border-blue-400 bg-white/95 text-blue-700 animate-pulse'
                    }`}
                  >
                    {visited ? (
                      <Check className="h-3.5 w-3.5 text-green-600" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                    )}
                    จุดสำรวจที่ {mission.order}
                  </button>
                </Html>
              );
            })}
          <TransportTech3D
            selectedTechIds={selectedSet}
            buildOrderMap={buildOrderMap}
            buildTrigger={buildTrigger}
          />
          <IndustryEnergyTech3D
            selectedTechIds={selectedSet}
            buildOrderMap={buildOrderMap}
            buildTrigger={buildTrigger}
          />
          <AgriHealthDigitalEnvTech3D
            selectedTechIds={selectedSet}
            buildOrderMap={buildOrderMap}
            buildTrigger={buildTrigger}
            envScore={envScore}
          />

          {/* Step 5 Dramatic Outcome Effects: Explosion vs Joyful Celebration */}
          <CityOutcomeEffects3D
            outcome={outcomeMode}
            mood={citizenMood}
            triggerVersion={buildTrigger}
          />

          <CameraRig
            preset={preset}
            presetVersion={presetVersion}
            focusTarget={focusTarget}
            autoRotate={autoRotate}
            shakeTrigger={buildTrigger}
            isExplosion={isExplosion}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Light-Theme Camera & View Controls Toolbar */}
      {interactiveControls && (
        <div className="pointer-events-none absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2">
          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-200 bg-white/92 p-1.5 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setPreset('default');
                setPresetVersion((v) => v + 1);
              }}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
              title="กลับสู่มุมมองเริ่มต้น"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              มุมมองเริ่มต้น
            </button>
            <button
              type="button"
              onClick={() => {
                setPreset('top');
                setPresetVersion((v) => v + 1);
              }}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
              title="มุมมองภาพรวมด้านบน"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              มุมสูง
            </button>
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                autoRotate
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
              title="หมุนชมเมืองอัตโนมัติ"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
              หมุนอัตโนมัติ
            </button>
            {!observeMode && (
              <button
                type="button"
                onClick={onToggleZoneLabels}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  showZoneLabels
                    ? 'bg-green-50 text-green-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
                title="แสดง/ซ่อนป้ายชื่อโซนในเมือง"
              >
                {showZoneLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                ป้ายโซน
              </button>
            )}
            {showReplayButton && onReplayBuild && (
              <button
                type="button"
                onClick={onReplayBuild}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  isExplosion
                    ? 'bg-red-50 text-red-700 hover:bg-red-100'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                {isExplosion ? (
                  <>
                    <Flame className="h-3.5 w-3.5" />
                    เล่นฉากระเบิดซ้ำ
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    เล่นฉากจำลองซ้ำ
                  </>
                )}
              </button>
            )}
          </div>
          <div className="hidden rounded-lg border border-slate-200 bg-white/85 px-3 py-1.5 text-[11px] text-slate-600 shadow-sm backdrop-blur-md xl:block">
            ลากซ้าย: หมุนกล้อง • ลูกกลิ้ง: ซูม • ลากขวา: เลื่อนมุมมอง
          </div>
        </div>
      )}
    </div>
  );
};
