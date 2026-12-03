import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fitIso, classify, KIND_HUE } from './iso.js';
import { IsoActor } from './IsoArt.jsx';

const W = 1000;
const H = 440;

// Grid coordinates for n actors: a left-to-right walk that drifts toward the
// viewer, alternating lanes so connections don't sit on top of each other.
function gridLayout(n) {
  return Array.from({ length: n }, (_, i) => ({ gx: i * 3 + (i % 2) * 1.7, gy: -i * 2.2 + (i % 2) * 1.7 }));
}

export default function Stage({ lesson, sceneIndex, hue }) {
  const scene = lesson.scenes[sceneIndex];

  const { pts, grid } = useMemo(() => {
    const g = gridLayout(lesson.actors.length);
    return { grid: g, pts: fitIso(g, W, H, { padX: 90, padTop: 110, padBottom: 70 }) };
  }, [lesson.actors.length]);

  const kinds = useMemo(() => lesson.actors.map(classify), [lesson.actors]);

  // L-shaped iso route between two actors: along the x-axis, then the y-axis.
  const route = (i, j) => {
    const corner = pts.project(grid[j].gx, grid[i].gy);
    return [pts.at[i], corner, pts.at[j]];
  };

  const edges = useMemo(() => {
    const set = new Map();
    lesson.scenes.forEach((s) => {
      if (s.from === s.to) return;
      const a = Math.min(s.from, s.to), b = Math.max(s.from, s.to);
      set.set(`${a}-${b}`, [a, b]);
    });
    return [...set.values()];
  }, [lesson]);

  const visited = useMemo(() => {
    const v = new Set();
    lesson.scenes.slice(0, sceneIndex + 1).forEach((s) => (v.add(s.from), v.add(s.to)));
    return v;
  }, [lesson, sceneIndex]);

  const self = scene.from === scene.to;
  const activeRoute = self ? null : route(scene.from, scene.to);
  const toPath = (r) => r.map((p, k) => `${k ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  // Painter's order: draw actors further back first.
  const order = lesson.actors.map((_, i) => i).sort((a, b) => grid[a].gx + grid[a].gy - (grid[b].gx + grid[b].gy));

  return (
    <svg className="stage-svg iso" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scene: ${scene.title}`} style={{ '--h': hue }}>
      <defs>
        <pattern id="isofloor" width="56" height="32.33" patternUnits="userSpaceOnUse">
          <path d="M0 16.17 L28 0 L56 16.17 L28 32.33 Z" fill="none" className="floor-line" />
        </pattern>
        <radialGradient id="floorfade" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="floormask">
          <rect width={W} height={H} fill="url(#floorfade)" />
        </mask>
      </defs>
      <rect width={W} height={H} fill="url(#isofloor)" mask="url(#floormask)" />

      {edges.map(([i, j]) => (
        <path key={`${i}-${j}`} d={toPath(route(i, j))} className="iso-edge" />
      ))}
      {activeRoute && <path key={`a-${sceneIndex}`} d={toPath(activeRoute)} className="iso-edge-active" />}

      {order.map((i) => (
        <IsoActor
          key={lesson.actors[i] + i}
          x={pts.at[i].x}
          y={pts.at[i].y}
          name={lesson.actors[i]}
          kind={kinds[i]}
          hue={kinds[i].type === 'service' ? hue : KIND_HUE[kinds[i].type]}
          active={i === scene.from || i === scene.to}
          seen={visited.has(i)}
        />
      ))}

      <Packet key={`packet-${sceneIndex}`} route={activeRoute} at={pts.at[scene.from]} lift={kinds[scene.from].height} label={scene.packet} />
    </svg>
  );
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function pointAlong(route, t) {
  const lens = [];
  let total = 0;
  for (let k = 1; k < route.length; k++) {
    const l = Math.hypot(route[k].x - route[k - 1].x, route[k].y - route[k - 1].y);
    lens.push(l);
    total += l;
  }
  let d = t * total;
  for (let k = 0; k < lens.length; k++) {
    if (d <= lens[k] || k === lens.length - 1) {
      const f = lens[k] ? Math.min(1, d / lens[k]) : 1;
      return { x: route[k].x + (route[k + 1].x - route[k].x) * f, y: route[k].y + (route[k + 1].y - route[k].y) * f };
    }
    d -= lens[k];
  }
  return route[route.length - 1];
}

// A labelled badge that rides the iso route (or bobs above one actor).
function Packet({ route, at, lift, label }) {
  const [t, setT] = useState(0);
  const raf = useRef();
  const self = !route;
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setT(self ? 0.25 : 1);
      return;
    }
    const start = performance.now();
    const dur = self ? 2400 : 1600;
    const tick = (now) => {
      const p = (now - start) / dur;
      setT(self ? p % 1 : Math.min(1, p));
      if (self || p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [self]);

  let x, y;
  if (self) {
    x = at.x;
    y = at.y - lift - 34 + Math.sin(t * Math.PI * 2) * 6;
  } else {
    const p = pointAlong(route, ease(t));
    x = p.x;
    y = p.y - 26;
  }
  const w = Math.max(56, label.length * 7.6 + 24);
  return (
    <g className="packet" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <line x1="0" y1="12" x2="0" y2="24" className="packet-stem" />
      <ellipse cx="0" cy="26" rx="7" ry="3.5" className="packet-dot" />
      <rect x={-w / 2} y="-13" width={w} height="26" rx="13" className="packet-pill" />
      <text textAnchor="middle" dy="4.5" className="packet-text">{label}</text>
    </g>
  );
}
