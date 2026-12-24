type Palette = readonly [string, string, string];
const PALETTES: readonly Palette[] = [
  ["#e3175f", "#ffe94a", "#fff8f2"],
  ["#1b6ef3", "#ffc2dc", "#ffe94a"],
  ["#ff7a1a", "#35102a", "#fff8f2"],
  ["#12a5b8", "#fff8f2", "#ff5c9a"],
  ["#ffe94a", "#e3175f", "#35102a"],
  ["#35102a", "#ff8dbd", "#ffe94a"],
];
const range = (n: number) => [...Array(n).keys()];

/** Original abstract art: six motifs in twelve colourings, so all 72 cards differ. */
export function CardArt({ index }: { index: number }) {
  const [a, p, q] = PALETTES[(index * 5 + Math.floor(index / 6)) % 6] as Palette;
  const [b, c] = Math.floor(index / 36) % 2 ? [q, p] : [p, q];
  return (
    <svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block min-h-0 w-full flex-1">
      <rect width="100" height="110" fill={a} />
      {motif(index, a, b, c)}
    </svg>
  );
}

function motif(i: number, a: string, b: string, c: string) {
  switch (i % 6) {
    case 0: {
      const at = (k: number) => `${50 + 99 * Math.cos((k * Math.PI) / 6)} ${60 + 99 * Math.sin((k * Math.PI) / 6)}`;
      return (
        <>
          {range(12).map((j) => (
            <path key={j} d={`M50 60L${at(j)}L${at(j + 0.5)}z`} fill={b} />
          ))}
          <circle cx="50" cy="60" r={15 + (i % 9)} fill={c} />
        </>
      );
    }
    case 1:
      return (
        <>
          {range(5).map((j) => (
            <circle key={j} cx={20 + (i % 60)} cy="100" r={95 - j * 18} fill={j % 2 ? a : b} />
          ))}
          <circle cx="76" cy="22" r="10" fill={c} />
        </>
      );
    case 2:
      return range(6).map((j) => (
        <path
          key={j}
          d={`M-5 ${20 + j * 17}q14-${10 + (i % 9)} 28 0t28 0 28 0 28 0`}
          fill="none"
          stroke={j % 3 === 1 ? c : b}
          strokeWidth="7"
        />
      ));
    case 3:
      return range(9).map((j) => (
        <path
          key={j}
          transform={`translate(${18 + (j % 3) * 32} ${20 + Math.floor(j / 3) * 31}) rotate(${i * 7 + j * 20})`}
          d="M0-13 4-4 13 0 4 4 0 13-4 4-13 0-4-4z"
          fill={j % 2 ? c : b}
        />
      ));
    case 4:
      return (
        <>
          <circle cx="50" cy="52" r="40" fill={b} />
          {range(3).map((j) => (
            <circle key={j} cx="50" cy="52" r={34 - j * 6} fill="none" stroke={a} strokeWidth="1.5" />
          ))}
          <circle cx="50" cy="52" r="13" fill={c} />
          <circle cx="50" cy="52" r="3" fill={a} />
        </>
      );
    default:
      return range(8).map((j) => {
        const h = 22 + ((i * 13 + j * 29) % 62);
        return <rect key={j} x={6 + j * 11.4} y={106 - h} width="8" height={h} rx="4" fill={j % 3 ? b : c} />;
      });
  }
}
