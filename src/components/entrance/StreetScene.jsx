import { motion } from "framer-motion";
import { entryImage } from "./entryAssets";

const BOKEH = [
  { x: 6, y: 18, s: 8, o: 0.55 },
  { x: 14, y: 34, s: 4, o: 0.4 },
  { x: 22, y: 12, s: 12, o: 0.3 },
  { x: 31, y: 27, s: 5, o: 0.5 },
  { x: 40, y: 8, s: 9, o: 0.28 },
  { x: 58, y: 14, s: 6, o: 0.42 },
  { x: 67, y: 30, s: 11, o: 0.3 },
  { x: 76, y: 10, s: 5, o: 0.5 },
  { x: 84, y: 24, s: 8, o: 0.36 },
  { x: 92, y: 15, s: 4, o: 0.45 },
  { x: 12, y: 52, s: 5, o: 0.3 },
  { x: 88, y: 48, s: 6, o: 0.32 },
];

const BUILDINGS = [
  [0, 210, 120, 190],
  [110, 250, 90, 150],
  [190, 190, 110, 210],
  [290, 240, 100, 160],
  [380, 205, 130, 195],
  [500, 255, 95, 145],
  [585, 195, 115, 205],
  [690, 235, 105, 165],
  [785, 210, 125, 190],
  [900, 250, 100, 150],
  [990, 200, 120, 200],
  [1100, 240, 100, 160],
];

export default function StreetScene({ push = 0, doorOpen = 0 }) {
  const street = entryImage("street");

  if (street) {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <motion.img
          src={street}
          alt=""
          className="h-full w-full object-cover"
          style={{ scale: 1 + push * 0.85, opacity: 0.92 }}
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(6,5,8,0.55), rgba(6,5,8,0.15) 45%, rgba(6,5,8,0.8))" }} />
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "radial-gradient(130% 95% at 50% 58%, #33221A 0%, #180F0C 52%, #070506 100%)" }}
    >
      {/* sky warmth */}
      <div
        className="absolute inset-x-0 top-0 h-[55%]"
        style={{ background: "radial-gradient(55% 80% at 50% 12%, rgba(242,169,0,0.20), transparent 72%)" }}
      />

      {/* distant buildings */}
      <motion.svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        className="absolute bottom-[26%] w-full opacity-55"
        style={{ y: push * 26, scale: 1 + push * 0.08 }}
      >
        {BUILDINGS.map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="#150E0B" />
            {Array.from({ length: 5 }).map((_, r) =>
              Array.from({ length: 3 }).map((_, c) => {
                const lit = (i + r + c) % 4 === 0;
                // شباك العمارة index 2 row 1 col 1 وشباك العمارة index 7 row 3 col 0 هيflicker
                const flicker = (i === 2 && r === 1 && c === 1) || (i === 7 && r === 3 && c === 0);
                const flickerDelay = i === 2 ? "0s" : "1.7s";
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={x + 16 + c * (w / 3.4)}
                    y={y + 22 + r * (h / 6)}
                    width={w / 9}
                    height={h / 16}
                    fill={lit || flicker ? "#F2A900" : "#241812"}
                    opacity={lit ? 0.5 : 0.7}
                    className={flicker ? "animate-flicker" : undefined}
                    style={flicker ? { animationDelay: flickerDelay } : undefined}
                  />
                );
              }),
            )}
          </g>
        ))}
      </motion.svg>


      {/* street lamp — right only */}
      <div className="absolute bottom-[30%] right-[6vw] opacity-90">
        <div className="relative">
          <div
            className="h-28 w-28 rounded-full blur-2xl"
            style={{ background: "radial-gradient(circle, rgba(255,196,105,0.55), transparent 68%)" }}
          />
          <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE0B0]" />
        </div>
      </div>

      {/* ground */}
      <div
        className="absolute inset-x-0 bottom-0 h-[30%]"
        style={{ background: "linear-gradient(180deg, #1C1310 0%, #0B0807 100%)" }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[30%] opacity-70"
        style={{
          background:
            "repeating-linear-gradient(90deg, transparent 0 60px, rgba(255,255,255,0.035) 60px 62px), linear-gradient(180deg, rgba(255,190,120,0.10), transparent 60%)",
        }}
      />

      {/* bokeh */}
      {BOKEH.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-full animate-float"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: b.s,
            height: b.s,
            opacity: b.o * (1 - push * 0.5),
            background: "radial-gradient(circle, #FFD9A8, rgba(242,169,0,0.15) 70%, transparent)",
            filter: "blur(0.6px)",
            animationDelay: `${i * 0.55}s`,
            animationDuration: `${6 + (i % 5)}s`,
          }}
        />
      ))}

      {/* storefront */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="relative w-[min(84vw,420px)]"
          style={{ scale: 0.86 + push * 1.15, y: push * -26 }}
        >
          <div
            className="absolute -inset-20 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(242,169,0,0.28), transparent 62%)", opacity: 0.9 - doorOpen * 0.2 }}
          />

          <div className="relative rounded-t-[24px] rounded-b-[12px] border border-white/10 bg-gradient-to-b from-[#2A2019] to-[#171110] p-3 shadow-[0_50px_130px_-30px_rgba(0,0,0,0.95)]">
            {/* awning */}
            <div className="absolute -top-2 inset-x-4 h-1.5 rounded-full bg-gradient-to-r from-[#F26A0F] via-[#F2A900] to-[#F26A0F]" />

            {/* sign */}
            <div className="mb-2 rounded-xl bg-[#0C1310] px-3 py-2.5 text-center ring-1 ring-[#7CF0A8]/25">
              <p className="text-[0.6rem] font-semibold tracking-[0.34em] text-[#7CF0A8]/60">PHARMACY · 24H</p>
              <p
                className="mt-1 text-[0.95rem] font-extrabold leading-snug text-[#9BFFC4] sm:text-[1.1rem]"
                style={{ textShadow: "0 0 14px rgba(124,240,168,0.9), 0 0 38px rgba(124,240,168,0.5)" }}
              >
                صيدلية د. أمير ناجي
              </p>
            </div>

            {/* glass */}
            <div className="relative h-[132px] overflow-hidden rounded-lg bg-[#0B0A09] sm:h-[150px]">
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(65% 95% at 50% 85%, #FFFDF7 0%, #FFE2B8 40%, #8A5423 78%, #2A1B10 100%)",
                  opacity: 0.16 + doorOpen * 0.84,
                }}
              />
              <div className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: "linear-gradient(0deg, rgba(255,255,255,0.5), transparent)", opacity: doorOpen * 0.8 }} />

              <motion.div
                className="absolute inset-y-0 start-0 w-1/2 border-e border-white/25 bg-gradient-to-b from-white/14 to-white/5"
                style={{ x: -doorOpen * 96 }}
              >
                <span className="absolute end-2 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-white/45" />
              </motion.div>
              <motion.div
                className="absolute inset-y-0 end-0 w-1/2 border-s border-white/25 bg-gradient-to-b from-white/14 to-white/5"
                style={{ x: doorOpen * 96 }}
              >
                <span className="absolute start-2 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-white/45" />
              </motion.div>

              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: "linear-gradient(115deg, rgba(255,255,255,0.22) 0%, transparent 32%, transparent 68%, rgba(255,255,255,0.16) 100%)" }}
              />
            </div>

            {/* step */}
            <div className="mt-2 h-2 rounded-b-[6px] bg-gradient-to-b from-[#3A2A20] to-[#1B1411]" />
          </div>

          {/* stairs */}
          <div className="absolute -inset-x-2 h-3" style={{ bottom: -14, background: "#2A1C12", boxShadow: "0 3px 0 #1A1009" }} />
          <div className="absolute -inset-x-5 h-3" style={{ bottom: -28, background: "#221608", boxShadow: "0 3px 0 #120C06" }} />
          <div className="absolute -inset-x-8 h-3" style={{ bottom: -42, background: "#1A1206", boxShadow: "0 3px 0 #0E0904" }} />

          {/* light spill */}
          <div
            className="absolute inset-x-8 -bottom-14 h-24 rounded-[50%]"
            style={{
              background: "radial-gradient(50% 65% at 50% 0%, rgba(255,216,160,0.6), transparent 72%)",
              opacity: doorOpen,
              transform: `scaleY(${0.35 + doorOpen})`,
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}