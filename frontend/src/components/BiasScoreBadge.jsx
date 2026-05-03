import React from 'react';

export default function BiasScoreBadge({ score, label }) {
  let color, bg, text;

  if (score <= 10) {
    color = '#22c55e'; bg = '#22c55e1a'; text = 'Fair';
  } else if (score <= 30) {
    color = '#eab308'; bg = '#eab3081a'; text = 'Moderate';
  } else if (score <= 60) {
    color = '#f97316'; bg = '#f973161a'; text = 'High';
  } else {
    color = '#ef4444'; bg = '#ef44441a'; text = 'Critical';
  }

  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold"
      style={{ background: bg, border: `1px solid ${color}44`, color }}
    >
      <span className="text-lg font-black">{score.toFixed(1)}</span>
      <div className="flex flex-col leading-none">
        <span className="text-xs opacity-70">{label || 'Bias Score'}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
