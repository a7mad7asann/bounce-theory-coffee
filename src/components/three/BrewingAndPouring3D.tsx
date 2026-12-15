import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ScrollChoreoState } from "./BeanField";

interface BrewingAndPouring3DProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
}

function createTaperedPourGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 0.38, 0.08),
    new THREE.Vector3(0.09, 0.28, 0.12),
    new THREE.Vector3(0.26, 0.02, 0.16),
    new THREE.Vector3(0.35, -0.25, 0.18),
  ]);
  const geo = new THREE.TubeGeometry(curve, 36, 0.03, 14, false);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    const t = uv.getX(i);
    curve.getPointAt(THREE.MathUtils.clamp(t, 0, 1), center);
    v.fromBufferAttribute(pos, i).sub(center);
    const taper = THREE.MathUtils.lerp(1.25, 0.5, t);
    v.multiplyScalar(taper).add(center);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function BrewingAndPouring3D({ scrollRef }: BrewingAndPouring3DProps) {
  const cezveRef = useRef<THREE.Group>(null);
  const cezveMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const cupRef = useRef<THREE.Group>(null);
  const cupMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const foamRingRef = useRef<THREE.Mesh>(null);
  const splashRingRef = useRef<THREE.Mesh>(null);
  const bubblesRef = useRef<THREE.InstancedMesh>(null);

  const [cezveTex, cupSideTex] = useTexture(["/assets/cezve.png", "/assets/cup-side.png"]);

  useMemo(() => {
    [cezveTex, cupSideTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    });
  }, [cezveTex, cupSideTex]);

  const streamGeo = useMemo(() => createTaperedPourGeometry(), []);

  const streamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uProgress;
          varying vec2 vUv;
          varying vec3 vNormal;
          void main() {
            float ends = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
            float flow = 0.5 + 0.5 * sin(vUv.x * 24.0 - uTime * 13.0);
            float fresnel = pow(1.0 - abs(vNormal.z), 1.6);
            vec3 espresso = vec3(0.24, 0.11, 0.05);
            vec3 crema = vec3(0.76, 0.49, 0.24);
            vec3 highlight = vec3(0.95, 0.78, 0.48);
            vec3 col = mix(espresso, crema, flow * 0.55 + 0.2);
            col = mix(col, highlight, fresnel * 0.55);
            gl_FragColor = vec4(col, ends * uProgress * 0.96);
          }
        `,
      }),
    []
  );

  // Organic foam blobs (randomized radii, positions, drift & colors)
  const bubbleGeo = useMemo(() => new THREE.SphereGeometry(0.028, 10, 10), []);
  const bubbleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#C78A4B"),
        transparent: true,
        opacity: 0.88,
        roughness: 0.48,
        metalness: 0.06,
      }),
    []
  );

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const golden = i * 2.39996;
        const r = 0.02 + Math.sqrt((i + 0.5) / 26) * 0.24;
        return {
          x: Math.cos(golden) * r + 0.06,
          z: Math.sin(golden) * r * 0.42 + 0.06,
          baseScale: 0.55 + ((i * 37) % 100) / 85,
          speed: 1.1 + ((i * 19) % 10) * 0.18,
          phase: i * 1.17,
          driftX: (((i * 29) % 100) / 100 - 0.5) * 0.04,
        };
      }),
    []
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const { brewProgress, pourProgress } = scrollRef.current;

    const cezveFade = THREE.MathUtils.smoothstep(brewProgress, 0.02, 0.25);
    const tiltEase = THREE.MathUtils.smoothstep(pourProgress, 0.02, 0.32);

    // Beat 5: Cezve enters smoothly (-0.85 -> -0.05), Beat 6: tilts ~35deg (-0.61 rad)
    if (cezveRef.current) {
      const visible = (brewProgress > 0.01 || pourProgress > 0.01) && cezveFade > 0.01;
      cezveRef.current.visible = visible;
      if (cezveMatRef.current) {
        cezveMatRef.current.opacity = cezveFade;
      }
      if (visible) {
        const riseY = THREE.MathUtils.lerp(-0.85, -0.05, THREE.MathUtils.smoothstep(brewProgress, 0, 0.65));
        const pourScale = THREE.MathUtils.lerp(1, 0.82, tiltEase);
        cezveRef.current.scale.setScalar(pourScale);
        cezveRef.current.position.set(
          THREE.MathUtils.lerp(0, -0.44, tiltEase) + state.pointer.x * 0.05,
          THREE.MathUtils.lerp(riseY, 0.28, tiltEase) + state.pointer.y * 0.03,
          0
        );
        cezveRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.61, tiltEase);
        cezveRef.current.rotation.y = Math.sin(t * 0.55) * 0.05;
      }
    }

    // Organic foam blobs drifting & bobbing inside cezve rim
    if (bubblesRef.current) {
      const bubbleIn = THREE.MathUtils.smoothstep(brewProgress, 0.12, 0.32);
      const bubbleOut = 1 - THREE.MathUtils.smoothstep(pourProgress, 0.15, 0.35);
      const bubbleAlpha = bubbleIn * bubbleOut;
      const active = brewProgress > 0.12 && pourProgress < 0.35 && bubbleAlpha > 0.01;
      bubblesRef.current.visible = active;
      bubbleMat.opacity = 0.88 * bubbleAlpha;
      if (active) {
        for (let i = 0; i < bubbleSeeds.length; i++) {
          const b = bubbleSeeds[i];
          const bob = Math.sin(t * b.speed + b.phase) * 0.025;
          const drift = Math.cos(t * 0.9 + b.phase) * b.driftX;
          dummy.position.set(b.x + drift, 0.19 + bob + brewProgress * 0.07, b.z);
          const sc =
            b.baseScale *
            (0.75 + Math.sin(t * 2.4 + b.phase) * 0.25) *
            Math.min(1, brewProgress * 1.35);
          dummy.scale.set(sc * 1.15, sc * 0.72, sc * 1.15);
          dummy.updateMatrix();
          bubblesRef.current.setMatrixAt(i, dummy.matrix);
        }
        bubblesRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Beat 6: Cup rises cleanly beside cezve with smooth opacity fade-in
    const cupFade = THREE.MathUtils.smoothstep(pourProgress, 0.02, 0.25);
    if (cupRef.current) {
      const cupVisible = pourProgress > 0.02 && cupFade > 0.01;
      cupRef.current.visible = cupVisible;
      if (cupMatRef.current) {
        cupMatRef.current.opacity = cupFade;
      }
      if (cupVisible) {
        const cupY = THREE.MathUtils.lerp(-1.5, -0.58, tiltEase);
        cupRef.current.position.set(0.4, cupY, 0.16);
      }
    }

    if (streamRef.current) {
      const streamAlpha =
        THREE.MathUtils.smoothstep(pourProgress, 0.18, 0.32) *
        (1 - THREE.MathUtils.smoothstep(pourProgress, 0.8, 0.92));
      const streaming = pourProgress > 0.18 && pourProgress < 0.94 && streamAlpha > 0.01;
      streamRef.current.visible = streaming;
      if (streaming) {
        streamMat.uniforms.uTime.value = t;
        streamMat.uniforms.uProgress.value = streamAlpha;
      }
    }

    // Dual rising splash / crema ripples on coffee surface as stream lands
    const rippleFade = THREE.MathUtils.smoothstep(pourProgress, 0.22, 0.4);
    if (foamRingRef.current) {
      const ringActive = pourProgress > 0.22 && rippleFade > 0.01;
      foamRingRef.current.visible = ringActive;
      if (ringActive) {
        const ripple = (t * 0.9) % 1;
        const sc = 0.35 + ripple * 0.85;
        foamRingRef.current.scale.set(sc, sc, 1);
        (foamRingRef.current.material as THREE.MeshStandardMaterial).opacity = 0.42 * rippleFade;
      }
    }
    if (splashRingRef.current) {
      const ringActive = pourProgress > 0.22 && rippleFade > 0.01;
      splashRingRef.current.visible = ringActive;
      if (ringActive) {
        const ripple2 = (t * 0.9 + 0.5) % 1;
        const sc2 = 0.25 + ripple2 * 0.95;
        splashRingRef.current.scale.set(sc2, sc2, 1);
        (splashRingRef.current.material as THREE.MeshStandardMaterial).opacity = 0.32 * rippleFade;
      }
    }
  });

  return (
    <group>
      <group ref={cezveRef} visible={false}>
        <mesh scale={[-1, 1, 1]}>
          <planeGeometry args={[2.3, 2.3]} />
          <meshBasicMaterial
            ref={cezveMatRef}
            map={cezveTex}
            transparent
            alphaTest={0.01}
            side={THREE.DoubleSide}
          />
        </mesh>
        <instancedMesh ref={bubblesRef} args={[bubbleGeo, bubbleMat, bubbleSeeds.length]} />
      </group>

      <mesh ref={streamRef} geometry={streamGeo} material={streamMat} visible={false} />

      <group ref={cupRef} visible={false} scale={0.92}>
        <mesh>
          <planeGeometry args={[1.95, 1.95]} />
          <meshBasicMaterial
            ref={cupMatRef}
            map={cupSideTex}
            transparent
            alphaTest={0.01}
          />
        </mesh>
        <mesh
          ref={foamRingRef}
          position={[-0.06, 0.36, 0.04]}
          rotation={[-Math.PI / 2.5, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.04, 0.14, 28]} />
          <meshStandardMaterial
            color="#E5BEA2"
            transparent
            opacity={0.42}
            roughness={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          ref={splashRingRef}
          position={[-0.06, 0.36, 0.04]}
          rotation={[-Math.PI / 2.5, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.03, 0.1, 28]} />
          <meshStandardMaterial
            color="#F2C66D"
            transparent
            opacity={0.32}
            roughness={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}
