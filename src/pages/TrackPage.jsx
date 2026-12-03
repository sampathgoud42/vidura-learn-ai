import React, { useState } from 'react';
import { tracks, trackById } from '../data/index.js';
import { useProgress } from '../store.js';
import ModuleCard from '../components/ModuleCard.jsx';
import CourseSidebar from '../components/CourseSidebar.jsx';

export default function TrackPage({ id }) {
  const track = trackById[id];
  const prog = useProgress();
  const [sideOpen, setSideOpen] = useState(false);
  if (!track) return <div className="page narrow"><h1>Track not found</h1><a href="#/">Back</a></div>;

  const all = track.modules.flatMap((m) => m.lessons);
  const complete = all.filter((l) => prog.done[l.id]).length;
  const nextUp = all.find((l) => !prog.done[l.id]) || all[0];
  const minutes = all.reduce((n, l) => n + l.minutes, 0);

  return (
    <div className={`course-shell no-right ${sideOpen ? 'side-open' : ''}`} style={{ '--h': track.hue }}>
      <CourseSidebar trackId={track.id} moduleId={nextUp.moduleId} open={sideOpen} onClose={() => setSideOpen(false)} />
      {sideOpen && <button className="cs-scrim" aria-label="Close course outline" onClick={() => setSideOpen(false)} />}
      <div className="course-center">
      <button className="btn ghost cs-open" onClick={() => setSideOpen(true)} aria-label="Open course outline">☰ Course</button>
      <div className="track-tabs" role="tablist" aria-label="Tracks">
        {tracks.map((t) => (
          <a key={t.id} href={`#/track/${t.id}`} className={t.id === id ? 'on' : ''} style={{ '--h': t.hue }}>
            {t.icon} {t.short}
          </a>
        ))}
      </div>
      <section className="track-hero">
        <p className="eyebrow">{track.icon} Learning path</p>
        <h1>{track.title}</h1>
        <p className="lede">{track.tagline}</p>
        <div className="chips">
          <span className="chip">{track.modules.length} modules</span>
          <span className="chip">{all.length} lessons</span>
          <span className="chip">≈ {Math.round(minutes / 6) / 10} hours</span>
          <span className="chip">{complete} done</span>
        </div>
        <div className="meter big">
          <div style={{ width: `${(complete / all.length) * 100}%` }} />
        </div>
        <div className="hero-cta">
          <a className="btn primary" href={`#/lesson/${nextUp.id}`}>
            {complete ? 'Continue' : 'Start'}: {nextUp.title} →
          </a>
          <a className="btn ghost" href={`#/practice/${track.id}`}>
            Practice this track
          </a>
        </div>
      </section>

      <ol className="path">
        {track.modules.map((m, n) => (
          <li key={m.id} className="path-step">
            <span className="path-dot">{n + 1}</span>
            <ModuleCard mod={m} done={prog.done} />
          </li>
        ))}
      </ol>
      </div>
    </div>
  );
}
