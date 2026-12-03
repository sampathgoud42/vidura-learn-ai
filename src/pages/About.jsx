import React from 'react';
import { stats } from '../data/index.js';
import { progress } from '../store.js';

export default function About() {
  return (
    <div className="page narrow prose">
      <p className="eyebrow">About</p>
      <h1>How Vidura Learn AI works</h1>
      <p className="lede">
        {stats.lessons} lessons across {stats.modules} modules and {stats.tracks} tracks. Each lesson is a short run of scenes on a small
        stage: actors (a user, a service, a database) sit on the stage, a labelled packet travels between them, and one or two sentences
        explain what just happened.
      </p>
      <h2>Using a lesson</h2>
      <ul>
        <li>
          <strong>Next / Back</strong> or the <kbd>←</kbd> <kbd>→</kbd> keys step through scenes. <kbd>Space</kbd> toggles guided play.
        </li>
        <li>
          <strong>Read aloud</strong> uses your browser's built-in voice to narrate each scene.
        </li>
        <li>
          The <strong>Recap</strong> lists takeaways, asks one check question, and links to video explainers on YouTube.
        </li>
      </ul>
      <h2>Your data</h2>
      <p>Progress, quiz results and theme are stored in this browser's local storage only. Nothing is sent anywhere.</p>
      <button
        className="btn ghost"
        onClick={() => {
          if (confirm('Reset all progress in this browser?')) progress.reset();
        }}
      >
        Reset my progress
      </button>
      <h2>Editing content</h2>
      <p>
        Lessons live in <code>src/data/track-*.js</code>. Each lesson lists its actors and scenes as{' '}
        <code>[title, fromActor, toActor, packetLabel, narration]</code>, so new lessons need no new code.
      </p>
    </div>
  );
}
