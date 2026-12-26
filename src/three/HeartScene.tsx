import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createHeartGeometry } from "./heartGeometry";

type SceneProps = {
  /** Increments every time we want a burst of hearts (e.g. on "Yes") */
  burst: number;
  /** How nervous the big heart is — beats faster as "No" gets chased */
  nerves: number;
  /** Show the big hero heart behind the card */
  showHero: boolean;
};

const PALETTE = ["#f2557a", "#ff8fab", "#ffb3c6", "#d63a62", "#ffc2a8", "#ff6f91"];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/* ---------------- Floating background hearts ---------------- */
function FloatingHearts({ geometry, count = 46 }: { geometry: THREE.BufferGeometry; count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const { viewport } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const hearts = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: rand(-1, 1),
        y: rand(-1, 1),
        z: rand(-6, -1.5),
        speed: rand(0.15, 0.45),
        scale: rand(0.12, 0.38),
        spin: rand(-0.6, 0.6),
        sway: rand(0.4, 1.2),
        phase: rand(0, Math.PI * 2),
      })),
    [count],
  );

  useEffect(() => {
    const c = new THREE.Color();
    hearts.forEach((_, i) => mesh.current.setColorAt(i, c.set(PALETTE[i % PALETTE.length])));
    mesh.current.instanceColor!.needsUpdate = true;
  }, [hearts]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const w = viewport.width * 0.75;
    const h = viewport.height * 0.75;
    hearts.forEach((p, i) => {
      p.y += p.speed * dt * 0.25;
      if (p.y > 1.2) p.y = -1.2;
      const depthScale = 1 + Math.abs(p.z) * 0.35; // further hearts spread wider
      dummy.position.set(
        p.x * w * depthScale + Math.sin(t * p.sway + p.phase) * 0.3,
        p.y * h * depthScale,
        p.z,
      );
      dummy.rotation.set(Math.sin(t * 0.5 + p.phase) * 0.3, t * p.spin + p.phase, Math.sin(t * 0.3 + p.phase) * 0.2);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]}>
      <meshPhysicalMaterial roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} transparent opacity={0.85} />
    </instancedMesh>
  );
}

/* ---------------- Burst of hearts on "Yes" ---------------- */
function HeartBurst({ geometry, trigger, count = 80 }: { geometry: THREE.BufferGeometry; trigger: number; count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const life = useRef(99);
  const parts = useMemo(
    () => Array.from({ length: count }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), s: 0, spin: 0 })),
    [count],
  );

  useEffect(() => {
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) mesh.current.setColorAt(i, c.set(PALETTE[(i * 7) % PALETTE.length]));
    mesh.current.instanceColor!.needsUpdate = true;
  }, [count]);

  useEffect(() => {
    if (!trigger) return;
    life.current = 0;
    parts.forEach((pt) => {
      pt.p.set(0, 0, 0.5);
      const a = rand(0, Math.PI * 2);
      const e = rand(-0.4, 1);
      const sp = rand(3, 7.5);
      pt.v.set(Math.cos(a) * sp * 0.8, Math.sin(e + 0.6) * sp, rand(-1, 2));
      pt.r.set(rand(0, 6), rand(0, 6), rand(0, 6));
      pt.s = rand(0.12, 0.3);
      pt.spin = rand(-6, 6);
    });
  }, [trigger, parts]);

  useFrame((_, dt) => {
    life.current += dt;
    const L = life.current;
    const fade = L > 3 ? 0 : 1 - Math.max(0, L - 2) ; // linger, then shrink out
    parts.forEach((pt, i) => {
      if (L < 3) {
        pt.v.y -= 4.5 * dt; // gravity
        pt.v.multiplyScalar(1 - 0.6 * dt); // air drag
        pt.p.addScaledVector(pt.v, dt);
        pt.r.y += pt.spin * dt;
        pt.r.x += pt.spin * 0.5 * dt;
      }
      dummy.position.copy(pt.p);
      dummy.rotation.copy(pt.r);
      dummy.scale.setScalar(pt.s * Math.max(0, fade) * Math.min(1, L * 8));
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshPhysicalMaterial roughness={0.2} clearcoat={1} metalness={0.05} />
    </instancedMesh>
  );
}

/* ---------------- Big glossy hero heart ---------------- */
function HeroHeart({ geometry, nerves, visible }: { geometry: THREE.BufferGeometry; nerves: number; visible: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  const shown = useRef(0);
  const beatClock = useRef(0);

  useFrame((state, dt) => {
    shown.current = THREE.MathUtils.damp(shown.current, visible ? 1 : 0, 3, dt);
    const rate = 1.1 + nerves * 0.45; // beats per second, faster as nerves rise
    beatClock.current += dt * rate;
    const ph = beatClock.current % 1;
    // double "lub-dub" pulse
    const beat = Math.exp(-((ph - 0.1) ** 2) / 0.003) * 0.08 + Math.exp(-((ph - 0.3) ** 2) / 0.003) * 0.05;
    const s = (2.4 + beat * 2.4) * shown.current;
    ref.current.scale.setScalar(Math.max(0.0001, s));
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = Math.sin(t * 0.6) * 0.45 + state.pointer.x * 0.4;
    ref.current.rotation.x = Math.sin(t * 0.4) * 0.1 - state.pointer.y * 0.25;
    ref.current.position.y = 0.4 + Math.sin(t * 0.9) * 0.08;
  });

  return (
    <mesh ref={ref} geometry={geometry} position={[0, 0.4, -1]}>
      <meshPhysicalMaterial
        color="#f2557a"
        roughness={0.18}
        clearcoat={1}
        clearcoatRoughness={0.08}
        sheen={1}
        sheenColor="#ffd0dc"
        emissive="#7a0f2c"
        emissiveIntensity={0.25}
      />
    </mesh>
  );
}

/* Gentle camera parallax that follows the pointer */
function Rig() {
  useFrame((state, dt) => {
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, state.pointer.x * 0.4, 2, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, state.pointer.y * 0.3, 2, dt);
    cam.lookAt(0, 0, -2);
  });
  return null;
}

export default function HeartScene({ burst, nerves, showHero }: SceneProps) {
  const geometry = useMemo(createHeartGeometry, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <Canvas
      className="scene"
      eventSource={document.getElementById("root")!}
      eventPrefix="client"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff3ee" />
      <directionalLight position={[-5, -2, 3]} intensity={0.9} color="#ff9fb5" />
      <pointLight position={[0, 0, 3]} intensity={6} color="#ffd6e0" distance={10} />

      <FloatingHearts geometry={geometry} />
      <HeroHeart geometry={geometry} nerves={nerves} visible={showHero} />
      <HeartBurst geometry={geometry} trigger={burst} />
      <Sparkles count={70} scale={[12, 8, 4]} size={3} speed={0.35} color="#ff9fb5" opacity={0.7} />
      <Rig />
    </Canvas>
  );
}
