import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AnimatedTechWrapperProps {
  visible: boolean;
  buildOrder?: number;
  buildTrigger?: number;
  ringPosition?: [number, number, number];
  ringRadius?: number;
  ringColor?: string;
  children: React.ReactNode;
}

/**
 * แอนิเมชันการก่อสร้างแบบยืดหยุ่น (Spring Rise + Glowing Ring)
 * ทำให้ผู้เล่นเห็นการเปลี่ยนแปลงของเมือง 3D อย่างมีชีวิตชีวาเมื่อเทคโนโลยีถูกติดตั้ง
 */
export const AnimatedTechWrapper: React.FC<AnimatedTechWrapperProps> = ({
  visible,
  buildOrder = 0,
  buildTrigger = 0,
  ringPosition,
  ringRadius = 1.6,
  ringColor = '#38bdf8',
  children,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(visible ? 0.001 : 0);
  const lastTriggerRef = useRef(buildTrigger);
  const delayRef = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (buildTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = buildTrigger;
      if (visible) {
        progressRef.current = 0.001;
        delayRef.current = Math.min(buildOrder * 0.14, 2.2);
      }
    }

    if (!visible) {
      progressRef.current = Math.max(0, progressRef.current - delta * 4);
    } else if (delayRef.current > 0) {
      delayRef.current = Math.max(0, delayRef.current - delta);
    } else {
      progressRef.current = Math.min(1, progressRef.current + delta * 2.1);
    }

    const p = progressRef.current;
    if (groupRef.current) {
      if (p <= 0.001) {
        groupRef.current.visible = false;
      } else {
        groupRef.current.visible = true;
        // Smooth ease-out-back overshoot curve
        const c1 = 1.5;
        const c3 = c1 + 1;
        const eased = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
        const s = Math.max(0.01, eased);
        groupRef.current.scale.set(s, s, s);
      }
    }

    if (ringRef.current) {
      const showRing = visible && p > 0.05 && p < 0.96;
      ringRef.current.visible = showRing;
      if (showRing) {
        const ringScale = 0.6 + p * 1.1;
        ringRef.current.scale.set(ringScale, ringScale, 1);
        const mat = ringRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.75;
      }
    }
  });

  return (
    <>
      <group ref={groupRef} visible={visible}>
        {children}
      </group>
      {ringPosition && (
        <mesh
          ref={ringRef}
          position={[ringPosition[0], ringPosition[1] + 0.08, ringPosition[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[ringRadius * 0.78, ringRadius, 32]} />
          <meshBasicMaterial color={ringColor} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      )}
    </>
  );
};
