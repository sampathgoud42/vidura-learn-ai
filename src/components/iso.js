// Isometric projection helpers (2:1 iso, 30° axes).
export const C = Math.cos(Math.PI / 6); // 0.866
export const S = 0.5;

// Grid (gx, gy) -> unscaled screen offset.
export function iso(gx, gy) {
  return { x: (gx - gy) * C, y: (gx + gy) * S };
}

// Fit a set of grid points into a W×H viewBox; returns screen points plus a
// project(gx, gy) function that uses the same scale and offset.
export function fitIso(grid, W, H, { padX = 100, padTop = 100, padBottom = 80 } = {}) {
  const raw = grid.map((g) => iso(g.gx, g.gy));
  const xs = raw.map((p) => p.x);
  const ys = raw.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const bw = maxX - minX || 1;
  const bh = maxY - minY || 1;
  const availW = W - padX * 2;
  const availH = H - padTop - padBottom;
  const k = Math.min(availW / bw, availH / bh, 70);
  const ox = (W - (maxX - minX) * k) / 2 - minX * k;
  const oy = padTop + (availH - (maxY - minY) * k) / 2 - minY * k;
  const project = (gx, gy) => {
    const p = iso(gx, gy);
    return { x: ox + p.x * k, y: oy + p.y * k };
  };
  return { at: grid.map((g) => project(g.gx, g.gy)), project, k };
}

// Matrix that lays a 24×24 icon flat onto an iso top face, centred at (cx, cy).
export function topFaceMatrix(cx, cy, size) {
  const k = size / 24;
  return `matrix(${k * C} ${k * S} ${-k * C} ${k * S} ${cx} ${cy}) translate(-12 -12)`;
}

const RULES = [
  ['phone', 'device', /(phone|browser|mobile|chat app|courier app)/i],
  ['person', 'person', /\b(you|user|users|customer|meera|sampath|developer|admin|engineer|team|interviewer|sponsor|reviewer|analyst|creator|viewer|stakeholders?|author|devops|human|on-call|poster|reader|sender|recipient|office pc|clients?|office|scientist|employee)\b/i],
  ['store', 'database', /(database|\bdb\b|dbs|sql|cosmos|redis|cache|vector|ledger|lake|storage|blob|store|memory|snapshot|backup|outbox|registry|etcd|log\b|index|disk|tables|history|knowledge|key vault|vault|semantic|episodic|procedural|state|repo|archive|stockroom|s3|bucket|ebs|efs|fsx|volume|file system|dynamo|aurora|rds|elasticache|secrets|glacier|redshift|replica|primary|standby)/i],
  ['wire', 'network', /(load balancer|balancer|gateway|router|front door|firewall|ingress|proxy|cdn|dns|resolver|edge|nat|vnet|network|subnet|nsg|waf|limiter|breaker|bus|broker|queue|topic|partition|event|stream|pipeline|hub|grid|sidecar|mesh|discovery|service bus|vpc|cloudfront|route 53|kinesis|firehose|direct connect|vpn|transit)/i],
  ['brain', 'AI model', /(llm|model|transformer|agent|sampler|tokenizer|embedding|planner|executor|critic|orchestrator|router|specialist|researcher|coder|assistant|foundry|evaluat|grader|ml engine|forecast|detector|ranker|anomaly|bedrock|sagemaker)/i],
];

export const KIND_HUE = { person: 30, store: 205, wire: 165, brain: 42, phone: 280, service: 265, doc: 48 };

// Hues for coloured flows: good (green), bad (red), warn (amber), info (blue).
export const TONE_HUE = { good: 145, bad: 2, warn: 38, info: 205 };

const HEIGHT = { wire: 16, person: 56, store: 52, phone: 44, doc: 24 };
const ROLE = { person: 'person', store: 'database', wire: 'network', brain: 'AI model', phone: 'device', service: 'service', doc: 'document' };

// Pick a shape from the actor's name; `over` ({ kind, role }) from a lesson's
// flow can force a shape or relabel the role line.
export function classify(name, over) {
  let type = over?.kind;
  if (!type) {
    const hit = RULES.find(([, , re]) => re.test(name));
    type = hit ? hit[0] : 'service';
  }
  return { type, role: over?.role || ROLE[type] || type, height: HEIGHT[type] || 38 };
}
