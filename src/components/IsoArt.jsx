import React from 'react';
import { C, S, topFaceMatrix } from './iso.js';

// Simple 24×24 line icons, laid flat on top faces.
const ICONS = {
  service: 'M5 6h14v5H5zM5 13h14v5H5zM8 8.5h.01M8 15.5h.01M12 8.5h4M12 15.5h4',
  store: 'M5 7c0-2 14-2 14 0s-14 2-14 0zM5 7v10c0 2 14 2 14 0V7M5 12c0 2 14 2 14 0',
  wire: 'M3 9h13M13 5l4 4-4 4M21 15H8M11 11l-4 4 4 4',
  brain: 'M12 2.5l2.2 6.3 6.3 2.2-6.3 2.2L12 19.5l-2.2-6.3L3.5 11l6.3-2.2z',
  phone: 'M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',
};

// A box standing on the ground at (x, y): footprint half-size r (grid px), height h.
function Box({ r, h, icon, slab }) {
  const dx = 2 * r * C;
  const top = (yy) => `M0 ${yy - r} L${dx} ${yy} L0 ${yy + r} L${-dx} ${yy} Z`;
  return (
    <g>
      <path d={`M${-dx} 0 L0 ${r} L0 ${r - h} L${-dx} ${-h} Z`} className="iso-left" />
      <path d={`M${dx} 0 L0 ${r} L0 ${r - h} L${dx} ${-h} Z`} className="iso-right" />
      <path d={top(-h)} className="iso-top" />
      {slab ? (
        // Port LEDs along the front edge of a network appliance.
        Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={-dx + 10 + i * 7 * C} cy={-h / 2 + 4 + i * 7 * S} r="1.6" className="iso-led" />
        ))
      ) : null}
      <path d={ICONS[icon]} transform={topFaceMatrix(0, -h, r * 1.15)} className="iso-icon" />
    </g>
  );
}

function Cylinder({ r, h }) {
  const rx = r * 1.25;
  const ry = rx * S * 1.15;
  const bands = [h * 0.33, h * 0.66];
  return (
    <g>
      <path d={`M${-rx} 0 L${-rx} ${-h} A${rx} ${ry} 0 0 0 ${rx} ${-h} L${rx} 0 A${rx} ${ry} 0 0 1 ${-rx} 0 Z`} className="iso-right" />
      <path d={`M${-rx} 0 L${-rx} ${-h} A${rx} ${ry} 0 0 0 0 ${-h + ry} L0 ${ry} A${rx} ${ry} 0 0 1 ${-rx} 0 Z`} className="iso-left" />
      {bands.map((b) => (
        <path key={b} d={`M${-rx} ${-b} A${rx} ${ry} 0 0 0 ${rx} ${-b}`} className="iso-band" />
      ))}
      <ellipse cx="0" cy={-h} rx={rx} ry={ry} className="iso-top" />
      <path d={ICONS.store} transform={topFaceMatrix(0, -h, r * 1.2)} className="iso-icon" />
    </g>
  );
}

// A small person: legs, torso, head and hair, with a soft shadow.
function Person({ seed }) {
  const skin = ['#8a5a3c', '#c58c5c', '#e0b08a', '#6b4128'][seed % 4];
  return (
    <g>
      <rect x="-7.5" y="-20" width="6" height="20" rx="3" className="person-legs" />
      <rect x="1.5" y="-20" width="6" height="20" rx="3" className="person-legs" />
      <rect x="-12" y="-44" width="24" height="28" rx="10" className="person-body" />
      <circle cx="0" cy="-53" r="9.5" fill={skin} />
      <path d="M-9.8 -54 A10 10 0 0 1 9.8 -54 Q 6 -60 0 -60.5 Q -7 -60 -9.8 -54 Z" className="person-hair" />
    </g>
  );
}

// A short stack of paper sheets: prompts, drafts and answers.
function Sheets({ r, h }) {
  const dx = 2 * r * C;
  const sheet = (yy, cls) => (
    <g key={yy} className={cls}>
      <path d={`M${-dx} ${yy} L0 ${yy + r} L0 ${yy + r - 5} L${-dx} ${yy - 5} Z`} className="iso-left" />
      <path d={`M${dx} ${yy} L0 ${yy + r} L0 ${yy + r - 5} L${dx} ${yy - 5} Z`} className="iso-right" />
      <path d={`M0 ${yy - 5 - r} L${dx} ${yy - 5} L0 ${yy - 5 + r} L${-dx} ${yy - 5} Z`} className="iso-top" />
    </g>
  );
  const levels = [0, -(h - 5) / 2, -(h - 5)];
  return (
    <g>
      {levels.map((yy) => sheet(yy))}
      <path d="M6 6h12M6 10h12M6 14h9M6 18h6" transform={topFaceMatrix(0, -h, r * 1.2)} className="iso-icon" />
    </g>
  );
}

export function IsoActor({ x, y, name, kind, hue, active, seen, tone, mark }) {
  const r = 24;
  const labelY = kind.type === 'person' ? 26 : r + 26;
  const seed = [...name].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
      className={`iso-actor kind-${kind.type} ${active ? 'on' : ''} ${seen ? 'seen' : ''}`}
      style={{ '--k': hue }}
    >
      <ellipse cx="0" cy={kind.type === 'person' ? 1 : 4} rx={kind.type === 'person' ? 17 : r * 2.1} ry={kind.type === 'person' ? 6 : r * 1.05} className="iso-shadow" />
      {active && <ellipse cx="0" cy="2" rx={r * 2.6} ry={r * 1.3} className="iso-halo" />}
      {kind.type === 'person' && <Person seed={seed} />}
      {kind.type === 'store' && <Cylinder r={r} h={kind.height} />}
      {kind.type === 'wire' && <Box r={r * 1.1} h={kind.height} icon="wire" slab />}
      {kind.type === 'brain' && <Box r={r * 1.05} h={kind.height} icon="brain" />}
      {kind.type === 'phone' && <Box r={r * 0.8} h={kind.height} icon="phone" />}
      {kind.type === 'service' && <Box r={r} h={kind.height} icon="service" />}
      {kind.type === 'doc' && <Sheets r={r} h={kind.height} />}
      {mark && (
        <g transform={`translate(${r * 1.5} ${-kind.height - 18})`} className={`iso-mark tone-${tone || 'n'}`}>
          <circle r="11" />
          <path d={mark === 'yes' ? 'M-5 0.5 L-1.5 4 L5.5 -3.5' : 'M-4 -4 L4 4 M4 -4 L-4 4'} />
        </g>
      )}
      <text className="iso-label" textAnchor="middle" y={labelY}>{name}</text>
      <text className="iso-role" textAnchor="middle" y={labelY + 16}>{kind.role}</text>
    </g>
  );
}
