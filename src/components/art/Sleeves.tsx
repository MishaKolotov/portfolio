const SLEEVES = [
  { x: 34, fill: 0.12 },
  { x: 110, fill: 0.2 },
  { x: 398, fill: 0.14 },
];
const GROOVES = [50, 42, 34, 26];
const QUALITY = [
  { y: 130, width: 83, value: '0.118', bar: '#5fa8ff', text: '#cfe5ff' },
  { y: 160, width: 141, value: '0.200', bar: 'url(#dsa)', text: '#ffe2bd' },
];

export function Sleeves() {
  return (
    <svg viewBox="0 0 720 290" role="img" aria-label="A row of record sleeves with one pulled out, next to ranking quality: 0.118 before, 0.200 after.">
      <defs>
        <linearGradient id="dsa" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffdca8" />
          <stop offset="1" stopColor="#ff6a2b" />
        </linearGradient>
      </defs>

      {SLEEVES.map(({ x, fill }) => (
        <g key={x} stroke="#a5d0ff" strokeOpacity=".5">
          <rect x={x} y="113" width="64" height="64" rx="9" fill="#7db8ff" fillOpacity={fill} />
          <circle cx={x + 32} cy="145" r="15" fill="none" />
          <circle cx={x + 32} cy="145" r="3" fill="#a5d0ff" fillOpacity=".6" stroke="none" />
        </g>
      ))}

      {/* The pick of the day slides out of its sleeve */}
      <g className="slide">
        <g className="disc">
          <circle cx="270" cy="145" r="59" fill="#0a1128" stroke="#ffd9a0" strokeWidth="1.5" />
          {GROOVES.map((r) => (
            <circle key={r} cx="270" cy="145" r={r} fill="none" stroke="#ffd9a0" strokeOpacity=".3" />
          ))}
          <circle cx="270" cy="145" r="17" fill="url(#dsa)" />
          <path d="M270 103a42 42 0 0 1 42 42" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>
      <rect x="184" y="79" width="132" height="132" rx="15" fill="url(#dsa)" />
      <g fill="none" stroke="#3b1204" strokeOpacity=".5" strokeWidth="7">
        <path d="M204 191V145a46 46 0 0 1 92 0v46" />
        <path d="M222 191V145a28 28 0 0 1 56 0v46" />
        <path d="M241 191V145a9 9 0 0 1 18 0v46" />
      </g>

      <text x="496" y="112" fontSize="15.5" fontWeight="520" fill="#b4c0df">
        ranking quality, MRR
      </text>
      {QUALITY.map((q) => (
        <g key={q.value}>
          <rect x="496" y={q.y} width={q.width} height="15" rx="4.5" fill={q.bar} />
          <text x={508 + q.width} y={q.y + 14.5} fontSize="18" fontWeight="620" fill={q.text}>
            {q.value}
          </text>
        </g>
      ))}
    </svg>
  );
}
