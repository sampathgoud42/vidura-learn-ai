import React from 'react';

export default function ModuleCard({ mod, done }) {
  const complete = mod.lessons.filter((l) => done[l.id]).length;
  return (
    <article className="module-card">
      <header>
        <span className="module-code">{mod.code}</span>
        <span className="module-prog">
          {complete}/{mod.lessons.length}
        </span>
      </header>
      <h3>{mod.title}</h3>
      <p className="muted">{mod.blurb}</p>
      <ul className="lesson-list">
        {mod.lessons.map((l) => (
          <li key={l.id}>
            <a href={`#/lesson/${l.id}`} className={done[l.id] ? 'done' : ''}>
              <span className="tick" aria-hidden>
                {done[l.id] ? '✓' : '○'}
              </span>
              <span className="lt">{l.title}</span>
              <span className="ln">{l.scenes.length} scenes</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
