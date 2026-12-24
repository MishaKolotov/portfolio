import type { CSSProperties } from 'react';

/** Twelve cities in a ring. The network splits between them, and each half elects a leader of its own. */
const GAP = 36;
const RING = 138;
const CY = 200;
const CITY = { w: 46, h: 30 };

const HALVES = [
  { side: -1, colors: ['#ede2cf', '#cad3db', '#a6c5e7', '#83b6f3', '#5fa8ff', '#3f86f0'], line: '#7db8ff', text: '#dcebff' },
  { side: 1, colors: ['#ffdfb6', '#ffca8f', '#ffb668', '#ff9e4e', '#ff843d', '#ff6a2b'], line: '#ffb25e', text: '#ffe9c9' },
];

function Half({ side, colors, line, text }: (typeof HALVES)[number]) {
  const cx = 360 + side * GAP;
  const leader = cx + side * 56;
  const cities = colors.map((color, i) => {
    const angle = 15 + i * 30;
    const a = (angle * Math.PI) / 180;
    return { color, angle: side * angle, x: cx + side * RING * Math.sin(a), y: CY - RING * Math.cos(a) };
  });
  return (
    <g className="half" style={{ '--dx': `${-side * GAP}px` } as CSSProperties}>
      <g stroke={line} strokeOpacity=".38" strokeWidth="1.5">
        {cities.map((c) => (
          <path key={c.angle} d={`M${leader} ${CY}L${c.x.toFixed(1)} ${c.y.toFixed(1)}`} />
        ))}
      </g>
      {cities.map((c) => (
        <rect
          key={c.angle}
          x={(c.x - CITY.w / 2).toFixed(1)}
          y={(c.y - CITY.h / 2).toFixed(1)}
          width={CITY.w}
          height={CITY.h}
          rx="8"
          fill={c.color}
          transform={`rotate(${c.angle} ${c.x.toFixed(1)} ${c.y.toFixed(1)})`}
        />
      ))}
      <rect x={leader - 48} y={CY - 22} width="96" height="44" rx="13" fill="#0d1836" stroke={line} strokeWidth="1.8" />
      <g textAnchor="middle" fontSize="19" fontWeight="600" fill={text}>
        <text x={leader} y={CY + 6.5} className={side > 0 ? 'claim' : undefined}>
          leader
        </text>
        {side > 0 ? (
          <text x={leader} y={CY + 6.5} className="yields">
            follower
          </text>
        ) : null}
      </g>
    </g>
  );
}

export function Partition() {
  return (
    <svg viewBox="0 0 720 400" role="img" aria-label="A ring of twelve cities split into two halves, each with a leader of its own.">
      <path className="rift" d="M364 18 350 74 370 128 352 176 368 226 350 276 370 330 356 384" fill="none" stroke="#ff6a2b" strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round" />
      {/* When the halves meet again the two leaders see each other, and one steps down. */}
      <path className="bridge" d={`M352 ${CY}h16`} stroke="#fff2dd" strokeWidth="2.4" strokeLinecap="round" />
      {HALVES.map((h) => (
        <Half key={h.side} {...h} />
      ))}
    </svg>
  );
}
