# Vidura Learn AI

A visual, step-through learning library for engineers: AI agents and LLMs, Azure, AIOps/MLOps, DevOps, data structures and algorithms, system design, project management, SDLC vs ADLC, networking and architecture.

- **10 tracks · 63 modules · 214 lessons · 1,053 scenes**, all original content.
- Each lesson is a run of animated scenes: actors on a stage, a labelled packet moving between them, and a short narration.
- Guided auto-play, optional read-aloud (browser speech), keyboard navigation (← → Space).
- Recap with takeaways, a check question, and a link to YouTube video explainers.
- Practice quizzes per track, progress and best scores kept in `localStorage`.
- Dark "ink & saffron" and light "parchment" themes. No backend, no tracking.

## Run

```bash
npm install
npm run dev      # http://localhost:5180
npm run build    # static site in dist/
```

## Content

Lessons live in `src/data/track-*.js` and use the helpers in `src/data/helpers.js`:

```js
L(id, title, level /* B | I | A */, minutes, summary,
  actors /* ['User', 'API', 'DB'] */,
  scenes /* [title, fromActorIndex, toActorIndex, packetLabel, narration] */,
  takeaways, quiz /* [question, options, correctIndex, why] */, videoSearchQuery)
```

Add a lesson to a module's array and it appears everywhere (library, search, track page, practice) with no code changes.

## Structure

```
src/
  App.jsx              hash router + shell
  store.js             progress, route and theme hooks
  components/Stage.jsx animated SVG scene renderer
  pages/               Home, TrackPage, LessonPage, Practice, About
  data/                tracks and lessons
```

The information architecture (tracks → modules → scene-based lessons) was inspired by public learning catalogues; all lesson text, diagrams and design here are original.
