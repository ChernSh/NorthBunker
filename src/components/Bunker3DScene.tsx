import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Sparkles, Float } from '@react-three/drei';
import * as THREE from 'three';

interface WallProps {
  zPos: number;
  color: string;
  isBroken: boolean;
  isCurrent: boolean;
}

// Окрема 3D-стіна, яка розлітається на уламки при зламі
const BarrierWall: React.FC<WallProps> = ({ zPos, color, isBroken, isCurrent }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Генеруємо 12 блоків-уламків для кожної стіни
  const chunks = useMemo(() => {
    const items = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = 0; y < 4; y++) {
        items.push({
          id: `${x}-${y}`,
          initX: x * 0.95,
          initY: y * 0.65 + 0.35,
          initZ: zPos,
          velX: (Math.random() - 0.5) * 4,
          velY: Math.random() * 3 + 1,
          velZ: (Math.random() - 0.2) * 4,
          rotSpeed: (Math.random() - 0.5) * 6,
        });
      }
    }
    return items;
  }, []);

  const progressRef = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (isBroken && progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + delta * 1.4);
      const t = progressRef.current;

      groupRef.current.children.forEach((child, idx) => {
        const c = chunks[idx];
        if (!c) return;
        child.position.x = c.initX + c.velX * t;
        child.position.y = Math.max(-0.5, c.initY + c.velY * t - 4.5 * t * t);
        child.position.z = c.initZ + c.velZ * t;
        child.rotation.x += c.rotSpeed * delta;
        child.rotation.y += c.rotSpeed * delta;
        const scale = Math.max(0, 1 - t * 0.9);
        child.scale.set(scale, scale, scale);
      });
    } else if (!isBroken) {
      progressRef.current = 0;
      groupRef.current.children.forEach((child, idx) => {
        const c = chunks[idx];
        if (!c) return;
        child.position.set(c.initX, c.initY, c.initZ);
        child.rotation.set(0, 0, 0);
        child.scale.set(1, 1, 1);
      });
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, zPos]}>
      {chunks.map((c) => (
        <mesh key={c.id} position={[c.initX, c.initY, c.initZ]} castShadow>
          <boxGeometry args={[0.9, 0.6, 0.25]} />
          <meshStandardMaterial
            color={color}
            emissive={isCurrent && !isBroken ? color : '#000000'}
            emissiveIntensity={isCurrent && !isBroken ? 0.45 : 0.1}
            roughness={0.3}
            metalness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
};

// Головний 3D-сейф у кінці бункера
const SafeModel: React.FC<{ isUnlocked: boolean }> = ({ isUnlocked }) => {
  return (
    <Float speed={isUnlocked ? 2 : 0} rotationIntensity={0.1} floatIntensity={isUnlocked ? 0.3 : 0}>
      <group position={[0, 1.3, -5.5]}>
        {/* Корпус сейфа */}
        <mesh castShadow>
          <boxGeometry args={[2.2, 2.4, 1.6]} />
          <meshStandardMaterial
            color={isUnlocked ? '#f59e0b' : '#334155'}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        {/* Дверцята */}
        <mesh position={[0, 0, 0.82]}>
          <boxGeometry args={[1.8, 2.0, 0.1]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Кодове колесо / замок */}
        <mesh position={[0.35, 0, 0.92]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.12, 16]} />
          <meshStandardMaterial
            color={isUnlocked ? '#10b981' : '#fbbf24'}
            emissive={isUnlocked ? '#10b981' : '#f59e0b'}
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>
    </Float>
  );
};

interface Bunker3DSceneProps {
  stage: number; // 0..6
  justBrokenWall?: number | null; // 1..5
}

export const Bunker3DScene: React.FC<Bunker3DSceneProps> = ({ stage }) => {
  const walls = [
    { id: 1, z: 2.5, color: '#d97706' },  // Шлюз 1 (Бурштин)
    { id: 2, z: 0.8, color: '#ef4444' },  // Лазер 2 (Червоний)
    { id: 3, z: -0.9, color: '#a855f7' }, // Акустика 3 (Фіолетовий)
    { id: 4, z: -2.5, color: '#06b6d4' }, // Сніг/Міни 4 (Блакитний)
    { id: 5, z: -4.1, color: '#64748b' }, // Бетонна стіна 5 (Сірий)
  ];

  // Камера плавно під'їжджає ближче до сейфа з кожним етапом
  const cameraZ = Math.max(-1.2, 6.2 - stage * 1.1);

  return (
    <div className="w-full h-56 sm:h-64 bg-slate-950 border-2 border-slate-700 relative overflow-hidden">
      <div className="absolute top-2 left-3 z-10 text-[11px] text-slate-400 bg-slate-900/80 px-2 py-0.5 border border-slate-700 pointer-events-none">
        3D-СКАНЕР БУНКЕРА (покрути мишкою)
      </div>

      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[2.4, 2.8, cameraZ]} fov={50} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.2}
          target={[0, 1.1, -3.5]}
        />

        <ambientLight intensity={0.6} />
        <pointLight position={[0, 4, 2]} intensity={1.5} color="#38bdf8" />
        <pointLight position={[0, 3, -5]} intensity={2} color="#fbbf24" />

        {/* Сніжинки/іскри в повітрі */}
        <Sparkles count={45} scale={[8, 4, 12]} size={3} speed={0.4} color="#bae6fd" />

        {/* Підлога коридору */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
          <planeGeometry args={[6, 14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.2} />
        </mesh>

        {/* Бічні напрямні тунелю */}
        <mesh position={[-2.2, 1.2, -1]}>
          <boxGeometry args={[0.2, 2.4, 13]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.35} />
        </mesh>
        <mesh position={[2.2, 1.2, -1]}>
          <boxGeometry args={[0.2, 2.4, 13]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.35} />
        </mesh>

        {/* 5 стін захисту */}
        {walls.map((w) => (
          <BarrierWall
            key={w.id}
            zPos={w.z}
            color={w.color}
            isBroken={stage > w.id}
            isCurrent={stage === w.id}
          />
        ))}

        {/* Сейф у глибині */}
        <SafeModel isUnlocked={stage >= 6} />
      </Canvas>
    </div>
  );
};