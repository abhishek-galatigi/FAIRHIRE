import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { DEMO_DATA } from '../demoData';
import GeminiInsightBox from '../components/GeminiInsightBox';

function hireColor(rate) {
  if (rate >= 0.8) return '#22c55e';
  if (rate >= 0.6) return '#eab308';
  if (rate >= 0.4) return '#f97316';
  return '#ef4444';
}

export default function IntersectionalView() {
  const data = [...DEMO_DATA.intersectional].sort((a, b) => a.hire_rate - b.hire_rate);
  const worst = data[0];
  const best  = data[data.length - 1];

  const barData = data.map((d) => ({
    name:  `${d.gender[0]}·${d.age_group}·${d.marital[0]}`,
    rate:  +(d.hire_rate * 100).toFixed(1),
    label: `${d.gender}, ${d.age_group}, ${d.marital}`,
  }));

  return (
    <div className="p-6 flex flex-col gap-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black mb-1" style={{ color: '#f1f5f9' }}>Intersectional Analysis</h1>
        <p className="text-sm" style={{ color: '#64748b' }}>
          Hire rates across Gender × Age × Marital Status combinations
        </p>
      </div>

      {/* Most vs least discriminated */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className="rounded-2xl p-5"
          style={{ background: '#ef444418', border: '2px solid #ef444466' }}
        >
          <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#ef4444' }}>
            🚨 Most Discriminated Group
          </div>
          <div className="text-xl font-black mb-1" style={{ color: '#f1f5f9' }}>
            {worst.gender} · {worst.age_group} · {worst.marital}
          </div>
          <div className="text-4xl font-black" style={{ color: '#ef4444' }}>
            {(worst.hire_rate * 100).toFixed(1)}%
          </div>
          <div className="text-xs mt-1" style={{ color: '#94a3b8' }}>hire rate</div>
        </div>

        <div
          className="rounded-2xl p-5"
          style={{ background: '#22c55e18', border: '2px solid #22c55e66' }}
        >
          <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#22c55e' }}>
            ✅ Highest Hired Group
          </div>
          <div className="text-xl font-black mb-1" style={{ color: '#f1f5f9' }}>
            {best.gender} · {best.age_group} · {best.marital}
          </div>
          <div className="text-4xl font-black" style={{ color: '#22c55e' }}>
            {(best.hire_rate * 100).toFixed(1)}%
          </div>
          <div className="text-xs mt-1" style={{ color: '#94a3b8' }}>hire rate</div>
        </div>
      </div>

      {/* Heatmap table */}
      <div
        className="rounded-2xl p-5"
        style={{ background: '#1e293b', border: '1px solid #334155' }}
      >
        <div className="text-xs uppercase tracking-widest font-semibold mb-4" style={{ color: '#64748b' }}>
          Intersectional Hire Rate Heatmap
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-separate" style={{ borderSpacing: '4px' }}>
            <thead>
              <tr>
                <th className="text-left px-3 py-2 text-xs" style={{ color: '#64748b' }}>Group</th>
                <th className="text-left px-3 py-2 text-xs" style={{ color: '#64748b' }}>Gender</th>
                <th className="text-left px-3 py-2 text-xs" style={{ color: '#64748b' }}>Age</th>
                <th className="text-left px-3 py-2 text-xs" style={{ color: '#64748b' }}>Marital</th>
                <th className="text-right px-3 py-2 text-xs" style={{ color: '#64748b' }}>Hire Rate</th>
                <th className="px-3 py-2 text-xs" style={{ color: '#64748b' }}>Visual</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => {
                const color = hireColor(d.hire_rate);
                return (
                  <tr key={i}>
                    <td className="px-3 py-2 rounded-l-lg font-medium text-xs" style={{ color: '#94a3b8', background: '#0f172a' }}>
                      #{i + 1}
                    </td>
                    <td className="px-3 py-2 text-xs" style={{ color: d.gender === 'Female' ? '#ec4899' : '#3b82f6', background: '#0f172a' }}>
                      {d.gender}
                    </td>
                    <td className="px-3 py-2 text-xs" style={{ color: '#94a3b8', background: '#0f172a' }}>{d.age_group}</td>
                    <td className="px-3 py-2 text-xs" style={{ color: '#94a3b8', background: '#0f172a' }}>{d.marital}</td>
                    <td className="px-3 py-2 text-right font-black" style={{ color, background: '#0f172a' }}>
                      {(d.hire_rate * 100).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2 rounded-r-lg" style={{ background: '#0f172a' }}>
                      <div className="h-2 rounded-full" style={{ width: `${d.hire_rate * 100}%`, background: color, minWidth: 4 }} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bar chart */}
      <div
        className="rounded-2xl p-5"
        style={{ background: '#1e293b', border: '1px solid #334155' }}
      >
        <div className="text-xs uppercase tracking-widest font-semibold mb-4" style={{ color: '#64748b' }}>
          Groups by Hire Rate (ascending)
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} layout="vertical" barSize={18}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
            <YAxis type="category" dataKey="name" width={90} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v) => `${v}%`}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.label || ''}
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            />
            <Bar dataKey="rate" radius={[0, 4, 4, 0]} animationBegin={0}>
              {barData.map((d) => (
                <Cell key={d.name} fill={hireColor(d.rate / 100)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <GeminiInsightBox text="The intersectional analysis reveals extreme compounding of bias: Young Single Females are hired at just 6.3% — nearly 15× lower than Young Married Males at 95.2%. This confirms that bias is not additive but multiplicative: being female AND young AND single creates a uniquely disadvantaged position that no single-attribute analysis would reveal. The gap between the best and worst group (88.9 percentage points) represents one of the most severe disparate impact findings in employment fairness literature. HR must immediately review whether screening criteria are neutral on their face but devastating in their intersectional application." />
    </div>
  );
}
