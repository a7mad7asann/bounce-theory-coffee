import { Canvas, useThree } from "@react-three/fiber";
import { useInView } from "framer-motion";
import { useRef } from "react";
import Pouch from "./Pouch";

function FittedPouch() {
  const { width, height } = useThree((state) => state.viewport);
  return <Pouch scale={Math.min(width / 2, height / 3.1)} />;
}

export default function Hero3D() {
  const holder = useRef<HTMLDivElement>(null);
  const visible = useInView(holder);
  return (
    <div ref={holder} className="absolute inset-0 drop-shadow-xl" role="img" aria-label="عبوة قهوة سُكون 250 جرام">
      <Canvas
        frameloop={visible ? "always" : "demand"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[-3, 4, 5]} intensity={2.1} color="#fff4df" />
        <directionalLight position={[4, 1, 3]} intensity={1.3} />
        <FittedPouch />
      </Canvas>
    </div>
  );
}
