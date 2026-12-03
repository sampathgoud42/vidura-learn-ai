import React from 'react';
import { useRoute, useTheme } from './store.js';
import Home from './pages/Home.jsx';
import TrackPage from './pages/TrackPage.jsx';
import LessonPage from './pages/LessonPage.jsx';
import Practice from './pages/Practice.jsx';
import About from './pages/About.jsx';
import geminiSvg from './assets/brands/gemini.svg?raw';
import claudeSvg from './assets/brands/claude.svg?raw';
import chatgptSvg from './assets/brands/chatgpt.svg?raw';

const AI_LINKS = [
  { name: 'Google Gemini', href: 'https://gemini.google.com/', svg: geminiSvg },
  { name: 'Claude', href: 'https://claude.ai/', svg: claudeSvg },
  { name: 'ChatGPT', href: 'https://chatgpt.com/', svg: chatgptSvg },
];
// Strip the fixed 1em sizing and inline style so CSS controls the icon size.
const clean = (svg) => svg.replace(/ (height|width)="1em"/g, '').replace(/ style="[^"]*"/, '').replace(/<title>[^<]*<\/title>/, '');

export default function App() {
  const parts = useRoute();
  const [theme, toggleTheme] = useTheme();
  const [page, a] = parts;

  let view;
  if (page === 'track' && a) view = <TrackPage id={a} />;
  else if (page === 'lesson' && a) view = <LessonPage key={a} id={a} />;
  else if (page === 'practice') view = <Practice trackId={a} />;
  else if (page === 'about') view = <About />;
  else view = <Home />;

  const active = (p) => (page === p || (!page && p === 'home') ? 'active' : '');

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#/">
          <img className="brand-mark" src="/vidura-logo.svg" alt="" width="34" height="34" />
          <span>
            <strong>Vidura</strong> <em>Learn AI</em>
          </span>
        </a>
        <nav className="topnav" aria-label="Main">
          <a className={active('home')} href="#/">Library</a>
          <a className={active('track')} href="#/track/ai">Tracks</a>
          <a className={active('practice')} href="#/practice">Practice</a>
          <a className={active('about')} href="#/about">About</a>
        </nav>
        <div className="ai-links" aria-label="AI assistants and news">
          {AI_LINKS.map((l) => (
            <a key={l.name} className="ai-logo" href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${l.name} (opens in a new tab)`} title={l.name}>
              <span aria-hidden dangerouslySetInnerHTML={{ __html: clean(l.svg) }} />
            </a>
          ))}
          <a className="ai-news" href="https://theaiinsider.tech/" target="_blank" rel="noopener noreferrer" aria-label="AI news (opens in a new tab)">
            AI news ↗
          </a>
        </div>
        <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle colour theme" title="Toggle theme">
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </header>
      <main className="main">{view}</main>
      <footer className="footer">
        <span>Vidura Learn AI · original lessons, built for curious minds.</span>
        <span className="footer-credit">Designed by Sampath</span>
        <span>
          Java Developer or Test Engineer?{' '}
          <a href="https://cyberbites-academy.netlify.app/" target="_blank" rel="noopener noreferrer">
            CyberBites Academy ↗
          </a>
        </span>
        <span>Progress is stored only in this browser.</span>
      </footer>
    </div>
  );
}
