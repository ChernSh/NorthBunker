import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeVaultSceneProps {
  unlocked: boolean;
  accentHex?: string;
}

export const ThreeVaultScene: React.FC<ThreeVaultSceneProps> = ({
  unlocked,
  accentHex = '#38bdf8',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050b14, 0.08);

    const camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.35, 5.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x94a3b8, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(new THREE.Color(accentHex), 18, 22);
    keyLight.position.set(2.5, 3, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf59e0b, 10, 18);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    const vaultGroup = new THREE.Group();
    scene.add(vaultGroup);

    const bodyGeo = new THREE.BoxGeometry(2.6, 2.6, 0.6);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.28,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    vaultGroup.add(bodyMesh);

    const ringGeos = [1.05, 0.72, 0.4].map(
      (r) => new THREE.TorusGeometry(r, 0.09, 16, 48)
    );
    const ringMat = new THREE.MeshStandardMaterial({
      color: unlocked ? 0x10b981 : 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2,
    });

    const rings = ringGeos.map((geo, idx) => {
      const mesh = new THREE.Mesh(geo, ringMat);
      mesh.position.z = 0.36 + idx * 0.06;
      vaultGroup.add(mesh);
      return mesh;
    });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      vaultGroup.rotation.y = Math.sin(t * 0.45) * 0.25;
      rings.forEach((ring, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        ring.rotation.z = unlocked ? t * 1.45 * dir : t * 0.25 * dir + i * 0.8;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      bodyGeo.dispose();
      bodyMat.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [unlocked, accentHex]);

  return (
    <div
      ref={containerRef}
      className="w-full h-60 rounded border border-cyan-500/30 bg-slate-950/85 overflow-hidden"
    />
  );
};