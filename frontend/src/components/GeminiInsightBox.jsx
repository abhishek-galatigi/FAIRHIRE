import React from 'react';

export default function GeminiInsightBox({ text, loading }) {
  return (
    <div
      className="rounded-xl p-4 mt-3"
      style={{ background: '#0f172a', border: '1px solid #22c55e44' }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold"
          style={{ background: '#22c55e22', color: '#22c55e' }}
        >
          ✦
        </div>
        <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#22c55e' }}>
          AI Insight
        </span>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 text-sm" style={{ color: '#64748b' }}>
          <span className="animate-spin">⟳</span> Generating insight…
        </div>
      ) : (
        <p className="text-sm leading-relaxed" style={{ color: '#cbd5e1' }}>
          {text || 'No insight available.'}
        </p>
      )}
    </div>
  );
}
