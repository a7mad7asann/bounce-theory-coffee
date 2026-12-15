import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
          "react-three-drei": ["@react-three/drei"],
          "react-three-postprocessing": ["@react-three/postprocessing", "postprocessing"],
          gsap: ["gsap"],
          "framer-motion": ["framer-motion"],
        },
      },
    },
  },
});
