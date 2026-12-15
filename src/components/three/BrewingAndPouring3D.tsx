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
    new THREE.Vector3(-0.14, 0.42, 0.08),
    new THREE.Vector3(0.08, 0.30, 0.12),
    new THREE.Vector3(0.26, 0.02, 0.16),
    new THREE.Vector3(0.36, -0.26, 0.18),
  ]);
  const tubularSegments = 36;
  const radialSegments = 14;
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 0.032, radialSegments, false);

  // Taper radius smoothly from spout (wider) to cup impact (thinner, gravity-accelerated)
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    const t = uv.getX(i); // 0 at spout .. 1 at cup
    curve.getPointAt(THREE.MathUtils.clamp(t, 0, 1), center);
    v.fromBufferAttribute(pos, i).sub(center);
    const taper = THREE.MathUtils.lerp(1.25, 0.55, t);
    v.multiplyScalar(taper).add(center);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function BrewingAndPouring3D({ scrollRef }: BrewingAndPouring3DProps) {
  const cezveRef = useRef<THREE.Group>(null);
  const cupRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const foamRingRef = useRef<THREE.Mesh>(null);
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
            // Soft fade at spout and cup entry
            float ends = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
            // Flowing liquid bands moving downward along the stream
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

  const bubbleGeo = useMemo(() => new THREE.SphereGeometry(0.032, 10, 10), []);
  const bubbleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#C78A4B"),
        roughness: 0.42,
        metalness: 0.08,
      }),
    []
  );

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        angle: (i / 18) * Math.PI * 2,
        r: 0.07 + (i % 4) * 0.07,
        speed: 1.5 + (i % 5) * 0.4,
        phase: i * 0.8,
      })),
    []
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const { brewProgress, pourProgress } = scrollRef.current;

    // Beat 4: Cezve rises cleanly; Beat 5: flips horizontally so handle is on LEFT & spout pours RIGHT
    if (cezveRef.current) {
      const visible = brewProgress > 0.02 || pourProgress > 0.02;
      cezveRef.current.visible = visible;
      if (visible) {
        const riseY = THREE.MathUtils.lerp(-2.2, -0.05, Math.min(1, brewProgress * 1.45));
        const pourScale = THREE.MathUtils.lerp(1, 0.82, pourProgress);
        cezveRef.current.scale.setScalar(pourScale);
        cezveRef.current.position.set(
          THREE.MathUtils.lerp(0, -0.44, pourProgress) + state.pointer.x * 0.05,
          THREE.MathUtils.lerp(riseY, 0.28, pourProgress) + state.pointer.y * 0.03,
          0
        );
        cezveRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.48, pourProgress);
        cezveRef.current.rotation.y = Math.sin(t * 0.55) * 0.05;
      }
    }

    // Foam bubbles growing & rising at cezve rim during Brewing
    if (bubblesRef.current) {
      const active = brewProgress > 0.16 && pourProgress < 0.35;
      bubblesRef.current.visible = active;
      if (active) {
        for (let i = 0; i < bubbleSeeds.length; i++) {
          const b = bubbleSeeds[i];
          const bob = Math.sin(t * b.speed + b.phase) * 0.03;
          dummy.position.set(
            Math.cos(b.angle) * b.r + 0.08,
            0.2 + bob + brewProgress * 0.08,
            Math.sin(b.angle) * b.r * 0.35 + 0.06
          );
          const sc = (0.65 + Math.sin(t * 3 + b.phase) * 0.35) * Math.min(1, brewProgress * 1.3);
          dummy.scale.setScalar(Math.max(0.12, sc));
          dummy.updateMatrix();
          bubblesRef.current.setMatrixAt(i, dummy.matrix);
        }
        bubblesRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Beat 5: Cup rises beside cezve, clear of right-side card
    if (cupRef.current) {
      const cupVisible = pourProgress > 0.02;
      cupRef.current.visible = cupVisible;
      if (cupVisible) {
        const cupY = THREE.MathUtils.lerp(-2.1, -0.58, Math.min(1, pourProgress * 1.5));
        cupRef.current.position.set(0.4, cupY, 0.16);
      }
    }

    if (streamRef.current) {
      const streaming = pourProgress > 0.05;
      streamRef.current.visible = streaming;
      if (streaming) {
        streamMat.uniforms.uTime.value = t;
        streamMat.uniforms.uProgress.value = THREE.MathUtils.smoothstep(pourProgress, 0.05, 0.25);
      }
    }

    if (foamRingRef.current) {
      const ringActive = pourProgress > 0.14;
      foamRingRef.current.visible = ringActive;
      if (ringActive) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 7.0);
        const grow = THREE.MathUtils.clamp((pourProgress - 0.14) / 0.5, 0.2, 1);
        foamRingRef.current.scale.set(grow * pulse, grow * pulse, 1);
      }
    }
  });

  return (
    <group>
      {/* Cezve flipped horizontally (scale X = -1) so handle is on the left and pouring lip faces the cup on the right */}
      <group ref={cezveRef} visible={false}>
        <mesh scale={[-1, 1, 1]}>
          <planeGeometry args={[2.3, 2.3]} />
          <meshBasicMaterial map={cezveTex} transparent alphaTest={0.08} side={THREE.DoubleSide} />
        </mesh>
        <instancedMesh ref={bubblesRef} args={[bubbleGeo, bubbleMat, bubbleSeeds.length]} />
      </group>

      {/* Tapered Glossy Coffee Pour Stream */}
      <mesh ref={streamRef} geometry={streamGeo} material={streamMat} visible={false} />

      {/* Cup Side Sprite + Subtle Impact Crema Ripple */}
      <group ref={cupRef} visible={false} scale={0.92}>
        <mesh>
          <planeGeometry args={[1.95, 1.95]} />
          <meshBasicMaterial map={cupSideTex} transparent alphaTest={0.08} />
        </mesh>
        <mesh
          ref={foamRingRef}
          position={[-0.06, 0.36, 0.04]}
          rotation={[-Math.PI / 2.5, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.04, 0.16, 28]} />
          <meshStandardMaterial
            color="#D9A88A"
            transparent
            opacity={0.45}
            roughness={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}
