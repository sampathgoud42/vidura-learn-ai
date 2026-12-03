// Compact authoring helpers for lesson content.
// L(id, title, level, minutes, summary, actors, scenes, takeaways, quiz, videoQuery)
//   level: 'B' beginner | 'I' intermediate | 'A' advanced
//   scenes: [title, fromActorIndex, toActorIndex, packetLabel, narration]
//   quiz: [question, options[], correctIndex, explanation]
//   extra: optional fields merged into the lesson, e.g. { compare } for the prompt clinic panel
const LEVELS = { B: 'Beginner', I: 'Intermediate', A: 'Advanced' };

export function L(id, title, level, minutes, summary, actors, scenes, takeaways, quiz, video, extra) {
  return {
    id,
    title,
    level: LEVELS[level] || level,
    minutes,
    summary,
    actors,
    scenes: scenes.map(([t, from, to, packet, text]) => ({ title: t, from, to, packet, text })),
    takeaways,
    quiz: quiz ? { q: quiz[0], options: quiz[1], answer: quiz[2], why: quiz[3] } : null,
    video: video || title,
    ...(extra || {}),
  };
}

// Lanes for "A vs B" stage layouts (see components/Stage.jsx): option A in the
// upper lane in blue, option B in the lower lane in amber, matching the
// colours of the comparison table. labelU centres the label at that column.
// The labels sit just outside the bands, so they never cover an actor's name.
export const laneA = (label, u, labelU) => ({ tone: 'info', label, u, v: [-2.3, -0.5], labelU, labelAt: 'above' });
export const laneB = (label, u, labelU) => ({ tone: 'warn', label, u, v: [0.5, 2.45], labelU, labelAt: 'below' });

// M(id, code, title, blurb, lessons[])
export function M(id, code, title, blurb, lessons) {
  return { id, code, title, blurb, lessons };
}
