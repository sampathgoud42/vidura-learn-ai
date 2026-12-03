import React, { useCallback, useEffect, useRef, useState } from 'react';
import Stage from '../components/Stage.jsx';
import PromptCompare from '../components/PromptCompare.jsx';
import CourseSidebar from '../components/CourseSidebar.jsx';
import VersusPanel from '../components/VersusPanel.jsx';
import { lessonById, trackById, neighbours, videoSearchUrl } from '../data/index.js';
import { progress, useProgress, getPlayPrefs, savePlayPref } from '../store.js';

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
// Browsers only allow speech after the person has interacted with the page.
// Chrome can garbage-collect an utterance mid-sentence and then never fire its
// end event, which stalled guided play. Holding a reference prevents that.
let liveUtterance = null;
// Speech belongs to the page: stop it when the page is closed, reloaded or
// left, and clear anything an earlier page left in the browser's queue.
if (canSpeak) {
  const hush = () => window.speechSynthesis.cancel();
  hush();
  window.addEventListener('pagehide', hush);
  window.addEventListener('beforeunload', hush);
}
const hasActivated = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;

export default function LessonPage({ id }) {
  const lesson = lessonById[id];
  const prog = useProgress();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(() => getPlayPrefs().guided);
  const [narrate, setNarrate] = useState(() => canSpeak && getPlayPrefs().sound);
  const [soundReady, setSoundReady] = useState(hasActivated);
  const [speechFailed, setSpeechFailed] = useState(false);
  // Pause narration and guided play while the tab is hidden; resume the
  // current step when the learner comes back.
  const [pageHidden, setPageHidden] = useState(() => document.hidden);
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && canSpeak) window.speechSynthesis.cancel();
      setPageHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const speaking = narrate && soundReady && !speechFailed;
  // First visit with read aloud on: hold guided play until the first click unlocks sound.
  const waitingToStart = narrate && canSpeak && !soundReady;
  const [showRecap, setShowRecap] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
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
    setSpeechFailed(false);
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
  // Chrome can drop a speak() that follows cancel() too closely, and some
  // systems never fire start/end at all, so there is a short delay before
  // speaking, a watchdog for speech that never starts, and a backstop timer
  // so guided play can never stall on a silent browser.
  useEffect(() => {
    if (!lesson || !speaking || showRecap || pageHidden) return;
    const s = lesson.scenes[i];
    const synth = window.speechSynthesis;
    const words = `${s.title} ${s.text}`.split(/\s+/).length;
    let started = false;
    let finished = false;
    const timers = [];
    const advance = (delay) => {
      if (finished) return;
      finished = true;
      if (playing) timers.push(setTimeout(() => go(i + 1), delay));
    };
    synth.cancel();
    const u = new SpeechSynthesisUtterance(`${s.title}. ${s.text}`);
    u.rate = 1.02;
    u.lang = document.documentElement.lang || 'en-US';
    liveUtterance = u;
    u.onstart = () => (started = true);
    u.onend = () => advance(600);
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      if (e.error === 'not-allowed') setSoundReady(false);
      else setSpeechFailed(true);
    };
    timers.push(
      setTimeout(() => {
        synth.resume(); // un-sticks Chrome when it was left paused
        synth.speak(u);
      }, 120)
    );
    // Nothing heard after 4 s: treat speech as unavailable and use the reading timer.
    timers.push(setTimeout(() => !started && setSpeechFailed(true), 4000));
    // Backstop: never wait longer than a slow reading of the step.
    timers.push(setTimeout(() => advance(0), 4000 + words * 520));
    return () => {
      timers.forEach(clearTimeout);
      synth.cancel();
    };
  }, [i, speaking, playing, showRecap, lesson, go, pageHidden]);

  // Guided auto-play without narration: advance on a reading-time timer.
  // With read aloud on, wait for the first click so the lesson starts with sound.
  useEffect(() => {
    if (!lesson || !playing || speaking || showRecap || waitingToStart || pageHidden) return;
    const words = lesson.scenes[i].text.split(' ').length;
    timer.current = setTimeout(() => go(i + 1), Math.max(3500, words * 330));
    return () => clearTimeout(timer.current);
  }, [i, playing, speaking, showRecap, lesson, go, waitingToStart, pageHidden]);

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
  const mod = track.modules.find((m) => m.id === lesson.moduleId);
  const modNo = track.modules.indexOf(mod) + 1;
  const posInMod = mod.lessons.findIndex((l) => l.id === lesson.id) + 1;
  // A "key idea" for each step: the takeaways spread evenly across the scenes.
  const keyIdea = lesson.takeaways[Math.min(lesson.takeaways.length - 1, Math.floor((i * lesson.takeaways.length) / total))];
  // How many hops each actor has taken part in so far (the right-hand stats card).
  const hops = lesson.actors.map((a, n) => lesson.scenes.slice(0, (showRecap ? total : i + 1)).filter((s) => s.from === n || s.to === n).length);
  const maxHop = Math.max(1, ...hops);
  const nextLabel = showRecap ? (next ? `Next lesson: ${next.title}` : 'Back to the library') : i === total - 1 ? 'Next: Recap & quiz' : `Next: ${lesson.scenes[i + 1].title}`;

  return (
    <div className={`course-shell ${sideOpen ? 'side-open' : ''}`} style={{ '--h': track.hue }}>
      <CourseSidebar trackId={track.id} lessonId={lesson.id} moduleId={lesson.moduleId} open={sideOpen} onClose={() => setSideOpen(false)} />
      {sideOpen && <button className="cs-scrim" aria-label="Close course outline" onClick={() => setSideOpen(false)} />}

      <div className="course-center">
        <header className="cc-head">
          <button className="btn ghost cs-open" onClick={() => setSideOpen(true)} aria-label="Open course outline">
            ☰ Course
          </button>
          <div className="cc-title">
            <h1>{lesson.title}</h1>
            <p className="lede">{lesson.summary}</p>
          </div>
          <div className="cc-badge">
            <span className="cc-mod">
              <b>{String(modNo).padStart(2, '0')}</b> {lesson.moduleTitle}
            </span>
            <span className="cc-pos">
              Lesson {posInMod} of {mod.lessons.length} · {lesson.level} · {lesson.minutes} min{done ? ' · ✓ done' : ''}
            </span>
          </div>
        </header>

        <section className="stage-card cc-stage">
          {!showRecap ? (
            <div className="stage-scroll">
              <Stage lesson={lesson} sceneIndex={i} hue={track.hue} />
            </div>
          ) : (
            <Recap lesson={lesson} next={next} done={done} />
          )}
          {!showRecap && waitingToStart && (
            <button className="start-overlay" onClick={() => setSoundReady(true)}>
              <span className="start-play" aria-hidden>▶</span>
              <span>Start lesson with sound</span>
            </button>
          )}
        </section>

        <section className="cc-steps" aria-label="In this lesson">
          <div className="cc-steps-head">
            <span className="eyebrow">In this lesson</span>
            <span className="muted small">
              <kbd>←</kbd> <kbd>→</kbd> to step · {showRecap ? 'Recap' : `Step ${i + 1} of ${total}`}
            </span>
          </div>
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
        </section>

        {lesson.compare && <PromptCompare compare={lesson.compare} />}
        {lesson.versus && <VersusPanel versus={lesson.versus} />}

        <div className="lesson-foot">
          {prev ? <a href={`#/lesson/${prev.id}`}>← {prev.title}</a> : <span />}
          {next ? <a href={`#/lesson/${next.id}`}>{next.title} →</a> : <span />}
        </div>
      </div>

      <aside className="course-right" aria-label="Step details">
        <section className="cr-card cr-step">
          <div className="cr-top">
            <span className="eyebrow">{showRecap ? 'Recap' : `Step ${i + 1} / ${total}`}</span>
            <span className="cr-tag">{showRecap ? 'Quiz' : scene.packet}</span>
          </div>
          <h2 className="cr-title">{showRecap ? 'Recap & quiz' : scene.title}</h2>
          <p className="narration" aria-live="polite">
            {showRecap ? 'Review the key takeaways, answer the question, and mark the lesson complete.' : scene.text}
          </p>
          <div className="cr-notice">
            <span className="cr-bulb" aria-hidden>💡</span>
            <div>
              <span className="eyebrow">Key idea</span>
              <p>{showRecap ? lesson.takeaways[0] : keyIdea}</p>
            </div>
          </div>
          <div className="cr-nav">
            <button className="btn ghost" onClick={() => (showRecap ? go(total - 1) : go(i - 1))} disabled={i === 0 && !showRecap}>
              ← Back
            </button>
            {!showRecap ? (
              <button className="btn primary cr-next" onClick={() => go(i + 1)}>
                <span>{nextLabel}</span> <span aria-hidden>→</span>
              </button>
            ) : (
              <a className="btn primary cr-next" href={next ? `#/lesson/${next.id}` : '#/'}>
                <span>{nextLabel}</span> <span aria-hidden>→</span>
              </a>
            )}
          </div>
          <div className="toggles">
            <button className={`btn soft toggle ${playing ? 'on' : ''}`} onClick={toggleGuided} aria-pressed={playing} title={playing ? 'Guided play is on: click to pause' : 'Guided play is off: click to start'}>
              {playing ? '❚❚ Guided play on' : '▶ Guided play off'}
            </button>
            {canSpeak && (
              <button className={`btn soft toggle ${narrate ? 'on' : ''}`} onClick={toggleSound} aria-pressed={narrate} title={narrate ? 'Read aloud is on: click to mute' : 'Read aloud is off: click to turn on'}>
                {narrate ? '🔊 Read aloud on' : '🔇 Read aloud off'}
              </button>
            )}
            {narrate && speechFailed && !showRecap && (
              <span className="sound-hint muted" role="status">This browser did not play speech, so steps move on a reading timer.</span>
            )}
            {narrate && !soundReady && !showRecap && (
              <span className="sound-hint" role="status">Press Start, or tap anywhere, to begin with sound</span>
            )}
          </div>
        </section>

        {lesson.code ? (
          <section className="cr-card cr-pseudo">
            <h3 className="cr-h">☰ Pseudocode</h3>
            <ol className="cr-code pseudo" aria-label="Pseudocode, current step highlighted">
              {lesson.code.lines.map((line, n) => {
                const hl = !showRecap && (lesson.code.hl[i] || []).includes(n + 1);
                return (
                  <li key={n} className={hl ? 'on' : ''} aria-current={hl ? 'step' : undefined}>
                    <span className="cr-ln">{n + 1}</span>
                    <code>{line.replace(/(\S)\s{3,}\/\//, '$1  //') || ' '}</code>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : (
          <section className="cr-card cr-flow">
            <h3 className="cr-h">☰ Scene flow</h3>
            <ol className="cr-code">
              {lesson.scenes.map((s, n) => (
                <li key={n} className={n === i && !showRecap ? 'on' : n < i || showRecap ? 'past' : ''}>
                  <button onClick={() => go(n)}>
                    <span className="cr-ln">{n + 1}</span>
                    <span className="cr-from">{lesson.actors[s.from]}</span>
                    {s.from !== s.to && (
                      <>
                        <span className="cr-arrow"> → </span>
                        <span className="cr-to">{lesson.actors[s.to]}</span>
                      </>
                    )}
                    <span className="cr-pkt">: {s.packet}</span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        )}

        {lesson.code?.examples && (
          <section className="cr-card cr-examples">
            <h3 className="cr-h">🌍 Real-world examples</h3>
            <ul>
              {lesson.code.examples.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="cr-card cr-stats">
          <h3 className="cr-h">Who has acted so far</h3>
          <ul>
            {lesson.actors.map((a, n) => (
              <li key={a}>
                <span className="cr-actor">{a}</span>
                <span className="cr-bar">
                  <span style={{ width: `${(hops[n] / maxHop) * 100}%` }} />
                </span>
                <span className="cr-num">{hops[n]}</span>
              </li>
            ))}
          </ul>
          <p className="muted small">Hops counted up to {showRecap ? 'the end of the lesson' : `step ${i + 1}`}.</p>
        </section>
      </aside>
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
