/** Heights of the bars, a real-looking verse and chorus. */
const BARS = [
  39.9, 40.4, 59.8, 52.5, 51, 73.1, 105.3, 96.5, 89.9, 54.1, 61.8, 41.4, 28.5, 25.3, 38.4, 81.6, 91.2, 101.7, 110.1, 72.2, 81.7, 102.8, 104.8, 103.9, 93.3, 42.1, 53.4, 42, 36.2,
  35.5, 55.4, 44.2, 92.9, 93.7, 77.4, 62.8, 93.8, 71.3, 80.5, 71, 49.6, 39.2, 37, 32.6, 31, 41.5, 68.2, 39.7, 42.9, 75.6, 59.2, 73.4, 68.6, 58.9, 85, 42, 42.8, 27.6,
];
const MIDDLE = 140;

const COMMENTS = [
  { x: 140, top: 32, color: '#7db8ff' },
  { x: 296, top: 20, color: '#ffe9c9' },
  { x: 420, top: 36, color: '#ff8f43' },
];

function Comment({ x, top, color }: (typeof COMMENTS)[number]) {
  return (
    <g fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round">
      <path d={`M${x} ${top + 27}V${MIDDLE}`} strokeWidth="1.5" strokeDasharray="2 4" />
      <path d={`M${x - 15} ${top}h30a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7h-10l-5 6-5-6h-10a7 7 0 0 1-7-7v-10a7 7 0 0 1 7-7Z`} fill="#0d1836" />
      <path d={`M${x - 9} ${top + 9}h18M${x - 9} ${top + 15}h11`} />
    </g>
  );
}

export function Waveform() {
  return (
    <svg viewBox="0 0 520 250" role="img" aria-label="An audio waveform with comment pins.">
      <defs>
        <linearGradient id="wva" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="490" y2="0">
          <stop offset="0" stopColor="#5fa8ff" />
          <stop offset=".5" stopColor="#ffe9c9" />
          <stop offset="1" stopColor="#ff7a38" />
        </linearGradient>
      </defs>
      <g fill="url(#wva)">
        {BARS.map((h, i) => (
          <rect key={i} x={32 + i * 8} y={(MIDDLE - h / 2).toFixed(1)} width="4" height={h} rx="2" />
        ))}
      </g>
      <g className="playhead">
        <path d="M34 58v164" stroke="#fff" strokeWidth="2" />
        <circle cx="34" cy="58" r="5" fill="#fff" />
      </g>
      {COMMENTS.map((c) => (
        <Comment key={c.x} {...c} />
      ))}
    </svg>
  );
}
