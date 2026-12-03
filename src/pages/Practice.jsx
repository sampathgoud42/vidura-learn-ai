import React, { useMemo, useState } from 'react';
import { tracks, trackById } from '../data/index.js';
import { progress, useProgress } from '../store.js';

const SIZE = 10;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Practice({ trackId }) {
  const prog = useProgress();
  const track = trackId && trackById[trackId];

  if (!track) {
    return (
      <div className="page">
        <section className="track-hero">
          <p className="eyebrow">Practice</p>
          <h1>Quick-fire quizzes</h1>
          <p className="lede">Ten questions drawn at random from a track's lessons. Your best score is saved in this browser.</p>
        </section>
        <div className="practice-grid">
          {tracks.map((t) => {
            const n = t.modules.reduce((s, m) => s + m.lessons.length, 0);
            return (
              <a key={t.id} className="practice-card" href={`#/practice/${t.id}`} style={{ '--h': t.hue }}>
                <span className="pc-icon">{t.icon}</span>
                <strong>{t.title}</strong>
                <span className="muted">{n} questions in the pool</span>
                <span className="pc-best">{prog.practice[t.id] != null ? `Best: ${prog.practice[t.id]}%` : 'Not attempted'}</span>
              </a>
            );
          })}
        </div>
      </div>
    );
  }
  return <Quiz key={track.id} track={track} />;
}

function Quiz({ track }) {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(
    () =>
      shuffle(track.modules.flatMap((m) => m.lessons).filter((l) => l.quiz))
        .slice(0, SIZE)
        .map((l) => ({ lesson: l, ...l.quiz })),
    [track, seed]
  );
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const finished = i >= questions.length;

  const restart = () => {
    setSeed((s) => s + 1);
    setI(0);
    setPicked(null);
    setScore(0);
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="page narrow" style={{ '--h': track.hue }}>
        <section className="result-card">
          <p className="eyebrow">{track.title}</p>
          <h1>{pct}%</h1>
          <p className="lede">
            {score} of {questions.length} correct.{' '}
            {pct >= 80 ? 'Strong grasp. Try another track.' : pct >= 50 ? 'Good base. Revisit the lessons you missed.' : 'Worth replaying a few lessons first.'}
          </p>
          <div className="hero-cta">
            <button className="btn primary" onClick={restart}>
              Try a new set
            </button>
            <a className="btn ghost" href="#/practice">
              All quizzes
            </a>
          </div>
        </section>
      </div>
    );
  }

  const q = questions[i];
  const answered = picked !== null;
  const choose = (n) => {
    if (answered) return;
    setPicked(n);
    if (n === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    const last = i + 1 >= questions.length;
    if (last) progress.setPractice(track.id, Math.round(((score) / questions.length) * 100));
    setPicked(null);
    setI(i + 1);
  };

  return (
    <div className="page narrow" style={{ '--h': track.hue }}>
      <nav className="crumbs">
        <a href="#/practice">Practice</a>
        <span>/</span>
        <span>{track.title}</span>
      </nav>
      <section className="quiz big">
        <div className="quiz-top">
          <span>
            Question {i + 1} of {questions.length}
          </span>
          <span>Score {score}</span>
        </div>
        <div className="meter">
          <div style={{ width: `${(i / questions.length) * 100}%` }} />
        </div>
        <p className="quiz-q">{q.q}</p>
        <div className="quiz-opts">
          {q.options.map((o, n) => {
            const cls = answered ? (n === q.answer ? 'right' : n === picked ? 'wrong' : 'dim') : '';
            return (
              <button key={n} className={`opt ${cls}`} onClick={() => choose(n)} disabled={answered}>
                <span className="opt-key">{String.fromCharCode(65 + n)}</span>
                {o}
              </button>
            );
          })}
        </div>
        {answered && (
          <>
            <p className={`quiz-why ${picked === q.answer ? 'good' : 'bad'}`}>
              {picked === q.answer ? 'Correct. ' : 'Not quite. '}
              {q.why} <a href={`#/lesson/${q.lesson.id}`}>Review “{q.lesson.title}”</a>
            </p>
            <button className="btn primary" onClick={next}>
              {i + 1 >= questions.length ? 'See result' : 'Next question →'}
            </button>
          </>
        )}
      </section>
    </div>
  );
}
