import { ContactShadows, Environment } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import Pouch3D from "./Pouch3D";

interface PouchPreviewCanvasProps {
  frontUrl: string;
  backUrl: string;
  sideUrl: string;
  pouchKind: "standup" | "pillow";
  fallbackImage: string;
  fallbackAlt: string;
  webglSupported: boolean;
  reducedMotion: boolean;
}

export default function PouchPreviewCanvas({
  frontUrl,
  backUrl,
  sideUrl,
  pouchKind,
  fallbackImage,
  fallbackAlt,
  webglSupported,
  reducedMotion,
}: PouchPreviewCanvasProps) {
  if (!webglSupported || reducedMotion) {
    return (
      <div className="flex h-64 w-full items-center justify-center">
        <img
          src={fallbackImage}
          alt={fallbackAlt}
          loading="lazy"
          className="h-56 w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className="h-64 w-full cursor-grab active:cursor-grabbing"
      data-cursor="drag"
      aria-label={`${fallbackAlt} — اسحب للتدوير`}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.05, 4.1], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.65} color="#FFF4E6" />
        <directionalLight position={[3, 4, 4]} intensity={1.4} color="#FFEAD0" />
        <spotLight position={[-3, 2, -2]} intensity={2.4} color="#B87333" />
        <Suspense fallback={null}>
          <Environment preset="apartment" environmentIntensity={0.6} />
          <Pouch3D
            frontUrl={frontUrl}
            backUrl={backUrl}
            sideUrl={sideUrl}
            pouchKind={pouchKind}
            scale={0.95}
            interactiveDrag
            autoRotate
          />
          <ContactShadows position={[0, -1.25, 0]} opacity={0.35} scale={3.8} blur={2} color="#2B140B" />
        </Suspense>
      </Canvas>
    </div>
  );
}
