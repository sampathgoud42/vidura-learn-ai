import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fitIso, classify, KIND_HUE, TONE_HUE } from './iso.js';
import { IsoActor } from './IsoArt.jsx';

const W = 1000;
const H = 440;

// Grid coordinates for n actors: a left-to-right walk that drifts toward the
// viewer, alternating lanes so connections don't sit on top of each other.
function gridLayout(n) {
  return Array.from({ length: n }, (_, i) => ({ gx: i * 3 + (i % 2) * 1.7, gy: -i * 2.2 + (i % 2) * 1.7 }));
}

// A lesson may carry a `flow` that lays the diagram out by hand:
//   pos:   [[u, v], …] per actor. u runs left→right across the screen, v top→bottom.
//   nodes: { index: { kind, role, tone, mark } } to override the shape, label and colour.
//   tones: { 'from-to': 'good' | 'bad' | 'warn' | 'info' } colours a connection.
//   lanes: [{ tone, label, u: [u0, u1], v: [v0, v1], labelU, labelEnd, labelAt }] tinted bands behind a path.
//   curve: true draws smooth branching arrows instead of iso L-shaped routes.
// Screen-aligned (u, v) maps to iso grid as gx = u + v, gy = v − u.
const toGrid = ([u, v]) => ({ gx: u + v, gy: v - u });

// Trim a polyline by `a` px at the start and `b` px at the end, so arrowheads
// stop at the edge of an actor instead of disappearing inside it.
function trim(route, a, b) {
  const cut = (pts, d) => {
    const out = [...pts];
    while (out.length > 1 && d > 0) {
      const [p, q] = out;
      const l = Math.hypot(q.x - p.x, q.y - p.y);
      if (l <= d && out.length > 2) {
        d -= l;
        out.shift();
        continue;
      }
      const f = Math.min(d / (l || 1), 0.45);
      out[0] = { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f };
      break;
    }
    return out;
  };
  return cut(cut(route, a).reverse(), b).reverse();
}

// A cubic curve that leaves and enters horizontally, sampled to a polyline.
function curve(p, q) {
  const dx = Math.max(40, Math.abs(q.x - p.x) * 0.5);
  const c1 = { x: p.x + dx, y: p.y }, c2 = { x: q.x - dx, y: q.y };
  return Array.from({ length: 25 }, (_, k) => {
    const t = k / 24, s = 1 - t;
    return {
      x: s * s * s * p.x + 3 * s * s * t * c1.x + 3 * s * t * t * c2.x + t * t * t * q.x,
      y: s * s * s * p.y + 3 * s * s * t * c1.y + 3 * s * t * t * c2.y + t * t * t * q.y,
    };
  });
}

const toPath = (r) => r.map((p, k) => `${k ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
const TONES = ['n', 'good', 'bad', 'warn', 'info'];

export default function Stage({ lesson, sceneIndex, hue }) {
  const scene = lesson.scenes[sceneIndex];
  const flow = lesson.flow || {};
  const uid = useMemo(() => `st${Math.random().toString(36).slice(2, 8)}`, []);

  const { pts, grid } = useMemo(() => {
    const g = flow.pos ? flow.pos.map(toGrid) : gridLayout(lesson.actors.length);
    const pad = flow.pos ? { padX: 110, padTop: 118, padBottom: 78 } : { padX: 90, padTop: 110, padBottom: 70 };
    return { grid: g, pts: fitIso(g, W, H, pad) };
  }, [lesson, flow.pos]);

  const kinds = useMemo(() => lesson.actors.map((name, i) => classify(name, flow.nodes?.[i])), [lesson, flow.nodes]);

  // Footprint radius, used to stop arrows at an actor's edge.
  const reach = (i) => (kinds[i].type === 'person' ? 28 : kinds[i].type === 'doc' ? 44 : 48);

  const baseRoute = (i, j) => {
    if (flow.curve) return curve(pts.at[i], pts.at[j]);
    const corner = pts.project(grid[j].gx, grid[i].gy);
    return [pts.at[i], corner, pts.at[j]];
  };
  const route = (i, j) => trim(baseRoute(i, j), reach(i), reach(j) + 2);

  const toneOf = (i, j) => flow.tones?.[`${i}-${j}`] || flow.tones?.[`${j}-${i}`] || null;

  // Connections, and the direction(s) each is used in across the lesson.
  const edges = useMemo(() => {
    const set = new Map();
    lesson.scenes.forEach((s, k) => {
      if (s.from === s.to) return;
      const a = Math.min(s.from, s.to), b = Math.max(s.from, s.to);
      const key = `${a}-${b}`;
      const e = set.get(key) || { a, b, fwd: false, back: false, first: k };
      if (s.from === a) e.fwd = true;
      else e.back = true;
      set.set(key, e);
    });
    return [...set.values()];
  }, [lesson]);

  const shown = lesson.scenes.slice(0, sceneIndex + 1);
  const visited = new Set();
  shown.forEach((s) => (visited.add(s.from), visited.add(s.to)));

  const self = scene.from === scene.to;
  const activeTone = self ? flow.nodes?.[scene.from]?.tone || null : toneOf(scene.from, scene.to);
  const activeRoute = self ? null : route(scene.from, scene.to);

  // Painter's order: draw actors further back first.
  const order = lesson.actors.map((_, i) => i).sort((a, b) => grid[a].gx + grid[a].gy - (grid[b].gx + grid[b].gy));

  // Lane bands, in screen space. The label goes inside the band (top edge, or
  // bottom edge for lanes below the middle, clear of incoming arrows) or just
  // outside it ('above' / 'below'); labelU centres it on a column, labelEnd
  // right-aligns it.
  const lanes = (flow.lanes || []).map((ln) => {
    const g0 = toGrid([ln.u[0], ln.v[0]]), g1 = toGrid([ln.u[1], ln.v[1]]);
    const p0 = pts.project(g0.gx, g0.gy), p1 = pts.project(g1.gx, g1.gy);
    const x = Math.min(p0.x, p1.x), y = Math.min(p0.y, p1.y), w = Math.abs(p1.x - p0.x), h = Math.abs(p1.y - p0.y);
    const at = ln.labelAt || (ln.v[0] >= 0 ? 'bottom' : 'top');
    const outside = at === 'above' || at === 'below';
    const ly = { top: y + 22, bottom: y + h - 12, above: y - 9, below: y + h + 17 }[at];
    let lx = x + 16, anchor = 'start';
    if (ln.labelEnd) (lx = x + w - 16), (anchor = 'end');
    else if (ln.labelU != null) (lx = pts.project(ln.labelU, -ln.labelU).x), (anchor = 'middle');
    else if (outside) (lx = x + w / 2), (anchor = 'middle');
    return { ...ln, x, y, w, h, lx, ly, anchor };
  });

  const marker = (tone, on) => `url(#${uid}-arr-${on ? 'on-' : ''}${tone || 'n'})`;

  return (
    <svg className="stage-svg iso" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scene: ${scene.title}`} style={{ '--h': hue }}>
      <defs>
        <pattern id={`${uid}-floor`} width="56" height="32.33" patternUnits="userSpaceOnUse">
          <path d="M0 16.17 L28 0 L56 16.17 L28 32.33 Z" fill="none" className="floor-line" />
        </pattern>
        <radialGradient id={`${uid}-fade`} cx="50%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}-mask`}>
          <rect width={W} height={H} fill={`url(#${uid}-fade)`} />
        </mask>
        <filter id={`${uid}-glow`} x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        {TONES.flatMap((t) =>
          [false, true].map((on) => (
            <marker
              key={t + on}
              id={`${uid}-arr-${on ? 'on-' : ''}${t}`}
              viewBox="0 0 12 12"
              refX="8"
              refY="6"
              markerWidth={on ? 4 : 4.6}
              markerHeight={on ? 4 : 4.6}
              orient="auto-start-reverse"
              markerUnits="strokeWidth"
            >
              <path d="M1 1.5 L10.5 6 L1 10.5 L3.5 6 Z" className={`arr-head tone-${t} ${on ? 'on' : ''}`} />
            </marker>
          )),
        )}
      </defs>
      <rect width={W} height={H} fill={`url(#${uid}-floor)`} mask={`url(#${uid}-mask)`} />

      {lanes.map((ln, k) => (
        <g key={`lane-${k}`} className={`lane tone-${ln.tone || 'n'}`}>
          <rect x={ln.x} y={ln.y} width={ln.w} height={ln.h} rx="22" className="lane-band" />
          {ln.label && (
            <text x={ln.lx} y={ln.ly} textAnchor={ln.anchor} className="lane-label">
              {ln.label}
            </text>
          )}
        </g>
      ))}

      {edges.map((e) => {
        const tone = toneOf(e.a, e.b);
        const seen = shown.some((s) => (s.from === e.a && s.to === e.b) || (s.from === e.b && s.to === e.a));
        // Draw in the direction of first use so a one-way arrow points the right way.
        const [i, j] = lesson.scenes[e.first].from === e.a ? [e.a, e.b] : [e.b, e.a];
        return (
          <path
            key={`${e.a}-${e.b}`}
            d={toPath(route(i, j))}
            className={`iso-edge tone-${tone || 'n'} ${seen ? 'seen' : ''}`}
            markerEnd={marker(tone)}
            markerStart={e.fwd && e.back ? marker(tone) : undefined}
          />
        );
      })}
      {activeRoute && (
        <g key={`a-${sceneIndex}`} className={`active-edge tone-${activeTone || 'n'}`}>
          <path d={toPath(activeRoute)} className="iso-edge-glow" filter={`url(#${uid}-glow)`} />
          <path d={toPath(activeRoute)} className="iso-edge-active" markerEnd={marker(activeTone, true)} />
        </g>
      )}

      {order.map((i) => {
        const node = flow.nodes?.[i] || {};
        const k = kinds[i];
        const kh = node.tone ? TONE_HUE[node.tone] : k.type === 'service' ? hue : KIND_HUE[k.type];
        return (
          <IsoActor
            key={lesson.actors[i] + i}
            x={pts.at[i].x}
            y={pts.at[i].y}
            name={lesson.actors[i]}
            kind={k}
            hue={kh}
            tone={node.tone}
            mark={node.mark}
            active={i === scene.from || i === scene.to}
            seen={visited.has(i)}
          />
        );
      })}

      <Packet
        key={`packet-${sceneIndex}`}
        route={activeRoute}
        at={pts.at[scene.from]}
        lift={kinds[scene.from].height}
        label={scene.packet}
        tone={activeTone}
      />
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

// A labelled badge that rides the route (or bobs above one actor).
function Packet({ route, at, lift, label, tone }) {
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
    <g className={`packet tone-${tone || 'n'}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <line x1="0" y1="12" x2="0" y2="24" className="packet-stem" />
      <ellipse cx="0" cy="26" rx="7" ry="3.5" className="packet-dot" />
      <rect x={-w / 2} y="-13" width={w} height="26" rx="13" className="packet-pill" />
      <text textAnchor="middle" dy="4.5" className="packet-text">{label}</text>
    </g>
  );
}
