import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: '🔗',
    title: 'BiasChain',
    desc: 'A 4-stage pipeline audit of your historical hiring data — from raw data to outcome decisions.',
    to: '/biaschain',
    accent: '#22c55e',
  },
  {
    icon: '🔴',
    title: 'BiasLens',
    desc: 'Real-time monitoring simulation showing fairness scores as hiring decisions stream in live.',
    to: '/biaslens',
    accent: '#ef4444',
  },
  {
    icon: '⚡',
    title: 'What-If Simulator',
    desc: 'Toggle protected attributes on/off and watch how bias changes instantly across all groups.',
    to: '/whatif',
    accent: '#f97316',
  },
];

const stats = [
  { value: '28.1', label: 'Bias Score', unit: '/ 100' },
  { value: '6.3%', label: 'Min Hire Rate', unit: 'Young Single Female' },
  { value: '95.4%', label: 'Max Hire Rate', unit: 'Older Married Male' },
  { value: '70.5%', label: 'Disparate Impact', unit: '4/5ths rule: FAIL' },
];

export default function LandingView() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start px-6 py-16"
      style={{ background: 'linear-gradient(160deg, #0f172a 60%, #0d2137 100%)' }}
    >
      {/* Hero */}
      <div className="text-center max-w-2xl animate-fadeInUp">
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-6"
          style={{ background: '#22c55e18', color: '#22c55e', border: '1px solid #22c55e33' }}
        >
          ✦ IBM HR Dataset · 1,470 Employee Records
        </div>
        <h1 className="text-5xl font-black mb-4 leading-tight" style={{ color: '#f1f5f9' }}>
          Fair<span style={{ color: '#22c55e' }}>Hire</span>
        </h1>
        <p className="text-xl font-semibold mb-2" style={{ color: '#94a3b8' }}>
          AI Hiring Bias Auditor
        </p>
        <p className="text-base leading-relaxed mb-10" style={{ color: '#64748b' }}>
          Detect, measure, and explain hidden bias in AI-powered hiring systems.
          Real metrics. Legal risk assessment. Actionable recommendations.
        </p>

        <div className="flex gap-3 justify-center flex-wrap mb-16">
          <Link
            to="/biaschain"
            className="px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
            style={{ background: '#22c55e', color: '#0f172a' }}
          >
            🔍 Run BiasChain Audit
          </Link>
          <Link
            to="/biaslens"
            className="px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
            style={{ background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' }}
          >
            🔴 Live BiasLens
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl mb-16 animate-fadeInUp">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl p-4 text-center"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <div className="text-3xl font-black mb-1" style={{ color: '#f1f5f9' }}>{s.value}</div>
            <div className="text-xs font-semibold mb-0.5" style={{ color: '#94a3b8' }}>{s.label}</div>
            <div className="text-xs" style={{ color: '#475569' }}>{s.unit}</div>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl animate-fadeInUp">
        {features.map((f) => (
          <Link
            key={f.to}
            to={f.to}
            className="rounded-2xl p-6 flex flex-col gap-3 transition-all hover:scale-105 hover:shadow-2xl"
            style={{ background: '#1e293b', border: `1px solid #334155` }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
              style={{ background: `${f.accent}18`, border: `1px solid ${f.accent}33` }}
            >
              {f.icon}
            </div>
            <div className="font-bold text-lg" style={{ color: '#f1f5f9' }}>{f.title}</div>
            <div className="text-sm leading-relaxed" style={{ color: '#94a3b8' }}>{f.desc}</div>
            <div className="flex items-center gap-1 text-sm font-semibold mt-auto" style={{ color: f.accent }}>
              Explore → 
            </div>
          </Link>
        ))}
      </div>

      {/* More views */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-4xl mt-5 animate-fadeInUp">
        {[
          { to: '/intersectional', label: 'Intersectional Analysis', icon: '🔀' },
          { to: '/featureimportance', label: 'Feature Importance', icon: '📊' },
          { to: '/candidates', label: 'Candidate Explorer', icon: '👤' },
          { to: '/report', label: 'Compliance Report', icon: '📋' },
        ].map(({ to, label, icon }) => (
          <Link
            key={to}
            to={to}
            className="rounded-xl p-4 flex items-center gap-3 text-sm font-medium transition-all hover:scale-105"
            style={{ background: '#1e293b', border: '1px solid #334155', color: '#94a3b8' }}
          >
            <span>{icon}</span> {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
