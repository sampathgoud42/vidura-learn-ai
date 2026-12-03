import React from 'react';

// Side-by-side "prompt clinic" panel: a weak prompt and a strong prompt for the
// same task, how a model reads each, a sample answer, and what they cost.
//
// Token counts use the common rule of thumb for English text: about four
// characters per token. Real tokenizers differ by model, so the numbers are
// estimates meant for comparison, not for billing.
export const RATE = {
  inPerM: 2,
  outPerM: 10,
  label: 'Example rate: $2 per million input tokens and $10 per million output tokens',
  source: 'Claude Sonnet 5 list price as of December 2026',
  url: 'https://platform.claude.com/docs/en/about-claude/pricing',
};

export const estTokens = (text) => Math.max(1, Math.round(text.length / 4));

export function costOf(side) {
  const inTok = side.inTokens ?? estTokens(side.prompt);
  const outTok = side.outTokens ?? estTokens(side.output);
  const attempts = side.attempts || 1;
  const perTask = attempts * ((inTok * RATE.inPerM + outTok * RATE.outPerM) / 1e6);
  return { inTok, outTok, attempts, perTask, per1000: perTask * 1000 };
}

const money = (n) => (n >= 1 ? `$${n.toFixed(2)}` : `$${n.toFixed(n >= 0.1 ? 2 : 3)}`);

function Side({ kind, side, c, maxTok, maxCost }) {
  const good = kind === 'good';
  return (
    <article className={`pc-side ${kind}`} aria-label={good ? 'Better prompt' : 'Weak prompt'}>
      <header className="pc-head">
        <span className="pc-badge">{good ? '✓ Better prompt' : '✗ Weak prompt'}</span>
        {side.label && <span className="pc-sub">{side.label}</span>}
      </header>

      <pre className="pc-prompt">{side.prompt}</pre>

      <h4 className="pc-h">How the model reads it</h4>
      <ul className="pc-reading">
        {side.reading.map((r, n) => (
          <li key={n}>{r}</li>
        ))}
      </ul>

      <h4 className="pc-h">Sample answer</h4>
      <pre className="pc-output">{side.output}</pre>
      {side.outNote && <p className="pc-note">{side.outNote}</p>}

      <h4 className="pc-h">Tokens and cost</h4>
      <div className="pc-bars" role="img" aria-label={`About ${c.inTok} input tokens, ${c.outTok} output tokens, ${c.attempts} attempt${c.attempts > 1 ? 's' : ''}, about ${money(c.per1000)} per 1,000 tasks`}>
        <Bar label="Input" value={c.inTok} max={maxTok} unit="tok" cls="in" />
        <Bar label="Output" value={c.outTok} max={maxTok} unit="tok" cls="out" />
        <div className="pc-attempts">
          {Array.from({ length: c.attempts }, (_, n) => (
            <span key={n} className="pc-try" />
          ))}
          <span>
            {c.attempts} attempt{c.attempts > 1 ? 's' : ''} to get a usable answer
          </span>
        </div>
        <Bar label="Per 1,000 tasks" value={c.per1000} max={maxCost} fmt={money} cls="cost" />
      </div>
    </article>
  );
}

function Bar({ label, value, max, unit, fmt, cls }) {
  const pct = Math.max(2, Math.round((value / max) * 100));
  return (
    <div className={`pc-bar ${cls}`}>
      <span className="pc-bar-l">{label}</span>
      <span className="pc-track">
        <span className="pc-fill" style={{ width: `${pct}%` }} />
      </span>
      <span className="pc-bar-v">{fmt ? fmt(value) : `≈${value.toLocaleString()} ${unit}`}</span>
    </div>
  );
}

export default function PromptCompare({ compare }) {
  const cb = costOf(compare.bad);
  const cg = costOf(compare.good);
  const maxTok = Math.max(cb.inTok, cb.outTok, cg.inTok, cg.outTok);
  const maxCost = Math.max(cb.per1000, cg.per1000);
  const ratio = cb.per1000 / cg.per1000;
  const verdict =
    ratio >= 1.15
      ? `The better prompt is about ${ratio.toFixed(1)}× cheaper per usable answer here.`
      : ratio <= 0.87
        ? `The better prompt costs about ${(1 / ratio).toFixed(1)}× more per call, and it is still the bargain: the weak one gives answers you cannot use.`
        : 'Both cost about the same per call; the difference is whether the answer is usable.';

  return (
    <section className="prompt-compare" aria-labelledby="pc-title">
      <div className="pc-top">
        <p className="eyebrow">Prompt clinic</p>
        <h2 id="pc-title">{compare.task}</h2>
        {compare.context && <p className="muted">{compare.context}</p>}
      </div>
      <div className="pc-grid">
        <Side kind="bad" side={compare.bad} c={cb} maxTok={maxTok} maxCost={maxCost} />
        <Side kind="good" side={compare.good} c={cg} maxTok={maxTok} maxCost={maxCost} />
      </div>
      <p className="pc-verdict">{verdict}</p>
      <p className="pc-fine">
        Token counts are estimates (about 4 characters per token in English; each model's tokenizer differs). {RATE.label} ({RATE.source}).{' '}
        <a href={RATE.url} target="_blank" rel="noopener noreferrer">
          Check current pricing ↗
        </a>
      </p>
    </section>
  );
}
