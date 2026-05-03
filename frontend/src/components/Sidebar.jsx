import React from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/biaschain',         label: 'BiasChain',           icon: '🔗' },
  { to: '/biaslens',          label: 'BiasLens',             icon: '🔴' },
  { to: '/whatif',            label: 'What-If Simulator',    icon: '⚡' },
  { to: '/intersectional',    label: 'Intersectional',       icon: '🔀' },
  { to: '/featureimportance', label: 'Feature Importance',   icon: '📊' },
  { to: '/candidates',        label: 'Candidate Explorer',   icon: '👤' },
  { to: '/report',            label: 'Compliance Report',    icon: '📋' },
];

export default function Sidebar() {
  return (
    <aside
      className="flex flex-col w-60 shrink-0 h-full border-r"
      style={{ background: '#0f172a', borderColor: '#334155' }}
    >
      {/* Logo */}
      <NavLink to="/" className="flex items-center gap-2 px-5 py-5 border-b" style={{ borderColor: '#334155' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm"
             style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)' }}>
          FH
        </div>
        <div>
          <div className="font-bold text-sm leading-tight" style={{ color: '#f1f5f9' }}>FairHire</div>
          <div className="text-xs" style={{ color: '#64748b' }}>Bias Auditor</div>
        </div>
      </NavLink>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ` +
              (isActive
                ? 'text-white'
                : 'hover:bg-white/5')
            }
            style={({ isActive }) =>
              isActive
                ? { background: '#22c55e22', color: '#22c55e', border: '1px solid #22c55e33' }
                : { color: '#94a3b8', border: '1px solid transparent' }
            }
          >
            <span className="text-base">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t text-xs" style={{ borderColor: '#334155', color: '#475569' }}>
        IBM HR Dataset · 1,470 records
      </div>
    </aside>
  );
}
