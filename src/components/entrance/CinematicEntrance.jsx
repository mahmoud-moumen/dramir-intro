import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, SkipForward } from "lucide-react";
import StreetScene from "./StreetScene";
import InteriorScene from "./InteriorScene";
import { useI18n } from "@/i18n/I18nProvider";

const SEEN_KEY = "anp_intro_seen";
const clamp = (v) => Math.min(1, Math.max(0, v));
const between = (v, a, b) => clamp((v - a) / (b - a));

export default function CinematicEntrance() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState("pending"); // pending | play | leave | done
  const [p, setP] = useState(0);
  const pRef = useRef(0);
  const lastInput = useRef(0);
  const finished = useRef(false);
  const velocity = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    lastInput.current = Date.now();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase("play");
  }, []);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    // sessionStorage disabled — intro plays on every visit
    setPhase("leave");
    window.setTimeout(() => setPhase("done"), 720);
  }, []);

  const skipToEnd = useCallback(() => {
    if (finished.current) return;
    const tick = () => {
      const next = clamp(pRef.current + 0.022);
      pRef.current = next;
      setP(next);
      if (next >= 1) { finish(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [finish]);

  const advance = useCallback(
    (delta) => {
      lastInput.current = Date.now();
      velocity.current = Math.max(-0.035, Math.min(velocity.current + delta * 0.35, 0.035));
      if (rafRef.current) return;
      const tick = () => {
        velocity.current *= 0.85;
        const next = clamp(pRef.current + velocity.current);
        pRef.current = next;
        setP(next);
        if (next >= 1) { finish(); rafRef.current = null; return; }
        if (velocity.current < 0.0003) { rafRef.current = null; return; }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [finish],
  );

  useEffect(() => {
    if (phase !== "play") return;
    if (reduced) {
      const id = window.setTimeout(finish, 2200);
      return () => window.clearTimeout(id);
    }

    const onWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY / 1250 + (e.deltaY > 0 ? 0.005 : -0.005);
      advance(delta);
    };
    const onKey = (e) => {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        advance(0.06);
      }
      if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        advance(-0.06);
      }
    };
    let startY = null;
    const onTouchStart = (e) => {
      startY = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      if (startY === null) return;
      const dy = startY - e.touches[0].clientY;
      if (Math.abs(dy) > 6) {
        startY = e.touches[0].clientY;
        advance(dy / 950);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      document.body.style.overflow = prevOverflow;
    };
  }, [phase, reduced, advance, finish]);

  if (phase === "done") return null;

  if (phase === "pending") {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B0807]">
        <span className="text-[0.9rem] font-semibold text-white/45">{t("entrance.loading")}</span>
      </div>
    );
  }

  const push = reduced ? 0 : between(p, 0.1, 0.56);
  const doorOpen = reduced ? 1 : between(p, 0.48, 0.68);
  const interiorIn = reduced ? 0 : between(p, 0.62, 0.8);
  const wash = reduced ? 1 : between(p, 0.9, 1);

  return (
    <motion.div
      className="fixed inset-0 z-[70] overflow-hidden"
      animate={{ opacity: phase === "leave" ? 0 : 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <StreetScene push={push} doorOpen={doorOpen} />

      {/* street lamp — outside StreetScene so InteriorScene covers it naturally */}
      <motion.svg
        viewBox="0 0 160 260"
        width="160"
        height="260"
        className="absolute"
        style={{
          left: "2%",
          bottom: "26%",
          y: push * 26,
          scale: 1 + push * 0.08,
          transformOrigin: "bottom center",
          overflow: "visible",
          opacity: 1 - interiorIn,
          pointerEvents: "none",
        }}
      >
        <defs>
          <radialGradient id="coneGrad" cx="106" cy="71" r="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#FFE580" stopOpacity="0.55" />
            <stop offset="45%"  stopColor="#FFD060" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFB830" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="groundGrad" cx="106" cy="251" rx="110" ry="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#FFD878" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFD878" stopOpacity="0" />
          </radialGradient>
          <filter id="coneBlur"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <rect x="49" y="80" width="5" height="180" rx="2" style={{ fill: "#4A3828" }} />
        <path d="M54,90 Q80,88 104,72" stroke="#4A3828" strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x="96" y="62" width="20" height="9" rx="3" fill="#3A2A1A" />
        <rect x="99" y="69" width="14" height="4" rx="2" fill="#FFF8C0" className="animate-lamp-flicker" style={{ filter: "drop-shadow(0 0 6px rgba(255,240,140,1))" }} />
        <polygon points="106,71 -20,251 232,251" fill="url(#coneGrad)" filter="url(#coneBlur)" className="animate-lamp-flicker" opacity="0.9" />
        <ellipse cx="106" cy="251" rx="110" ry="10" fill="url(#groundGrad)" filter="url(#coneBlur)" className="animate-lamp-flicker" />
      </motion.svg>

      <InteriorScene enter={interiorIn} />

      {/* light wash into the home screen */}
      <div className="pointer-events-none absolute inset-0 bg-white" style={{ opacity: wash }} />

      {/* vignette */}
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(110% 80% at 50% 45%, transparent 45%, rgba(4,3,3,0.72) 100%)", opacity: 1 - wash }} />

      {/* hint */}
      <motion.div
        className="absolute inset-x-0 bottom-16 flex flex-col items-center gap-2"
        animate={{ opacity: p < 0.07 ? 1 : 0 }}
        transition={{ duration: 0.35 }}
      >
        <span className="rounded-full bg-black/30 px-5 py-2 text-[0.95rem] font-bold text-white/90 backdrop-blur-sm">
          {t("entrance.hint")}
        </span>
        <motion.span
          animate={{ y: [0, 9, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
          className="text-white/80"
        >
          <ChevronDown size={30} strokeWidth={2.4} />
        </motion.span>
      </motion.div>

      {/* skip */}
      <button
        type="button"
        onClick={skipToEnd}
        className="absolute end-4 top-4 z-10 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white/12 px-4 text-[0.9rem] font-bold text-white/90 backdrop-blur-md transition hover:bg-white/22"
      >
        <SkipForward size={17} />
        {t("entrance.skip")}
      </button>


    </motion.div>
  );
}