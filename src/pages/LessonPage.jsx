import React, { useCallback, useEffect, useRef, useState } from 'react';
import Stage from '../components/Stage.jsx';
import PromptCompare from '../components/PromptCompare.jsx';
import { lessonById, trackById, neighbours, videoSearchUrl } from '../data/index.js';
import { progress, useProgress, getPlayPrefs, savePlayPref } from '../store.js';

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
// Browsers only allow speech after the person has interacted with the page.
const hasActivated = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;

export default function LessonPage({ id }) {
  const lesson = lessonById[id];
  const prog = useProgress();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(() => getPlayPrefs().guided);
  const [narrate, setNarrate] = useState(() => canSpeak && getPlayPrefs().sound);
  const [soundReady, setSoundReady] = useState(hasActivated);
  const speaking = narrate && soundReady;
  const [showRecap, setShowRecap] = useState(false);
  const timer = useRef();

  useEffect(() => {
    if (lesson) progress.setLast(lesson.id);
  }, [lesson]);

  const total = lesson ? lesson.scenes.length : 0;
  const go = useCallback(
    (n) => {
      if (n >= total) {
        setPlaying(false);
        setShowRecap(true);
        return;
      }
      setShowRecap(false);
      setI(Math.max(0, n));
    },
    [total]
  );

  // The learner's own toggles are saved as the default for later lessons.
  const toggleGuided = useCallback(() => {
    setPlaying((p) => {
      savePlayPref('guided', !p);
      return !p;
    });
  }, []);
  const toggleSound = useCallback(() => {
    setNarrate((v) => {
      savePlayPref('sound', !v);
      return !v;
    });
  }, []);

  // Unlock narration on the first click, tap or key press. Speaking an empty
  // utterance inside the gesture also primes iOS Safari.
  useEffect(() => {
    if (soundReady || !canSpeak) return;
    const unlock = () => {
      try {
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(''));
      } catch {
        /* ignore */
      }
      setSoundReady(true);
    };
    const opts = { capture: true, once: true };
    window.addEventListener('pointerdown', unlock, opts);
    window.addEventListener('keydown', unlock, opts);
    return () => {
      window.removeEventListener('pointerdown', unlock, opts);
      window.removeEventListener('keydown', unlock, opts);
    };
  }, [soundReady]);

  // Optional narration with the browser's built-in speech synthesis.
  useEffect(() => {
    if (!lesson || !speaking || showRecap) return;
    const s = lesson.scenes[i];
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${s.title}. ${s.text}`);
    u.rate = 1.02;
    if (playing) u.onend = () => (timer.current = setTimeout(() => go(i + 1), 600));
    // If the browser still refuses speech, fall back to the reading timer
    // until the next interaction instead of stalling silently.
    u.onerror = (e) => {
      if (e.error === 'not-allowed') setSoundReady(false);
      else if (playing && e.error !== 'interrupted' && e.error !== 'canceled') timer.current = setTimeout(() => go(i + 1), 600);
    };
    window.speechSynthesis.speak(u);
    return () => {
      window.speechSynthesis.cancel();
      clearTimeout(timer.current);
    };
  }, [i, speaking, playing, showRecap, lesson, go]);

  // Guided auto-play without narration: advance on a reading-time timer.
  useEffect(() => {
    if (!lesson || !playing || speaking || showRecap) return;
    const words = lesson.scenes[i].text.split(' ').length;
    timer.current = setTimeout(() => go(i + 1), Math.max(3500, words * 330));
    return () => clearTimeout(timer.current);
  }, [i, playing, speaking, showRecap, lesson, go]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, button')) return;
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
      if (e.key === ' ') {
        e.preventDefault();
        toggleGuided();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [i, go, toggleGuided]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!lesson) {
    return (
      <div className="page narrow">
        <h1>Lesson not found</h1>
        <a href="#/">Back to the library</a>
      </div>
    );
  }

  const track = trackById[lesson.trackId];
  const { prev, next } = neighbours(lesson.id);
  const scene = lesson.scenes[i];
  const done = !!prog.done[lesson.id];

  return (
    <div className="page lesson" style={{ '--h': track.hue }}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/">Library</a>
        <span>/</span>
        <a href={`#/track/${track.id}`}>{track.title}</a>
        <span>/</span>
        <span>{lesson.moduleTitle}</span>
      </nav>

      <header className="lesson-head">
        <div>
          <div className="eyebrow">{lesson.moduleCode}</div>
          <h1>{lesson.title}</h1>
          <p className="lede">{lesson.summary}</p>
        </div>
        <div className="chips">
          <span className="chip">{lesson.level}</span>
          <span className="chip">{lesson.minutes} min</span>
          <span className="chip">{total} scenes</span>
          {done && <span className="chip ok">✓ Completed</span>}
        </div>
      </header>

      <section className="stage-card">
        {!showRecap ? (
          <>
            <div className="stage-top">
              <span className="scene-count">
                Scene {i + 1} / {total}
              </span>
              <h2 className="scene-title">{scene.title}</h2>
            </div>
            <div className="stage-scroll">
              <Stage lesson={lesson} sceneIndex={i} hue={track.hue} />
            </div>
            <p className="narration" aria-live="polite">{scene.text}</p>
          </>
        ) : (
          <Recap lesson={lesson} next={next} done={done} />
        )}

        <ol className="scene-rail">
          {lesson.scenes.map((s, n) => (
            <li key={n}>
              <button className={`rail-dot ${n === i && !showRecap ? 'on' : ''} ${n < i || showRecap ? 'past' : ''}`} onClick={() => go(n)} title={s.title}>
                <span className="rail-n">{n + 1}</span>
                <span className="rail-t">{s.title}</span>
              </button>
            </li>
          ))}
          <li>
            <button className={`rail-dot ${showRecap ? 'on' : ''}`} onClick={() => go(total)} title="Recap & quiz">
              <span className="rail-n">★</span>
              <span className="rail-t">Recap</span>
            </button>
          </li>
        </ol>

        <div className="controls">
          <button className="btn ghost" onClick={() => (showRecap ? go(total - 1) : go(i - 1))} disabled={i === 0 && !showRecap}>
            ← Back
          </button>
          <div className="toggles">
            <button className={`btn soft toggle ${playing ? 'on' : ''}`} onClick={toggleGuided} aria-pressed={playing} title={playing ? 'Guided play is on: click to pause' : 'Guided play is off: click to start'}>
              {playing ? '❚❚ Guided play on' : '▶ Guided play off'}
            </button>
            {canSpeak && (
              <button className={`btn soft toggle ${narrate ? 'on' : ''}`} onClick={toggleSound} aria-pressed={narrate} title={narrate ? 'Read aloud is on: click to mute' : 'Read aloud is off: click to turn on'}>
                {narrate ? '🔊 Read aloud on' : '🔇 Read aloud off'}
              </button>
            )}
            {narrate && !soundReady && !showRecap && (
              <span className="sound-hint" role="status">Tap anywhere to start the sound</span>
            )}
          </div>
          {!showRecap ? (
            <button className="btn primary" onClick={() => go(i + 1)}>
              {i === total - 1 ? 'Recap →' : 'Next →'}
            </button>
          ) : next ? (
            <a className="btn primary" href={`#/lesson/${next.id}`}>
              Next lesson →
            </a>
          ) : (
            <a className="btn primary" href="#/">
              Library →
            </a>
          )}
        </div>
      </section>

      {lesson.compare && <PromptCompare compare={lesson.compare} />}

      <div className="lesson-foot">
        {prev ? <a href={`#/lesson/${prev.id}`}>← {prev.title}</a> : <span />}
        {next ? <a href={`#/lesson/${next.id}`}>{next.title} →</a> : <span />}
      </div>
    </div>
  );
}

function Recap({ lesson, next, done }) {
  const prog = useProgress();
  const [picked, setPicked] = useState(null);
  const q = lesson.quiz;
  const answered = picked !== null;

  const pick = (n) => {
    if (answered) return;
    setPicked(n);
    progress.setQuiz(lesson.id, n === q.answer);
  };

  return (
    <div className="recap">
      <div className="recap-grid">
        <div>
          <h2>Key takeaways</h2>
          <ul className="takeaways">
            {lesson.takeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="recap-actions">
            <button className={`btn ${done ? 'soft on' : 'primary'}`} onClick={() => progress.markDone(lesson.id, !done)}>
              {done ? '✓ Marked complete' : 'Mark lesson complete'}
            </button>
            <a className="btn ghost" href={videoSearchUrl(lesson)} target="_blank" rel="noreferrer noopener">
              ▶ Find video explainers
            </a>
          </div>
          {prog.quiz[lesson.id] !== undefined && !answered && (
            <p className="muted small">Earlier attempt: {prog.quiz[lesson.id] ? 'correct' : 'not quite'}.</p>
          )}
        </div>
        {q && (
          <div className="quiz">
            <h2>Check yourself</h2>
            <p className="quiz-q">{q.q}</p>
            <div className="quiz-opts">
              {q.options.map((o, n) => {
                const cls = answered ? (n === q.answer ? 'right' : n === picked ? 'wrong' : 'dim') : '';
                return (
                  <button key={n} className={`opt ${cls}`} onClick={() => pick(n)} disabled={answered}>
                    <span className="opt-key">{String.fromCharCode(65 + n)}</span>
                    {o}
                  </button>
                );
              })}
            </div>
            {answered && (
              <p className={`quiz-why ${picked === q.answer ? 'good' : 'bad'}`}>
                {picked === q.answer ? 'Correct. ' : 'Not quite. '}
                {q.why}
              </p>
            )}
          </div>
        )}
      </div>
      {next && (
        <p className="muted small">
          Up next: <a href={`#/lesson/${next.id}`}>{next.title}</a>
        </p>
      )}
    </div>
  );
}
