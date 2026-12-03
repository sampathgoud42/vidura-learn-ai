import React, { useMemo, useState } from 'react';
import { tracks, lessons, stats, lessonById } from '../data/index.js';
import { useProgress } from '../store.js';
import ModuleCard from '../components/ModuleCard.jsx';

export default function Home() {
  const prog = useProgress();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const doneCount = Object.keys(prog.done).length;
  const last = prog.last && lessonById[prog.last];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return null;
    return lessons
      .filter((l) => (l.title + ' ' + l.summary + ' ' + l.moduleTitle + ' ' + l.actors.join(' ')).toLowerCase().includes(q))
      .slice(0, 24);
  }, [query]);

  const shown = filter === 'all' ? tracks : tracks.filter((t) => t.id === filter);

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A visual library for engineers</p>
          <h1>
            Watch the ideas <span className="hl">move</span>.
          </h1>
          <p className="lede">
            Step-through lessons on AI agents, cloud, DevOps, algorithms, system design and more. Every lesson is a short sequence of
            scenes: a request leaves one box, lands in another, and a sentence tells you why it matters.
          </p>
          <div className="search">
            <input
              type="search"
              placeholder="Search a concept: RAG, Raft, canary, Key Vault, knapsack…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search lessons"
            />
          </div>
          <div className="hero-cta">
            {last ? (
              <a className="btn primary" href={`#/lesson/${last.id}`}>
                Continue: {last.title} →
              </a>
            ) : (
              <a className="btn primary" href={`#/lesson/${lessons[0].id}`}>
                Start with “{lessons[0].title}” →
              </a>
            )}
            <a className="btn ghost" href="#/practice">
              Practice quizzes
            </a>
          </div>
        </div>
        <div className="hero-stats">
          <Stat n={stats.tracks} label="tracks" />
          <Stat n={stats.modules} label="modules" />
          <Stat n={stats.lessons} label="lessons" />
          <Stat n={stats.scenes} label="scenes" />
          <div className="stat wide">
            <div className="meter">
              <div style={{ width: `${(doneCount / stats.lessons) * 100}%` }} />
            </div>
            <span>
              {doneCount}/{stats.lessons} completed
            </span>
          </div>
        </div>
      </section>

      {results ? (
        <section className="section">
          <h2 className="section-title">
            {results.length} result{results.length === 1 ? '' : 's'} for “{query}”
          </h2>
          <div className="result-list">
            {results.map((l) => (
              <a key={l.id} className="result" href={`#/lesson/${l.id}`}>
                <span className="result-meta">{l.moduleTitle}</span>
                <strong>{l.title}</strong>
                <span className="muted">{l.summary}</span>
              </a>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="filters" role="group" aria-label="Filter by track">
            <button className={`filter ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}>
              All <span>{stats.lessons}</span>
            </button>
            {tracks.map((t) => (
              <button key={t.id} className={`filter ${filter === t.id ? 'on' : ''}`} style={{ '--h': t.hue }} onClick={() => setFilter(t.id)}>
                {t.icon} {t.short}{' '}
                <span>{t.modules.reduce((n, m) => n + m.lessons.length, 0)}</span>
              </button>
            ))}
          </div>

          {shown.map((t) => (
            <section key={t.id} className="section track-section" style={{ '--h': t.hue }}>
              <div className="track-head">
                <div>
                  <p className="eyebrow">
                    {t.icon} Track
                  </p>
                  <h2>
                    <a href={`#/track/${t.id}`}>{t.title}</a>
                  </h2>
                  <p className="muted">{t.tagline}</p>
                </div>
                <a className="btn ghost small" href={`#/track/${t.id}`}>
                  Open track →
                </a>
              </div>
              <div className="module-grid">
                {t.modules.map((m) => (
                  <ModuleCard key={m.id} mod={m} done={prog.done} />
                ))}
              </div>
            </section>
          ))}
        </>
      )}

      <aside className="callout callout-end">
        <div>
          <p className="eyebrow">Career tracks</p>
          <strong>Want to become a Java Developer, a Python Developer or a Test Engineer?</strong>
          <span className="muted"> Role-based courses for all three live on our sister site, CyberBites Academy.</span>
        </div>
        <a className="btn primary" href="https://cyberbites-academy.netlify.app/" target="_blank" rel="noopener noreferrer">
          Visit CyberBites Academy ↗
        </a>
      </aside>
    </div>
  );
}

function Stat({ n, label }) {
  return (
    <div className="stat">
      <strong>{n}</strong>
      <span>{label}</span>
    </div>
  );
}
