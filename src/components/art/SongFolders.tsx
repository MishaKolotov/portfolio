import type { CSSProperties } from 'react';

/** One long recording of a session, cut into songs. */
const SONGS = [
  { width: 92, color: '#7db8ff' },
  { width: 74, color: '#b9d6f7' },
  { width: 108, color: '#ffe9c9' },
  { width: 70, color: '#ffb25e' },
  { width: 92, color: '#ff7a38' },
];
const LEFT = 42;
const TOP = 78;
const HEIGHT = 124;
/** Loudness of the rows inside: drums, bass, guitar, guitar, vocal. */
const TRACKS = [17, 10, 15, 13, 8];

/** Bars of one track, deterministic: the same picture on every build. */
function bars(song: number, track: number, x: number, width: number): string {
  const y = TOP + 18 + track * 22;
  let d = '';
  for (let i = 0; x + 10 + i * 6 <= x + width - 10; i++) {
    const wave = Math.abs(Math.sin(i * 1.9 + track * 2.7 + song * 1.3) * Math.cos(i * 0.7 + song + track));
    const h = 3 + TRACKS[track] * wave;
    d += `M${x + 10 + i * 6} ${(y - h / 2).toFixed(1)}v${h.toFixed(1)}`;
  }
  return d;
}

export function SongFolders() {
  const songs = SONGS.map((s, i) => ({ ...s, x: LEFT + SONGS.slice(0, i).reduce((sum, p) => sum + p.width, 0) }));
  return (
    <svg viewBox="0 0 520 250" role="img" aria-label="One long recording cut into five songs, a folder for each.">
      {songs.map(({ x, width, color }, i) => (
        <g key={x} className="song" style={{ '--dx': `${(i - 2) * 10}px` } as CSSProperties}>
          <path className="tab" d={`M${x + 5} ${TOP}v-15a7 7 0 0 1 7-7h20a7 7 0 0 1 5 2l6 7h${width - 55}a7 7 0 0 1 7 7v6Z`} fill={color} />
          <rect x={x + 1} y={TOP} width={width - 2} height={HEIGHT} rx="9" fill="#0d1836" stroke={color} strokeOpacity=".75" strokeWidth="1.5" />
          <g stroke={color} strokeWidth="2.6" strokeLinecap="round">
            {TRACKS.map((_, t) => (
              <path key={t} d={bars(i, t, x, width)} />
            ))}
          </g>
        </g>
      ))}
      <g className="cuts" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 5" strokeLinecap="round">
        {songs.slice(1).map(({ x }) => (
          <path key={x} d={`M${x} ${TOP - 36}v${HEIGHT + 60}`} />
        ))}
      </g>
    </svg>
  );
}
