import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';
import { DEMO_DATA } from '../demoData';
import GeminiInsightBox from '../components/GeminiInsightBox';

const PROTECTED = new Set(['Gender', 'Age', 'MaritalStatus', 'MaritalStatus_Single']);

export default function FeatureImportanceView() {
  const raw = [...DEMO_DATA.feature_importance].sort((a, b) => Math.abs(b.coefficient) - Math.abs(a.coefficient));

  const chartData = raw.map((d) => ({
    name:        d.feature,
    coefficient: d.coefficient,
    abs:         Math.abs(d.coefficient),
    protected:   PROTECTED.has(d.feature),
  }));

  return (
    <div className="p-6 flex flex-col gap-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black mb-1" style={{ color: '#f1f5f9' }}>Feature Importance</h1>
        <p className="text-sm" style={{ color: '#64748b' }}>What drives hiring decisions in the AI model?</p>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 flex-wrap">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-sm" style={{ background: '#ef4444' }} />
          <span style={{ color: '#94a3b8' }}>Protected attribute</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-sm" style={{ background: '#3b82f6' }} />
          <span style={{ color: '#94a3b8' }}>Neutral feature</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span style={{ color: '#94a3b8' }}>Negative coefficient = favours rejection</span>
        </div>
      </div>

      {/* Main chart */}
      <div
        className="rounded-2xl p-6"
        style={{ background: '#1e293b', border: '1px solid #334155' }}
      >
        <div className="text-xs uppercase tracking-widest font-semibold mb-4" style={{ color: '#64748b' }}>
          Top 10 Features by Coefficient Magnitude
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} layout="vertical" barSize={20} margin={{ left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
            <XAxis
              type="number"
              domain={[-1, 0.7]}
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => v.toFixed(1)}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={160}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(v, name, props) => [
                v.toFixed(3),
                props.payload.protected ? '⚠️ Protected Attribute' : 'Neutral Feature',
              ]}
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            />
            <ReferenceLine x={0} stroke="#475569" strokeWidth={1} />
            <Bar dataKey="coefficient" radius={4} animationBegin={0}>
              {chartData.map((d) => (
                <Cell
                  key={d.name}
                  fill={d.protected ? '#ef4444' : d.coefficient >= 0 ? '#3b82f6' : '#6366f1'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top feature callout */}
      <div
        className="rounded-2xl p-5 flex items-center gap-5"
        style={{ background: '#ef444414', border: '2px solid #ef444455' }}
      >
        <div className="text-4xl">⚠️</div>
        <div>
          <div className="font-black text-lg" style={{ color: '#ef4444' }}>Gender is the #1 bias driver</div>
          <div className="text-sm mt-1" style={{ color: '#94a3b8' }}>
            Coefficient: <strong style={{ color: '#ef4444' }}>-0.764</strong> — the single largest feature weight in the model. Being female reduces the hiring probability score by 0.764 units, more than any other feature combined.
          </div>
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-2xl p-5"
        style={{ background: '#1e293b', border: '1px solid #334155' }}
      >
        <div className="text-xs uppercase tracking-widest font-semibold mb-3" style={{ color: '#64748b' }}>
          Full coefficient table
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #334155' }}>
              {['Rank', 'Feature', 'Coefficient', 'Type', 'Direction'].map((h) => (
                <th key={h} className="text-left py-2 px-3 text-xs uppercase tracking-wider font-semibold" style={{ color: '#64748b' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chartData.map((d, i) => (
              <tr key={d.name} style={{ borderBottom: '1px solid #0f172a' }}>
                <td className="py-2.5 px-3 text-xs" style={{ color: '#475569' }}>#{i + 1}</td>
                <td className="py-2.5 px-3 font-medium" style={{ color: d.protected ? '#ef4444' : '#f1f5f9' }}>
                  {d.protected && '⚠️ '}{d.name}
                </td>
                <td className="py-2.5 px-3 font-mono font-bold" style={{ color: d.coefficient < 0 ? '#ef4444' : '#22c55e' }}>
                  {d.coefficient > 0 ? '+' : ''}{d.coefficient.toFixed(3)}
                </td>
                <td className="py-2.5 px-3">
                  <span className="px-2 py-0.5 rounded text-xs font-semibold"
                        style={d.protected
                          ? { background: '#ef444422', color: '#ef4444' }
                          : { background: '#3b82f622', color: '#3b82f6' }}>
                    {d.protected ? 'Protected' : 'Neutral'}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-xs" style={{ color: d.coefficient < 0 ? '#ef4444' : '#22c55e' }}>
                  {d.coefficient < 0 ? '▼ Favours rejection' : '▲ Favours hiring'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <GeminiInsightBox text="Gender has the highest coefficient magnitude at -0.764, meaning it is the dominant factor pushing candidates towards rejection. This is direct evidence of model bias — not proxy bias — because gender itself is being used as an input. Job roles show mixed effects: Laboratory Technician and Research Director correlate with rejection, likely reflecting historical under-hiring in those roles rather than actual job-fit criteria. Age at -0.230 compounds the gender bias for younger candidates. The model must be retrained with gender removed and fairness constraints applied to age-correlated features." />
    </div>
  );
}
