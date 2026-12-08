import { motion } from "framer-motion";
import { entryImage } from "./entryAssets";

const SHELF_ROWS = [0, 1, 2, 3, 4];
const SHELF_ITEMS = [0, 1, 2, 3, 4, 5];

function Shelf({ side, enter }) {
  const dir = side === "left" ? -1 : 1;
  return (
    <motion.div
      className="absolute top-[14%] h-[62%] w-[26%]"
      style={{
        [side]: "-2%",
        transform: `perspective(900px) rotateY(${dir * -34}deg) translateZ(0)`,
        transformOrigin: side === "left" ? "left center" : "right center",
        opacity: 0.25 + enter * 0.75,
      }}
    >
      <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-b from-white/85 to-[#FFF3E6] p-2 shadow-[0_30px_80px_-40px_rgba(120,70,20,0.65)] ring-1 ring-[#F2A900]/20">
        {SHELF_ROWS.map((row) => (
          <div key={row} className="relative">
            <div className="flex items-end justify-between gap-1 px-1">
              {SHELF_ITEMS.map((i) => {
                const h = 12 + ((row * 7 + i * 5) % 16);
                return (
                  <span
                    key={i}
                    className="rounded-[3px]"
                    style={{
                      width: 9 + ((i + row) % 4) * 2,
                      height: h,
                      background: ["#FFE0B8", "#FFD0A0", "#FFF0DC", "#F7C98F", "#FFE9CC"][(row + i) % 5],
                      boxShadow: "0 0 8px rgba(255,190,120,0.7)",
                      opacity: 0.55 + ((row + i) % 3) * 0.15,
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-1 h-[2px] rounded-full bg-[#E9D3BC]" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function InteriorScene({ enter = 0 }) {
  const interior = entryImage("interior");

  if (interior) {
    return (
      <motion.div className="absolute inset-0 overflow-hidden" style={{ opacity: enter }}>
        <img src={interior} alt="" className="h-full w-full object-cover" style={{ transform: `scale(${1.15 - enter * 0.15})` }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(255,250,244,0.35), rgba(255,247,238,0.08))" }} />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ opacity: enter, background: "linear-gradient(180deg, #FFFDF9 0%, #FFF4E8 58%, #FFE9D3 100%)" }}
    >
      {/* ceiling glow */}
      <div className="absolute inset-x-0 top-0 h-[38%]">
        <div className="absolute inset-x-[18%] top-6 h-3 rounded-full bg-white shadow-[0_0_50px_20px_rgba(255,214,160,0.75)]" />
        <div className="absolute inset-x-[30%] top-20 h-2 rounded-full bg-white/90 shadow-[0_0_40px_16px_rgba(255,220,170,0.6)]" />
        <div className="absolute inset-x-[10%] top-32 h-2 rounded-full bg-white/70 shadow-[0_0_40px_14px_rgba(255,220,170,0.5)]" />
      </div>

      {/* shelves */}
      <Shelf side="left" enter={enter} />
      <Shelf side="right" enter={enter} />

      {/* counter */}
      <motion.div
        className="absolute bottom-[16%] left-1/2 h-[16%] w-[46%] -translate-x-1/2 rounded-t-2xl bg-gradient-to-b from-white to-[#FFEBD5] shadow-[0_-20px_60px_-20px_rgba(242,106,15,0.45)]"
        style={{ opacity: 0.3 + enter * 0.7, scale: 0.9 + enter * 0.1 }}
      >
        <div className="mx-auto mt-3 h-2 w-2/3 rounded-full bg-[#F26A0F]/25" />
        <div className="mx-auto mt-2 h-1.5 w-1/2 rounded-full bg-[#F2A900]/25" />
      </motion.div>

      {/* floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-[34%]"
        style={{
          background: "linear-gradient(180deg, #FFF7EE 0%, #FFEFDD 100%)",
          transform: "perspective(620px) rotateX(52deg)",
          transformOrigin: "bottom",
          boxShadow: "inset 0 40px 60px -40px rgba(180,120,60,0.35)",
        }}
      >
        <div
          className="h-full w-full"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(200,150,100,0.16) 0 1px, transparent 1px 64px), repeating-linear-gradient(0deg, rgba(200,150,100,0.12) 0 1px, transparent 1px 54px)",
          }}
        />
      </div>

      {/* warm wash */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(60% 60% at 50% 45%, rgba(255,255,255,0.85), transparent 70%)" }}
      />
    </motion.div>
  );
}