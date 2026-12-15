import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ScrollChoreoState } from "./BeanField";

interface PouchProps {
  frontUrl?: string;
  backUrl?: string;
  sideUrl?: string;
  scrollRef?: React.MutableRefObject<ScrollChoreoState>;
  scale?: number;
  position?: [number, number, number];
  reducedMotion?: boolean;
}

function createFoilNoiseTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const n = 120 + Math.floor(Math.random() * 26);
      imgData.data[i] = n;
      imgData.data[i + 1] = n;
      imgData.data[i + 2] = n;
      imgData.data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.needsUpdate = true;
  return tex;
}

function createCurvedFaceGeometry(width: number, height: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 24, 32);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = v.y / (height * 0.5);
    const nx = v.x / (width * 0.5);
    const topPinch = ny > 0.72 ? THREE.MathUtils.smoothstep(ny, 0.72, 0.98) : 0;
    const belly = Math.cos((ny + 0.12) * Math.PI * 0.45) * (1 - nx * nx * 0.45);
    v.z = (1 - topPinch * 0.9) * Math.max(0, belly) * 0.22;
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

export default function Pouch({
  frontUrl = "/assets/pouch-front-250.webp",
  backUrl = "/assets/pouch-back-250.webp",
  sideUrl = "/assets/pouch-side.webp",
  scrollRef,
  scale = 1,
  position = [0, 0, 0],
  reducedMotion = false,
}: PouchProps) {
  const groupRef = useRef<THREE.Group>(null);
  const introRef = useRef({ yOffset: reducedMotion ? 0 : -2.2, rotY: reducedMotion ? 0 : Math.PI / 2 });
  const [frontTex, backTex, sideTex] = useTexture([frontUrl, backUrl, sideUrl]);
  const foilBump = useMemo(() => createFoilNoiseTexture(), []);

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.to(introRef.current, {
        yOffset: 0,
        duration: 1.5,
        delay: 0.35,
        ease: "back.out(1.4)",
      });
      gsap.to(introRef.current, {
        rotY: 0,
        duration: 1.7,
        delay: 0.35,
        ease: "expo.out",
      });
    });
    return () => ctx.revert();
  }, [reducedMotion]);

  useMemo(() => {
    [frontTex, backTex, sideTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    });
  }, [frontTex, backTex, sideTex]);

  const faceGeo = useMemo(() => createCurvedFaceGeometry(1.68, 2.42), []);

  const frontMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: frontTex,
        bumpMap: foilBump,
        bumpScale: 0.006,
        transparent: true,
        alphaTest: 0.45,
        metalness: 0.7,
        roughness: 0.35,
        clearcoat: 0.4,
        clearcoatRoughness: 0.28,
        envMapIntensity: 1.2,
      }),
    [frontTex, foilBump]
  );

  const backMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: backTex,
        bumpMap: foilBump,
        bumpScale: 0.006,
        transparent: true,
        alphaTest: 0.45,
        metalness: 0.7,
        roughness: 0.35,
        clearcoat: 0.4,
        clearcoatRoughness: 0.28,
        envMapIntensity: 1.15,
      }),
    [backTex, foilBump]
  );

  const sideMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: sideTex,
        bumpMap: foilBump,
        bumpScale: 0.007,
        transparent: true,
        alphaTest: 0.45,
        metalness: 0.7,
        roughness: 0.35,
        clearcoat: 0.4,
        side: THREE.DoubleSide,
      }),
    [sideTex, foilBump]
  );

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;

    const t = state.clock.getElapsedTime();
    const choreo = scrollRef?.current;
    const beansPour = choreo ? choreo.beansPour : 0;
    const roastMix = choreo ? choreo.roastMix : 0;

    // Exit pouch cleanly after Beat 1 (Beans pour) and keep hidden for Beats 2-5
    const exitT =
      roastMix > 0.05 || (choreo && choreo.progress > 0.2)
        ? 1
        : THREE.MathUtils.clamp((beansPour - 0.72) / 0.28, 0, 1);
    const tiltScale = THREE.MathUtils.lerp(1, 0.78, beansPour);
    const scaleOut = THREE.MathUtils.lerp(tiltScale, 0.001, exitT);
    g.visible = exitT < 0.96;
    g.scale.setScalar(scale * scaleOut);

    // Gentle idle float (±0.06 units, 6s period) + slow rotateY (±12deg = ±0.21rad) + mouse parallax
    const mouseY = state.pointer.x * 0.2;
    const mouseX = -state.pointer.y * 0.1;
    const idleSpin = Math.sin((t * Math.PI * 2) / 9) * 0.21;
    const idleFloat = Math.sin((t * Math.PI * 2) / 6) * 0.06;

    // Beat 1: tilt 35deg (0.61 rad) to pour beans
    const pourTiltZ = beansPour * -0.61;
    const pourTiltX = beansPour * 0.24;

    g.rotation.y = THREE.MathUtils.lerp(
      g.rotation.y,
      introRef.current.rotY + idleSpin + mouseY,
      0.06
    );
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, mouseX + pourTiltX, 0.06);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, pourTiltZ, 0.06);

    g.position.x = THREE.MathUtils.lerp(
      g.position.x,
      THREE.MathUtils.lerp(position[0], -1.05, beansPour),
      0.06
    );
    g.position.y =
      position[1] +
      introRef.current.yOffset +
      idleFloat +
      THREE.MathUtils.lerp(0, -0.14, beansPour);
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh geometry={faceGeo} material={frontMat} position={[0, 0, 0.04]} castShadow />
      <mesh
        geometry={faceGeo}
        material={backMat}
        position={[0, 0, -0.04]}
        rotation={[0, Math.PI, 0]}
        castShadow
      />
      <mesh position={[0.72, -0.05, 0]} rotation={[0, Math.PI / 2, 0]} material={sideMat}>
        <planeGeometry args={[0.38, 2.28]} />
      </mesh>
      <mesh position={[-0.72, -0.05, 0]} rotation={[0, -Math.PI / 2, 0]} material={sideMat}>
        <planeGeometry args={[0.38, 2.28]} />
      </mesh>
    </group>
  );
}
