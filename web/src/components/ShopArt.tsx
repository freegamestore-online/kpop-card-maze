import type { ReactNode } from "react";
import type { ItemId } from "../lib/shop";

const INK = "#35102a";
const CREAM = "#fff8f2";
const YELLOW = "#ffe94a";
const PINK = "#ff5c9a";
const RED = "#e3175f";
const BLUE = "#1b6ef3";
const TEAL = "#12a5b8";
const ORANGE = "#ff7a1a";
const GREEN = "#1f9d61";
const VIOLET = "#7a4be0";

const LINE = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** A light stick stands in 100 by 130, an album cover fills 100 by 100. */
export function ShopArt({ id, lit = false }: { id: ItemId; lit?: boolean }) {
  const light = LIGHTS[id];
  if (light)
    return (
      <svg viewBox="0 0 100 130" aria-hidden="true" className="block h-full w-full">
        {lit && [46, 38, 30].map((r) => <circle key={r} cx="50" cy="44" r={r} fill={YELLOW} opacity="0.35" />)}
        <path d="M58 118q16 2 13 -10" fill="none" {...LINE} stroke={PINK} />
        <rect x="42" y="78" width="16" height="46" rx="7" fill={CREAM} {...LINE} />
        <circle cx="50" cy="93" r="3.5" fill={lit ? YELLOW : RED} {...LINE} strokeWidth="1.5" />
        <rect x="35" y="72" width="30" height="9" rx="4.5" fill={PINK} {...LINE} />
        {light}
      </svg>
    );
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="block h-full w-full">
      {ALBUMS[id]}
    </svg>
  );
}

const LIGHTS: Partial<Record<ItemId, ReactNode>> = {
  mushroom: (
    <g {...LINE}>
      <path d="M39 50h22l3 22H36z" fill={CREAM} />
      <path d="M16 48a34 34 0 0168 0q0 8-9 8H25q-9 0-9-8z" fill={ORANGE} />
      <g fill={CREAM} stroke="none">
        <circle cx="36" cy="38" r="6" />
        <circle cx="57" cy="28" r="7" />
        <circle cx="70" cy="45" r="5" />
        <circle cx="50" cy="48" r="4" />
      </g>
    </g>
  ),
  cactus: (
    <g {...LINE}>
      <path d="M37 72V28a13 13 0 0126 0v12h5V30a6 6 0 0112 0v13q0 9-9 9h-8v20z" fill={GREEN} />
      <path d="M37 60h-9q-9 0-9-9v-9a6 6 0 0112 0v6h6z" fill={GREEN} />
      <path d="M46 28v36M54 28v36" stroke={YELLOW} strokeWidth="2" strokeDasharray="1 7" />
      <g fill={PINK} strokeWidth="1.5">
        <circle cx="43" cy="12" r="5" />
        <circle cx="57" cy="12" r="5" />
        <circle cx="50" cy="7" r="5" />
      </g>
      <circle cx="50" cy="13" r="3.5" fill={YELLOW} strokeWidth="1.5" />
    </g>
  ),
  pineapple: (
    <g {...LINE}>
      <path d="M50 28Q30 24 28 8q12 2 17 9 0-10 5-15 5 5 5 15 5-7 17-9-2 16-22 20z" fill={GREEN} />
      <ellipse cx="50" cy="50" rx="21" ry="23" fill={YELLOW} />
      <path d="M34 37l29 28M44 29l26 25M30 49l20 22M66 37L37 65M56 29L30 54M70 49L51 71" stroke={ORANGE} strokeWidth="2" />
    </g>
  ),
  jellyfish: (
    <g {...LINE}>
      <g fill="none" stroke={VIOLET} strokeWidth="4">
        <path d="M30 46q-6 7 0 13t0 13M43 46q-5 6 0 12t0 14M57 46q5 6 0 12t0 14M70 46q6 7 0 13t0 13" />
      </g>
      <path d="M20 46a30 34 0 0160 0q-5 6-10 0-5 6-10 0-5 6-10 0-5 6-10 0-5 6-10 0-5 6-10 0z" fill="#b79bff" />
      <path d="M30 32q3-9 11-12" fill="none" stroke={CREAM} strokeWidth="4" />
      <path d="M45 40q5 5 10 0" fill="none" />
      <circle cx="40" cy="35" r="2" fill={INK} />
      <circle cx="60" cy="35" r="2" fill={INK} />
    </g>
  ),
  rainbow: (
    <g {...LINE}>
      <path d="M14 60a36 36 0 0172 0H64a14 14 0 00-28 0z" fill={RED} />
      <path d="M22 60a28 28 0 0156 0H64a14 14 0 00-28 0z" fill={YELLOW} strokeWidth="1" />
      <path d="M29 60a21 21 0 0142 0H64a14 14 0 00-28 0z" fill={TEAL} strokeWidth="1" />
      <path d="M12 70a8 8 0 010-15 10 10 0 0118-2 9 9 0 0110 9 5 5 0 01-3 9H14zM88 70a8 8 0 000-15 10 10 0 00-18-2 9 9 0 00-10 9 5 5 0 003 9h23z" fill={CREAM} />
      <path d="M40 72q10-8 20 0z" fill={CREAM} />
    </g>
  ),
  comet: (
    <g {...LINE}>
      <path d="M50 72Q18 62 8 14q14 12 22 14-4-12-2-22 12 16 30 20z" fill={TEAL} />
      <path d="M46 60Q28 48 20 26q14 12 28 14z" fill="#bff1f5" stroke="none" />
      <path d="M60 20l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill={YELLOW} />
      <path d="M53 44q7 6 14 0" fill="none" />
      <circle cx="54" cy="39" r="2" fill={INK} />
      <circle cx="66" cy="39" r="2" fill={INK} />
    </g>
  ),
};

const ALBUMS: Partial<Record<ItemId, ReactNode>> = {
  laundry: (
    <>
      <rect width="100" height="100" fill="#23265f" />
      <circle cx="74" cy="24" r="13" fill={YELLOW} />
      <circle cx="68" cy="20" r="12" fill="#23265f" />
      {[[14, 16], [34, 27], [50, 12], [90, 48], [10, 84], [58, 88], [88, 86]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.5" fill={CREAM} />
      ))}
      <path d="M0 42q50 14 100 2" fill="none" stroke={CREAM} strokeWidth="2" />
      <path d="M13 45l8 3q4 4 8 1l8 2 5 12-7 3-2-5v19H15V61l-3 4-7-4z" fill={PINK} />
      <path d="M50 50h16l-1 30h-6l-1-18-2 18h-6z" fill={TEAL} />
      <path d="M77 49h11v19l8 6q3 7-5 7L77 72z" fill={ORANGE} />
      <path d="M77 54h11" stroke={CREAM} strokeWidth="3" />
    </>
  ),
  toaster: (
    <>
      <rect width="100" height="100" fill={ORANGE} />
      {[...Array(9).keys()].map((i) => (
        <path key={i} d="M50 58L44 -30h12z" fill={YELLOW} transform={`rotate(${i * 22.5 - 90} 50 58)`} />
      ))}
      <circle cx="50" cy="56" r="26" fill={RED} />
      <path d="M36 58V38q-5-9 5-10h18q10 1 5 10v20z" fill="#f2b56b" stroke={INK} strokeWidth="2.5" />
      <rect y="78" width="100" height="22" fill={INK} />
      <rect x="22" y="50" width="56" height="34" rx="9" fill={CREAM} stroke={INK} strokeWidth="2.5" />
      <path d="M78 60h7v7" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="42" cy="65" r="2.5" fill={INK} />
      <circle cx="58" cy="65" r="2.5" fill={INK} />
      <path d="M44 71q6 6 12 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  penguin: (
    <>
      <rect width="100" height="100" fill="#9fdcf0" />
      <path d="M0 82q26-12 52-3t48-5v26H0z" fill={CREAM} />
      <path d="M28 88q-4-62 22-62t22 62z" fill={INK} />
      <path d="M36 88q-3-38 14-38t14 38z" fill={CREAM} />
      <path d="M30 56q-14 8-12 22 10-4 13-8zM70 56q14 8 12 22-10-4-13-8z" fill={INK} />
      <circle cx="43" cy="42" r="4" fill={CREAM} />
      <circle cx="57" cy="42" r="4" fill={CREAM} />
      <circle cx="44" cy="42" r="2" fill={INK} />
      <circle cx="56" cy="42" r="2" fill={INK} />
      <path d="M45 47h10l-5 7zM36 90q6-6 12 0zM52 90q6-6 12 0z" fill={ORANGE} />
      <path d="M30 34q20 -8 40 0l-2 -9q-18 -8 -36 0z" fill={RED} />
      <circle cx="50" cy="17" r="5" fill={CREAM} />
      {[[12, 14], [27, 9], [86, 12], [74, 20], [10, 40], [90, 42], [20, 62], [84, 60]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.5" fill={CREAM} />
      ))}
    </>
  ),
  umbrella: (
    <>
      <rect width="100" height="100" fill="#ffb3d2" />
      <path d="M12 6l-4 10M34 4l-4 10M58 4l-4 10M84 6l-4 10M8 60l-4 10M94 60l-4 10M22 74l-4 10M80 76l-4 10" stroke={BLUE} strokeWidth="3" strokeLinecap="round" />
      <path d="M50 52v32q0 8 8 8t8-8" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M12 56a38 38 0 0176 0z" fill={YELLOW} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 52a32 31 0 0164 0z" fill={CREAM} />
      <path d="M46 51H22q1-12 7-17zM48 49L32 31q7-6 16-7zM52 49V24q9 1 16 7zM54 51l17-17q6 5 7 17z" fill={YELLOW} />
    </>
  ),
  saturn: (
    <>
      <rect width="100" height="100" fill="#3a1c71" />
      {[[10, 12], [24, 30], [90, 14], [12, 56], [88, 58], [72, 72], [30, 84], [92, 90]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.6" fill={CREAM} />
      ))}
      <circle cx="58" cy="28" r="17" fill="#ffb347" />
      <path d="M43 22q14 5 30 -2M42 32q16 6 33 -2" fill="none" stroke={ORANGE} strokeWidth="3" />
      <path d="M41 27Q24 40 36 42 50 43 72 32 94 19 84 16q-4-1-11 3" fill="none" stroke={PINK} strokeWidth="4" strokeLinecap="round" />
      <path d="M46 46v54M62 44v56" stroke={TEAL} strokeWidth="2.5" />
      <rect x="40" y="60" width="28" height="30" rx="3" fill={CREAM} stroke={INK} strokeWidth="2.5" />
      <path d="M54 60v30" stroke={INK} strokeWidth="2.5" />
      <path d="M54 50l6 7H48z" fill={YELLOW} />
    </>
  ),
  robot: (
    <>
      <rect width="100" height="100" fill={TEAL} />
      <path d="M44 26V14" stroke={INK} strokeWidth="3" />
      <circle cx="44" cy="12" r="5" fill={RED} stroke={INK} strokeWidth="2.5" />
      <rect x="10" y="38" width="12" height="18" rx="4" fill={PINK} stroke={INK} strokeWidth="2.5" />
      <rect x="66" y="38" width="12" height="18" rx="4" fill={PINK} stroke={INK} strokeWidth="2.5" />
      <rect x="18" y="26" width="52" height="44" rx="11" fill={CREAM} stroke={INK} strokeWidth="2.5" />
      <path d="M27 45q5 6 10 0M51 45q5 6 10 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M36 59h16" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeDasharray="3 5" />
      <path d="M0 68q25-9 50 0t50-2v34H0z" fill={VIOLET} />
      <path d="M0 78q25-9 50 0t50-2" fill="none" stroke={YELLOW} strokeWidth="3" />
      <path d="M70 26h8l-8 9h8M82 10h11L82 22h11" fill="none" stroke={YELLOW} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
    </>
  ),
};
