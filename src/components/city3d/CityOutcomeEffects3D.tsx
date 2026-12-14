import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CitizenMood, CityOutcome } from '../../types/game';

interface CityOutcomeEffects3DProps {
  outcome: CityOutcome | null;
  mood?: CitizenMood | null;
  triggerVersion: number;
}

/**
 * 1) ฉากการระเบิดของเมือง 3D (เมื่อผลกระทบเชิงลบมากกว่าเชิงบวก)
 * ประกอบด้วยลูกไฟระเบิดหลายจุด คลื่นกระแทก เศษซากปลิว ควันพิษพวยพุ่ง และแสงเพลิงวิกฤต
 */
const CityExplosionEffect: React.FC<{ triggerVersion: number }> = ({ triggerVersion }) => {
  const startTimeRef = useRef<number | null>(null);
  const lastTriggerRef = useRef(triggerVersion);
  const fireballsRef = useRef<THREE.Group>(null);
  const shockwavesRef = useRef<THREE.Group>(null);
  const debrisRef = useRef<THREE.Group>(null);
  const smokePlumesRef = useRef<THREE.Group>(null);

  const blastCenters = useMemo<[number, number, number, number][]>(
    () => [
      [0, 1.2, -1.5, 0.0],       // Central Civic Plaza
      [10.2, 1.5, -7.8, 0.25],   // Industrial Complex
      [12.5, 1.2, -1.4, 0.45],   // Energy Sector
      [-10.0, 1.5, -6.5, 0.65],  // Residential District
      [-10.0, 1.5, 5.5, 0.85],   // Hospital / South West
      [16.8, 1.4, -4.5, 1.0],    // Outer Power/Industrial
    ],
    [],
  );

  // Precomputed deterministic debris trajectories
  const debrisList = useMemo(() => {
    const items: {
      origin: [number, number, number];
      vx: number;
      vy: number;
      vz: number;
      delay: number;
      color: string;
      size: number;
    }[] = [];
    const colors = ['#f97316', '#ef4444', '#fbbf24', '#334155', '#1f2937'];
    for (let i = 0; i < 42; i++) {
      const center = blastCenters[i % blastCenters.length];
      const angle = (i * 2.39996) % (Math.PI * 2);
      const speed = 3.5 + (i % 5) * 1.45;
      items.push({
        origin: [center[0], center[1], center[2]],
        vx: Math.cos(angle) * speed,
        vy: 6.5 + (i % 6) * 1.9,
        vz: Math.sin(angle) * speed,
        delay: center[3],
        color: colors[i % colors.length],
        size: 0.26 + (i % 4) * 0.14,
      });
    }
    return items;
  }, [blastCenters]);

  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (lastTriggerRef.current !== triggerVersion || startTimeRef.current === null) {
      lastTriggerRef.current = triggerVersion;
      startTimeRef.current = now;
    }
    const elapsed = now - startTimeRef.current;

    // Fireballs pulse & re-ignite rhythmically in crisis mode
    if (fireballsRef.current) {
      fireballsRef.current.children.forEach((child, idx) => {
        const delay = blastCenters[idx][3];
        const localT = Math.max(0, elapsed - delay);
        // Primary huge blast in first 2.5s, then smoldering pulsing flames
        const primaryScale =
          localT < 2.2
            ? Math.sin(Math.min(1, localT / 2.2) * Math.PI) * 5.2 + 1.1
            : 1.5 + Math.sin(now * 4.5 + idx * 1.3) * 0.55;
        child.scale.setScalar(Math.max(0.01, primaryScale));
        child.position.y = blastCenters[idx][1] + Math.min(2.6, localT * 1.1);
      });
    }

    // Expanding shockwave rings
    if (shockwavesRef.current) {
      shockwavesRef.current.children.forEach((child, idx) => {
        const delay = blastCenters[idx][3];
        const cycle = ((Math.max(0, elapsed - delay)) % 3.2) / 3.2;
        const s = 0.5 + cycle * 9.5;
        child.scale.set(s, s, 1);
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, (1 - cycle) * 0.85);
      });
    }

    // Parabolic flying debris
    if (debrisRef.current) {
      debrisRef.current.children.forEach((child, idx) => {
        const d = debrisList[idx];
        const t = ((Math.max(0, elapsed - d.delay)) % 3.6);
        const x = d.origin[0] + d.vx * t;
        const y = Math.max(0.2, d.origin[1] + d.vy * t - 4.9 * t * t);
        const z = d.origin[2] + d.vz * t;
        child.position.set(x, y, z);
        child.rotation.set(t * 4, t * 5, t * 3);
      });
    }

    // Towering black smoke plumes
    if (smokePlumesRef.current) {
      smokePlumesRef.current.children.forEach((child, idx) => {
        const center = blastCenters[idx % blastCenters.length];
        const layer = Math.floor(idx / blastCenters.length);
        const cycle = (now * 0.35 + layer * 0.25 + idx * 0.08) % 1;
        child.position.set(
          center[0] + Math.sin(now + idx) * 1.1 * cycle,
          1.8 + cycle * 11.5,
          center[2] + Math.cos(now * 0.8 + idx) * 1.1 * cycle,
        );
        const s = 1.2 + cycle * 3.6;
        child.scale.setScalar(s);
      });
    }
  });

  return (
    <group>
      {/* Dramatic Crisis Orange-Red Point Light */}
      <pointLight position={[0, 10, 0]} intensity={3.2} distance={55} color="#ff4500" />
      <pointLight position={[12, 8, -6]} intensity={2.6} distance={40} color="#fb923c" />

      {/* Multi-point Fireball Blasts */}
      <group ref={fireballsRef}>
        {blastCenters.map(([x, y, z], i) => (
          <group key={`fb-${i}`} position={[x, y, z]}>
            <mesh>
              <icosahedronGeometry args={[1.0, 1]} />
              <meshStandardMaterial
                color="#ff5500"
                emissive="#ff2a00"
                emissiveIntensity={2.2}
                transparent
                opacity={0.92}
              />
            </mesh>
            <mesh scale={0.62}>
              <icosahedronGeometry args={[1.0, 1]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Expanding Shockwave Rings */}
      <group ref={shockwavesRef}>
        {blastCenters.map(([x, , z], i) => (
          <mesh key={`sw-${i}`} position={[x, 0.35, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.78, 1.0, 32]} />
            <meshBasicMaterial color="#fb923c" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>

      {/* Flying Debris & Embers */}
      <group ref={debrisRef}>
        {debrisList.map((d, i) => (
          <mesh key={`deb-${i}`} position={d.origin}>
            <boxGeometry args={[d.size, d.size, d.size]} />
            <meshStandardMaterial
              color={d.color}
              emissive={i % 2 === 0 ? '#f97316' : '#000000'}
              emissiveIntensity={0.9}
            />
          </mesh>
        ))}
      </group>

      {/* Towering Black Smoke Clouds */}
      <group ref={smokePlumesRef}>
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh key={`smoke-${i}`}>
            <dodecahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial color="#18181b" transparent opacity={0.76} roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * 2) ฉากเมืองสนุกสนาน น่าสนใจ (เมื่อผลกระทบเชิงบวกมากกว่าเชิงลบ)
 * ประกอบด้วยพลุเฉลิมฉลองหลากสี บอลลูนลมร้อน ชิงช้าสวรรค์แห่งอนาคต เรือชมวิว น้ำพุสายรุ้ง และผู้คนเฉลิมฉลอง
 */
const JoyfulCityCelebrationEffect: React.FC<{ fullFestival: boolean }> = ({
  fullFestival,
}) => {
  const wheelRef = useRef<THREE.Group>(null);
  const balloonsRef = useRef<THREE.Group>(null);
  const fireworksRef = useRef<THREE.Group>(null);
  const boatsRef = useRef<THREE.Group>(null);
  const crowdRef = useRef<THREE.Group>(null);

  const balloons = useMemo(
    () => [
      { x: -13, y: 10.5, z: -4, color: '#f43f5e', stripe: '#fde047', speed: 0.7 },
      { x: 5, y: 12.0, z: 5, color: '#38bdf8', stripe: '#ffffff', speed: 0.55 },
      { x: 14, y: 11.2, z: -6, color: '#a855f7', stripe: '#f472b6', speed: 0.65 },
      { x: -4, y: 13.0, z: 10, color: '#10b981', stripe: '#fef08a', speed: 0.6 },
      { x: -18, y: 11.4, z: 7, color: '#f59e0b', stripe: '#38bdf8', speed: 0.75 },
    ],
    [],
  );

  const fireworkSpecs = useMemo(
    () => [
      { x: -11, y: 14, z: -8, color: '#38bdf8', phase: 0.0 },
      { x: 0, y: 16, z: -2, color: '#fde047', phase: 0.7 },
      { x: 12, y: 15, z: 4, color: '#f472b6', phase: 1.4 },
      { x: -6, y: 15.5, z: 8, color: '#34d399', phase: 2.1 },
      { x: 9, y: 14.5, z: -10, color: '#c084fc', phase: 2.8 },
    ],
    [],
  );

  const festivalCitizens = useMemo(
    () => [
      { x: 0.2, z: -1.4, color: '#38bdf8', phase: 0.0 },
      { x: 0.9, z: -1.8, color: '#f472b6', phase: 0.6 },
      { x: 1.8, z: -1.2, color: '#fbbf24', phase: 1.2 },
      { x: -0.6, z: -0.9, color: '#34d399', phase: 1.8 },
      { x: 0.8, z: 4.5, color: '#a855f7', phase: 2.4 },
      { x: -1.6, z: 5.0, color: '#fb7185', phase: 3.0 },
      { x: 1.4, z: 6.4, color: '#22d3ee', phase: 3.6 },
      { x: -0.4, z: 7.4, color: '#facc15', phase: 4.2 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (wheelRef.current) {
      wheelRef.current.rotation.z = t * 0.45;
    }

    if (balloonsRef.current) {
      balloonsRef.current.children.forEach((child, idx) => {
        const b = balloons[idx];
        child.position.y = b.y + Math.sin(t * b.speed + idx * 1.5) * 0.85;
        child.position.x = b.x + Math.cos(t * 0.25 + idx) * 1.4;
        child.rotation.y = t * 0.3;
      });
    }

    if (fireworksRef.current) {
      fireworksRef.current.children.forEach((burstGroup, idx) => {
        const spec = fireworkSpecs[idx];
        const cycle = ((t + spec.phase) % 3.2) / 3.2;
        if (cycle < 0.25) {
          // Rising rocket phase
          const p = cycle / 0.25;
          burstGroup.position.set(spec.x, 2 + p * (spec.y - 2), spec.z);
          burstGroup.scale.setScalar(0.18);
        } else {
          // Expanding colorful star burst
          const p = (cycle - 0.25) / 0.75;
          burstGroup.position.set(spec.x, spec.y - p * p * 1.6, spec.z);
          burstGroup.scale.setScalar(0.35 + p * 3.1);
          burstGroup.rotation.y = p * 1.4;
        }
      });
    }

    if (boatsRef.current) {
      boatsRef.current.children.forEach((boat, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        const x = (((t * 2.4 * dir + idx * 16 + 22) % 44) + 44) % 44 - 22;
        boat.position.set(x, 0.06 + Math.sin(t * 3 + idx) * 0.04, 11.4 + (idx % 2 === 0 ? -0.65 : 0.7));
        boat.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      });
    }

    if (crowdRef.current) {
      crowdRef.current.children.forEach((person, idx) => {
        const c = festivalCitizens[idx];
        person.position.y = 0.08 + Math.abs(Math.sin(t * 4.5 + c.phase)) * 0.42;
        person.rotation.y = t * 1.8 + c.phase;
      });
    }
  });

  const sparkleDirs = useMemo(() => {
    const dirs: [number, number, number][] = [];
    for (let i = 0; i < 14; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 14);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      dirs.push([
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta),
      ]);
    }
    return dirs;
  }, []);

  return (
    <group>
      {/* Festive Future Ferris Wheel & Rainbow Fountain (81-100 Overjoyed Full Festival) */}
      {fullFestival && (
        <>
          <group position={[0.2, 0, 16.0]}>
            {/* A-frame Support Legs */}
            <mesh position={[-1.0, 2.2, 0]} rotation={[0, 0, -0.25]} castShadow>
              <cylinderGeometry args={[0.14, 0.18, 4.6, 8]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[1.0, 2.2, 0]} rotation={[0, 0, 0.25]} castShadow>
              <cylinderGeometry args={[0.14, 0.18, 4.6, 8]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            {/* Rotating Glowing Wheel */}
            <group ref={wheelRef} position={[0, 4.2, 0]}>
              <mesh>
                <torusGeometry args={[2.8, 0.14, 10, 32]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.1} />
              </mesh>
              <mesh>
                <torusGeometry args={[1.6, 0.08, 8, 24]} />
                <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.0} />
              </mesh>
              {/* 8 Colorful Gondolas */}
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i * Math.PI * 2) / 8;
                const colors = ['#f43f5e', '#38bdf8', '#22c55e', '#facc15', '#a855f7', '#fb923c', '#2dd4bf', '#ec4899'];
                return (
                  <group key={i} position={[Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0]}>
                    <mesh>
                      <sphereGeometry args={[0.35, 10, 10]} />
                      <meshStandardMaterial color={colors[i]} emissive={colors[i]} emissiveIntensity={0.6} />
                    </mesh>
                  </group>
                );
              })}
            </group>
          </group>

          {/* Rainbow Celebration Fountain Jet in Central Plaza */}
          <group position={[1.1, 0.45, -2.1]}>
            {[0.4, 0.9, 1.4].map((h, i) => (
              <mesh key={i} position={[0, h, 0]}>
                <torusGeometry args={[0.35 + i * 0.22, 0.06, 8, 20]} />
                <meshStandardMaterial
                  color={['#38bdf8', '#34d399', '#fde047'][i]}
                  emissive={['#0ea5e9', '#10b981', '#facc15'][i]}
                  emissiveIntensity={1.1}
                />
              </mesh>
            ))}
          </group>
        </>
      )}

      {/* Floating Colorful Hot-Air Balloons */}
      <group ref={balloonsRef}>
        {balloons.map((b, i) => (
          <group key={`bal-${i}`} position={[b.x, b.y, b.z]}>
            <mesh castShadow>
              <sphereGeometry args={[1.15, 16, 14]} />
              <meshStandardMaterial color={b.color} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0]} scale={[1.18, 0.35, 1.18]}>
              <sphereGeometry args={[1.0, 16, 10]} />
              <meshStandardMaterial color={b.stripe} roughness={0.35} />
            </mesh>
            {/* Basket */}
            <mesh position={[0, -1.65, 0]}>
              <boxGeometry args={[0.52, 0.42, 0.52]} />
              <meshStandardMaterial color="#b45309" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Animated Colorful Fireworks (81-100 Overjoyed Full Festival) */}
      {fullFestival && (
        <group ref={fireworksRef}>
          {fireworkSpecs.map((spec, idx) => (
            <group key={`fw-${idx}`} position={[spec.x, spec.y, spec.z]}>
              {sparkleDirs.map((dir, sIdx) => (
                <mesh key={sIdx} position={dir}>
                  <sphereGeometry args={[0.16, 6, 6]} />
                  <meshBasicMaterial color={sIdx % 2 === 0 ? spec.color : '#ffffff'} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* Joyful Sightseeing Boats along the Wide River */}
      <group ref={boatsRef}>
        {[0, 1, 2].map((i) => (
          <group key={`boat-${i}`}>
            <mesh castShadow>
              <boxGeometry args={[0.7, 0.28, 1.8]} />
              <meshStandardMaterial color={['#f8fafc', '#fef08a', '#bae6fd'][i]} />
            </mesh>
            <mesh position={[0, 0.3, -0.1]}>
              <boxGeometry args={[0.52, 0.34, 0.85]} />
              <meshStandardMaterial color={['#0ea5e9', '#ec4899', '#10b981'][i]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Bouncing Happy Festival Citizens in Plaza & Park */}
      <group ref={crowdRef}>
        {festivalCitizens.map((c, idx) => (
          <group key={`cit-${idx}`} position={[c.x, 0.1, c.z]}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <capsuleGeometry args={[0.14, 0.3, 4, 8]} />
              <meshStandardMaterial color={c.color} />
            </mesh>
            <mesh position={[0, 0.72, 0]} castShadow>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial color="#fde68a" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

export const CityOutcomeEffects3D: React.FC<CityOutcomeEffects3DProps> = ({
  outcome,
  mood = null,
  triggerVersion,
}) => {
  if (!outcome) return null;
  if (outcome === 'explosion' || mood === 'crying') {
    return <CityExplosionEffect triggerVersion={triggerVersion} />;
  }
  if (mood === 'bored') {
    // 41-60: Calm, subdued city with no festival celebration
    return null;
  }
  return <JoyfulCityCelebrationEffect fullFestival={mood !== 'smile'} />;
};
