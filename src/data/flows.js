// Hand-made stage layouts for lessons that compare two approaches, keyed by
// lesson id and attached in data/index.js. See components/Stage.jsx for the
// fields. Option A runs in the upper lane (blue), option B in the lower lane
// (amber), the same colours the X vs Y comparison table uses.
import { laneA, laneB } from './helpers.js';

export default {
  'cpu-vs-gpu': {
    curve: true,
    pos: [[0, 0], [2.2, -1.3], [2.2, 1.3], [0.2, 2.3], [4.4, 0]],
    nodes: { 1: { tone: 'info' }, 2: { tone: 'warn' } },
    tones: { '0-1': 'info', '1-4': 'info', '0-2': 'warn', '2-4': 'warn', '2-3': 'warn' },
    lanes: [laneA('CPU: a few strong cores', [1.1, 5.4]), { ...laneB('GPU: thousands of small cores', [-0.8, 5.4]), v: [0.5, 3.1] }],
  },
  'train-vs-infer': {
    curve: true,
    pos: [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0]],
    nodes: { 2: { kind: 'doc', role: 'weights' } },
    tones: { '0-1': 'info', '1-2': 'info', '2-3': 'warn', '3-4': 'warn' },
    lanes: [
      { tone: 'info', label: 'Training: once, compute-bound', u: [-0.9, 3.1], v: [-1.55, 1.55] },
      { tone: 'warn', label: 'Inference: every request', u: [4.9, 8.9], v: [-1.55, 1.55], labelAt: 'top' },
    ],
  },
  'open-vs-hosted': {
    curve: true,
    pos: [[0, 0], [2.2, -1.3], [2.2, 1.3], [4.4, 1.3], [4.4, -1.3]],
    nodes: { 4: { role: 'your data' } },
    tones: { '0-1': 'info', '1-4': 'info', '0-2': 'warn', '2-3': 'warn' },
    lanes: [laneA('Hosted API: pay per token', [1.1, 5.5]), laneB('Open weights: you run it', [1.1, 5.5])],
  },
  'fine-tune-vs-rag': {
    curve: true,
    pos: [[0, 0], [1.8, 1.4], [3.6, 0], [5.4, -1.4], [7.2, 0]],
    nodes: { 1: { tone: 'good', role: 'try first' }, 2: { tone: 'info', role: 'add knowledge' }, 3: { tone: 'warn', role: 'change behaviour' } },
    tones: { '0-1': 'good', '1-2': 'info', '2-3': 'warn', '3-4': 'warn' },
  },
  'dv-branching': {
    curve: true,
    pos: [[0, 0], [1.8, -1.3], [3.6, -1.3], [2.7, 1.3], [5.4, 0]],
    nodes: { 1: { tone: 'info' }, 2: { tone: 'info' }, 3: { tone: 'warn' } },
    tones: { '0-1': 'info', '1-2': 'info', '2-4': 'info', '0-3': 'warn', '3-4': 'warn' },
    lanes: [laneA('GitFlow: long-lived branches', [0.9, 4.6]), laneB('Trunk-based: small merges to main', [0.9, 4.6])],
  },
  'dv-bluegreen-canary': {
    curve: true,
    pos: [[1.8, 0], [3.8, -1.3], [3.8, 1.3], [5.8, 0], [0, 0]],
    nodes: { 1: { tone: 'info' }, 2: { tone: 'good' }, 3: { role: 'health check' } },
    tones: { '0-1': 'info', '0-2': 'good', '2-3': 'warn', '0-3': 'bad' },
  },
  'dsa-dp-found': {
    curve: true,
    pos: [[0, 0], [2.2, -1.3], [2.2, 1.3], [4.4, 1.3]],
    nodes: { 1: { tone: 'info' }, 2: { tone: 'warn' } },
    tones: { '0-1': 'info', '2-3': 'warn' },
    lanes: [laneA('Memoisation: top-down', [1.1, 5.5]), laneB('Tabulation: bottom-up', [1.1, 5.5])],
  },
  'net-ports': {
    curve: true,
    pos: [[0, -1.3], [2.2, 0], [0, 1.3], [4.4, 0]],
    nodes: { 0: { tone: 'info', role: 'TCP' }, 2: { tone: 'warn', role: 'UDP' }, 1: { role: 'ports' } },
    tones: { '0-1': 'info', '2-1': 'warn' },
    lanes: [laneA('TCP: handshake, reliable', [-1.1, 1.3]), laneB('UDP: no handshake', [-1.1, 1.3])],
  },
  'sd-scaling': {
    curve: true,
    pos: [[0, 0], [1.8, -1.3], [3.8, -1.3], [1.8, 1.3], [3.8, 1.3]],
    nodes: { 2: { tone: 'info' }, 4: { tone: 'warn' } },
    tones: { '1-2': 'info', '0-3': 'warn', '3-4': 'warn' },
    lanes: [laneA('Scale up: a bigger machine', [0.9, 4.9]), laneB('Scale out: more machines', [0.9, 4.9])],
  },
  'sd-sqlnosql': {
    curve: true,
    pos: [[0, 0], [2.2, -1.3], [2, 1.3], [3.8, 1.3], [5.6, 1.3]],
    nodes: { 1: { tone: 'info' }, 2: { tone: 'warn' }, 3: { tone: 'warn' }, 4: { tone: 'warn' } },
    tones: { '0-1': 'info', '0-2': 'warn', '0-3': 'warn', '0-4': 'warn' },
    lanes: [laneA('Relational: schema, joins, ACID', [1.1, 6.5]), laneB('NoSQL: flexible, built to scale out', [1.1, 6.5])],
  },
  'sd-indexes': {
    curve: true,
    pos: [[0, 0], [2, -1.3], [1.8, 1.3], [3.8, 1.3], [5.8, 1.3]],
    nodes: { 1: { tone: 'info' } },
    tones: { '0-1': 'info', '0-2': 'warn', '2-3': 'warn', '3-4': 'warn' },
    lanes: [laneA('B-tree: update in place', [1.1, 6.5]), laneB('LSM tree: append, then compact', [1.1, 6.5])],
  },
  cascades: {
    curve: true,
    pos: [[0, 0], [1.8, 0], [3.6, -1.3], [5.4, -1.3], [5.4, 1.3]],
    nodes: { 2: { tone: 'good', role: 'cheap, fast' }, 4: { tone: 'warn', role: 'only when needed' } },
    tones: { '1-2': 'good', '2-3': 'good', '3-4': 'warn', '4-1': 'info' },
    lanes: [
      { tone: 'good', label: 'Most requests: small model', u: [2.7, 6.3], v: [-2.3, -0.5], labelAt: 'above' },
      laneB('Hard cases: escalate', [2.7, 6.3]),
    ],
  },
  'net-ms-comm': {
    curve: true,
    pos: [[0, 0], [2.2, -1.3], [2, 1.3], [4.1, 0.6], [5.4, 2.1]],
    nodes: { 1: { tone: 'info', role: 'waits for answer' }, 2: { tone: 'warn', role: 'fire and forget' } },
    tones: { '0-1': 'info', '0-2': 'warn', '2-3': 'warn', '2-4': 'warn' },
    lanes: [laneA('Sync: caller waits', [1.1, 3.3]), { ...laneB('Async: publish, others react', [1.1, 6.3]), v: [-0.2, 3.0] }],
  },
  'prompt-defense': {
    curve: true,
    pos: [[0, 0], [2.2, 0], [0.9, -1.8], [4.4, 0], [6.6, 0]],
    nodes: { 2: { kind: 'doc', tone: 'bad', mark: 'no', role: 'untrusted data' }, 3: { tone: 'good', role: 'policy + approval' } },
    tones: { '2-1': 'bad', '1-3': 'good', '3-4': 'good', '1-0': 'info' },
  },
  'sd-cache-pitfalls': {
    curve: true,
    pos: [[0, -1.4], [2.8, 1.4], [2.8, -1.1], [0, 1.1]],
    nodes: { 3: { role: 'hot key traffic' } },
    tones: { '0-2': 'info', '1-2': 'warn', '3-1': 'bad', '3-2': 'good' },
  },
  'sd-batch-stream': {
    curve: true,
    pos: [[0, 0], [2.4, -1.3], [1.8, 1.3], [3.6, 1.3], [5.4, 0]],
    nodes: { 1: { tone: 'info' }, 2: { tone: 'warn' } },
    tones: { '0-1': 'info', '1-4': 'info', '0-2': 'warn', '2-3': 'warn', '3-4': 'warn' },
    lanes: [laneA('Batch: periodic, high throughput', [0.9, 4.5]), laneB('Stream: continuous, low latency', [0.9, 4.5])],
  },
};
