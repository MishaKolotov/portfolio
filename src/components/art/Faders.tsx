/** Left edge of every fader and where its cap stands. The vocal is drawn apart: it is the one that moves. */
const FADERS = [
  { x: 354, y: 96 },
  { x: 398, y: 130 },
  { x: 442, y: 74 },
  { x: 530, y: 112 },
  { x: 574, y: 88 },
  { x: 618, y: 146 },
  { x: 662, y: 120 },
];
const VOCAL = { x: 486, y: 78, before: 150 };

function Track({ x }: { x: number }) {
  return <rect x={x} y="44" width="4" height="162" rx="2" fill="#a0beff" fillOpacity=".28" />;
}

export function Faders() {
  return (
    <svg viewBox="0 0 720 250" role="img" aria-label="Eight mixer faders. The vocal fader is raised inside its allowed range.">
      <defs>
        <linearGradient id="mxa" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd9a0" />
          <stop offset="1" stopColor="#ff6a2b" />
        </linearGradient>
        <linearGradient id="mxb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfdcff" />
          <stop offset="1" stopColor="#4f86f0" />
        </linearGradient>
      </defs>

      {/* What the user types */}
      <rect x="46" y="96" width="246" height="56" rx="17" fill="#0d1836" stroke="#ffb25e" strokeOpacity=".6" />
      <path d="M88 151 82 170 106 151Z" fill="#0d1836" stroke="#ffb25e" strokeOpacity=".6" />
      <path d="M88 150h19" stroke="#0d1836" strokeWidth="4" />
      <text x="169" y="130" textAnchor="middle" fontSize="19" fontWeight="560" fill="#ffe9c9">
        the vocal is buried
      </text>

      {FADERS.map(({ x, y }) => (
        <g key={x}>
          <Track x={x} />
          <rect x={x - 13} y={y} width="30" height="18" rx="5" fill="url(#mxb)" fillOpacity=".85" />
          <path d={`M${x - 7} ${y + 9}h18`} stroke="#0a1738" strokeWidth="1.6" />
        </g>
      ))}

      {/* The range the server allows, where the vocal was, where it is now */}
      <rect x={VOCAL.x - 15} y="62" width="34" height="62" rx="9" fill="#ff8f43" fillOpacity=".17" stroke="#ffb25e" strokeOpacity=".75" strokeDasharray="4 4" />
      <Track x={VOCAL.x} />
      <rect x={VOCAL.x - 13} y={VOCAL.before} width="30" height="18" rx="5" fill="none" stroke="#ffd9a0" strokeOpacity=".6" strokeDasharray="3 3" />
      <g className="fader">
        <rect x={VOCAL.x - 13} y={VOCAL.y} width="30" height="18" rx="5" fill="url(#mxa)" />
        <path d={`M${VOCAL.x - 7} ${VOCAL.y + 9}h18`} stroke="#5a1d04" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
