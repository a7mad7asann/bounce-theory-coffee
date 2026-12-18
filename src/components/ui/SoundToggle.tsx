import { useEffect, useRef, useState } from "react";

export default function SoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        ctxRef.current?.close();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const toggleSound = () => {
    if (!enabled) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = ctxRef.current ?? new AudioCtx();
      ctxRef.current = ctx;

      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      // Warm subtle harmonic drone (off by default)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(174.61, ctx.currentTime); // F3 warm tone
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.018, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      oscRef.current = osc;
      gainRef.current = gain;
      setEnabled(true);
    } else {
      if (gainRef.current && ctxRef.current) {
        const now = ctxRef.current.currentTime;
        gainRef.current.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
      window.setTimeout(() => {
        try {
          oscRef.current?.stop();
        } catch {
          // Ignore already stopped
        }
        oscRef.current = null;
      }, 360);
      setEnabled(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={enabled}
      aria-label={enabled ? "إيقاف الصوت المحيط" : "تشغيل الصوت المحيط"}
      className="inline-flex items-center gap-2 rounded-sm border border-[#AC5725]/40 bg-[#43200E]/70 px-3 py-1.5 text-xs text-[#FFF5E7] backdrop-blur-sm transition-colors hover:border-[#F2C66D]"
    >
      <span
        className={`h-2 w-2 rounded-full transition-colors ${
          enabled ? "bg-[#F2C66D]" : "bg-[#D9A88A]/40"
        }`}
        aria-hidden="true"
      />
      <span>{enabled ? "الصوت: مُفعَّل" : "الصوت: صامت"}</span>
    </button>
  );
}
