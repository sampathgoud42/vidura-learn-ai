import React, { useEffect, useMemo, useRef, useState } from 'react';

const W = 1000;
const H = 380;

function layout(n) {
  // Spread actors across the stage in a gentle wave so arrows don't overlap.
  const pad = n <= 2 ? 220 : 110;
  return Array.from({ length: n }, (_, i) => {
    const x = n === 1 ? W / 2 : pad + (i * (W - pad * 2)) / (n - 1);
    const y = n <= 2 ? H / 2 : i % 2 === 0 ? H / 2 + 55 : H / 2 - 55;
    return { x, y };
  });
}

function initials(name) {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return '•';
  return (words[0][0] + (words[1]?.[0] || '')).toUpperCase();
}

export default function Stage({ lesson, sceneIndex, hue }) {
  const pos = useMemo(() => layout(lesson.actors.length), [lesson.actors.length]);
  const scene = lesson.scenes[sceneIndex];

  // Every connection used anywhere in the lesson becomes a faint track line.
  const edges = useMemo(() => {
    const set = new Map();
    lesson.scenes.forEach((s) => {
      if (s.from === s.to) return;
      const k = [Math.min(s.from, s.to), Math.max(s.from, s.to)].join('-');
      set.set(k, [Math.min(s.from, s.to), Math.max(s.from, s.to)]);
    });
    return [...set.values()];
  }, [lesson]);

  const visited = useMemo(() => {
    const v = new Set();
    lesson.scenes.slice(0, sceneIndex + 1).forEach((s) => (v.add(s.from), v.add(s.to)));
    return v;
  }, [lesson, sceneIndex]);

  const a = pos[scene.from];
  const b = pos[scene.to];
  const self = scene.from === scene.to;
  const labelW = Math.max(64, scene.packet.length * 8.2 + 26);

  return (
    <svg className="stage-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scene: ${scene.title}`} style={{ '--h': hue }}>
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" className="grid-line" />
        </pattern>
        <radialGradient id="glow">
          <stop offset="0%" stopColor={`hsl(${hue} 90% 65% / .55)`} />
          <stop offset="100%" stopColor={`hsl(${hue} 90% 65% / 0)`} />
        </radialGradient>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" className="arrow-head" />
        </marker>
      </defs>
      <rect width={W} height={H} fill="url(#grid)" />

      {edges.map(([i, j]) => (
        <line key={`${i}-${j}`} x1={pos[i].x} y1={pos[i].y} x2={pos[j].x} y2={pos[j].y} className="edge" />
      ))}

      {!self && (
        <line
          key={`active-${sceneIndex}`}
          x1={a.x}
          y1={a.y}
          x2={b.x - (b.x - a.x) * 0.12}
          y2={b.y - (b.y - a.y) * 0.12}
          className="edge-active"
          markerEnd="url(#arrow)"
        />
      )}

      {lesson.actors.map((name, i) => {
        const p = pos[i];
        const isActive = i === scene.from || i === scene.to;
        return (
          <g key={name + i} transform={`translate(${p.x} ${p.y})`} className={`actor ${isActive ? 'on' : ''} ${visited.has(i) ? 'seen' : ''}`}>
            {isActive && <circle r="78" fill="url(#glow)" className="pulse" />}
            <rect x="-42" y="-42" width="84" height="84" rx="22" className="actor-box" />
            <text className="actor-initials" textAnchor="middle" dy="9">{initials(name)}</text>
            <text className="actor-label" textAnchor="middle" y="66">{name}</text>
          </g>
        );
      })}

      <Packet key={`packet-${sceneIndex}`} a={a} b={b} self={self} label={scene.packet} width={labelW} />
    </svg>
  );
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Moves the labelled packet from actor a to actor b (or orbits a when a === b).
function Packet({ a, b, self, label, width }) {
  const [t, setT] = useState(0);
  const raf = useRef();
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setT(1); return; }
    const start = performance.now();
    const dur = self ? 2600 : 1400;
    const tick = (now) => {
      const p = (now - start) / dur;
      if (self) {
        setT(p % 1);
        raf.current = requestAnimationFrame(tick);
      } else {
        setT(Math.min(1, p));
        if (p < 1) raf.current = requestAnimationFrame(tick);
      }
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [self]);

  let x, y;
  if (self) {
    const ang = t * Math.PI * 2 - Math.PI / 2;
    x = a.x + Math.cos(ang) * 14;
    y = a.y - 78 + Math.sin(ang) * 6;
  } else {
    const e = ease(t);
    x = a.x + (b.x - a.x) * e;
    y = a.y + (b.y - a.y) * e - 62 - Math.sin(e * Math.PI) * 22;
  }
  return (
    <g className="packet" transform={`translate(${x} ${y})`}>
      <rect x={-width / 2} y="-16" width={width} height="32" rx="16" className="packet-pill" />
      <text textAnchor="middle" dy="5" className="packet-text">{label}</text>
    </g>
  );
}
