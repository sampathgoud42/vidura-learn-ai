import React from 'react';

// Side-by-side comparison table for "X vs Y" lessons.
export default function VersusPanel({ versus }) {
  const { a, b, rows, pick } = versus;
  return (
    <section className="versus" aria-labelledby="vs-title">
      <p className="eyebrow">Side by side</p>
      <h2 id="vs-title" className="vs-title">
        <span className="vs-a">{a.name}</span> <span className="vs-x">vs</span> <span className="vs-b">{b.name}</span>
      </h2>
      <div className="vs-table" role="table" aria-label={`${a.name} compared with ${b.name}`}>
        <div className="vs-row vs-head" role="row">
          <span role="columnheader" />
          <span role="columnheader" className="vs-a">
            {a.name}
            {a.note && <small>{a.note}</small>}
          </span>
          <span role="columnheader" className="vs-b">
            {b.name}
            {b.note && <small>{b.note}</small>}
          </span>
        </div>
        {rows.map(([label, av, bv]) => (
          <div className="vs-row" role="row" key={label}>
            <span role="rowheader" className="vs-label">
              {label}
            </span>
            <span role="cell">{av}</span>
            <span role="cell">{bv}</span>
          </div>
        ))}
      </div>
      <p className="vs-pick">
        <span aria-hidden>✓ </span>
        {pick}
      </p>
    </section>
  );
}
