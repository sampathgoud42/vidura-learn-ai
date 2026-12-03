import React, { useEffect, useState } from 'react';
import { tracks, trackById } from '../data/index.js';
import { useProgress } from '../store.js';

// Left-hand course tree: numbered, collapsible modules with lesson counts,
// the current lesson highlighted, and overall progress at the bottom.
export default function CourseSidebar({ trackId, lessonId, moduleId, open, onClose }) {
  const track = trackById[trackId];
  const prog = useProgress();
  const [expanded, setExpanded] = useState(() => new Set([moduleId || track.modules[0].id]));

  // Open the module that holds the current lesson whenever it changes.
  useEffect(() => {
    if (moduleId) setExpanded((s) => (s.has(moduleId) ? s : new Set([...s, moduleId])));
  }, [moduleId]);

  const toggle = (id) =>
    setExpanded((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const all = track.modules.flatMap((m) => m.lessons);
  const doneCount = all.filter((l) => prog.done[l.id]).length;

  return (
    <aside className={`course-side ${open ? 'open' : ''}`} aria-label={`${track.title} course outline`}>
      <div className="cs-head">
        <label className="cs-track">
          <span className="sr-only">Course</span>
          <select value={trackId} onChange={(e) => (location.hash = `#/track/${e.target.value}`)}>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </label>
        <span className="cs-count">{all.length} lessons</span>
        <button className="cs-close icon-btn" onClick={onClose} aria-label="Close course outline">
          ✕
        </button>
      </div>

      <ol className="cs-tree">
        {track.modules.map((m, n) => {
          const isOpen = expanded.has(m.id);
          const d = m.lessons.filter((l) => prog.done[l.id]).length;
          return (
            <li key={m.id} className={`cs-mod ${isOpen ? 'is-open' : ''} ${m.id === moduleId ? 'is-current' : ''}`}>
              <button className="cs-mod-btn" onClick={() => toggle(m.id)} aria-expanded={isOpen}>
                <span className="cs-folder" aria-hidden>
                  {isOpen ? '▾' : '▸'}
                </span>
                <span className="cs-mod-t">
                  {String(n + 1).padStart(2, '0')}. {m.title}
                </span>
                <span className="cs-frac">
                  {d}/{m.lessons.length}
                </span>
              </button>
              {isOpen && (
                <ul className="cs-lessons">
                  {m.lessons.map((l) => (
                    <li key={l.id}>
                      <a
                        href={`#/lesson/${l.id}`}
                        className={`cs-lesson ${l.id === lessonId ? 'on' : ''} ${prog.done[l.id] ? 'done' : ''}`}
                        aria-current={l.id === lessonId ? 'page' : undefined}
                        onClick={onClose}
                      >
                        <span className="cs-ico" aria-hidden>
                          {prog.done[l.id] ? '✓' : '▢'}
                        </span>
                        <span>{l.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      <div className="cs-progress">
        <span>Progress</span>
        <span className="cs-meter" role="progressbar" aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={doneCount}>
          <span style={{ width: `${(doneCount / all.length) * 100}%` }} />
        </span>
        <span className="cs-frac">
          {doneCount} / {all.length}
        </span>
      </div>
    </aside>
  );
}
