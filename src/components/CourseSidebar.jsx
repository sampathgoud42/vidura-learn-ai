import React, { useEffect, useRef, useState } from 'react';
import { tracks, trackById, stats } from '../data/index.js';
import { useProgress } from '../store.js';

// Left-hand outline of the whole library: every track, its numbered modules,
// and their lessons. Everything starts collapsed except the track and module
// that hold the lesson in progress.
export default function CourseSidebar({ trackId, lessonId, moduleId, open, onClose }) {
  const track = trackById[trackId];
  const prog = useProgress();
  const [openTracks, setOpenTracks] = useState(() => new Set([trackId]));
  const [openMods, setOpenMods] = useState(() => new Set(moduleId ? [moduleId] : []));

  // When the learner moves to another lesson, open its track and module too.
  useEffect(() => {
    setOpenTracks((s) => (s.has(trackId) ? s : new Set([...s, trackId])));
  }, [trackId]);
  useEffect(() => {
    if (moduleId) setOpenMods((s) => (s.has(moduleId) ? s : new Set([...s, moduleId])));
  }, [moduleId]);

  // Keep the current lesson visible inside the outline without moving the page.
  const treeRef = useRef(null);
  useEffect(() => {
    const tree = treeRef.current;
    const on = tree && tree.querySelector('.cs-lesson.on');
    if (!on) return;
    const t = tree.getBoundingClientRect();
    const r = on.getBoundingClientRect();
    if (r.top < t.top || r.bottom > t.bottom) tree.scrollTop += r.top - t.top - t.height / 3;
  }, [lessonId]);

  const flip = (setter, id) =>
    setter((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const doneIn = (list) => list.filter((l) => prog.done[l.id]).length;
  const trackLessons = track.modules.flatMap((m) => m.lessons);
  const trackDone = doneIn(trackLessons);

  return (
    <aside className={`course-side ${open ? 'open' : ''}`} aria-label="Course outline">
      <div className="cs-head">
        <a className="cs-title" href="#/">
          Library
        </a>
        <span className="cs-count">{stats.lessons} lessons</span>
        <button className="cs-close icon-btn" onClick={onClose} aria-label="Close course outline">
          ✕
        </button>
      </div>

      <ul className="cs-tree" ref={treeRef}>
        {tracks.map((t) => {
          const tOpen = openTracks.has(t.id);
          const all = t.modules.flatMap((m) => m.lessons);
          return (
            <li key={t.id} className={`cs-track-item ${t.id === trackId ? 'is-current' : ''}`} style={{ '--h': t.hue }}>
              <button className="cs-row cs-track-btn" onClick={() => flip(setOpenTracks, t.id)} aria-expanded={tOpen}>
                <span className="cs-folder" aria-hidden>
                  {tOpen ? '▾' : '▸'}
                </span>
                <span className="cs-icon" aria-hidden>
                  {t.icon}
                </span>
                <span className="cs-mod-t">{t.title}</span>
                <span className="cs-frac">
                  {doneIn(all)}/{all.length}
                </span>
              </button>

              {tOpen && (
                <ol className="cs-mods">
                  <li>
                    <a className="cs-overview" href={`#/track/${t.id}`} onClick={onClose}>
                      Track overview
                    </a>
                  </li>
                  {t.modules.map((m, n) => {
                    const mOpen = openMods.has(m.id);
                    return (
                      <li key={m.id} className={`cs-mod ${m.id === moduleId ? 'is-current' : ''}`}>
                        <button className="cs-row cs-mod-btn" onClick={() => flip(setOpenMods, m.id)} aria-expanded={mOpen}>
                          <span className="cs-folder" aria-hidden>
                            {mOpen ? '▾' : '▸'}
                          </span>
                          <span className="cs-mod-t">
                            {String(n + 1).padStart(2, '0')}. {m.title}
                          </span>
                          <span className="cs-frac">
                            {doneIn(m.lessons)}/{m.lessons.length}
                          </span>
                        </button>
                        {mOpen && (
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
              )}
            </li>
          );
        })}
      </ul>

      <div className="cs-progress" title={`${track.title} progress`}>
        <span>{track.short}</span>
        <span className="cs-meter" role="progressbar" aria-label={`${track.title} progress`} aria-valuemin={0} aria-valuemax={trackLessons.length} aria-valuenow={trackDone}>
          <span style={{ width: `${(trackDone / trackLessons.length) * 100}%` }} />
        </span>
        <span className="cs-frac">
          {trackDone} / {trackLessons.length}
        </span>
      </div>
    </aside>
  );
}
