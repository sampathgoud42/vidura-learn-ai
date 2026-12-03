import ai from './track-ai.js';
import aieng from './track-aieng.js';
import aws from './track-aws.js';
import dsaCode from './dsa-code.js';
import flows from './flows.js';
import azure from './track-azure.js';
import aiops from './track-aiops.js';
import devops from './track-devops.js';
import dsa from './track-dsa.js';
import sysdesign from './track-sysdesign.js';
import pm from './track-pm.js';
import sdlc from './track-sdlc.js';
import net from './track-net.js';
import story from './track-story.js';

export const tracks = [aieng, ai, azure, aws, aiops, devops, dsa, sysdesign, pm, sdlc, net, story];

// Flat, ordered list of every lesson with back-references.
export const lessons = [];
for (const track of tracks) {
  for (const mod of track.modules) {
    for (const lesson of mod.lessons) {
      lesson.trackId = track.id;
      lesson.moduleId = mod.id;
      lesson.moduleCode = mod.code;
      lesson.moduleTitle = mod.title;
      if (!lesson.code && dsaCode[lesson.id]) lesson.code = dsaCode[lesson.id];
      if (!lesson.flow && flows[lesson.id]) lesson.flow = flows[lesson.id];
      lessons.push(lesson);
    }
  }
}

export const lessonById = Object.fromEntries(lessons.map((l, i) => [l.id, { ...l, index: i }]));
export const trackById = Object.fromEntries(tracks.map((t) => [t.id, t]));

export const stats = {
  tracks: tracks.length,
  modules: tracks.reduce((n, t) => n + t.modules.length, 0),
  lessons: lessons.length,
  scenes: lessons.reduce((n, l) => n + l.scenes.length, 0),
};

export function neighbours(id) {
  const i = lessons.findIndex((l) => l.id === id);
  return { prev: lessons[i - 1] || null, next: lessons[i + 1] || null };
}

export function videoSearchUrl(lesson) {
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(lesson.video);
}
