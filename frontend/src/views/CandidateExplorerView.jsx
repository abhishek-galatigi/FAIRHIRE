import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { DEMO_DATA } from '../demoData';
import GeminiInsightBox from '../components/GeminiInsightBox';

const PROTECTED_FEATURES = new Set(['Gender', 'Age', 'MaritalStatus_Single', 'MaritalStatus']);

const geminiExplanations = {
  102: "Candidate #102, a 20-year-old female Laboratory Technician, was rejected primarily due to her job role (0.977), which historically correlates with rejection in this model. More concerningly, Gender contributed 0.737 to the rejection signal — a clear indication of bias. Her age further amplified the rejection. While her training record partially offset these factors, the decision appears substantially driven by protected characteristics rather than merit.",
  11: "Candidate #11, a 35-year-old male, was hired with a very low risk score of 0.043. Gender alone contributed -0.650 towards hiring — meaning his male status was the single strongest positive signal. This is the mirror image of bias: males receive a systematic advantage. His age and income profile reinforced the hire decision. No role-specific factors drove this outcome.",
  301: "Candidate #301, a 28-year-old single female, was rejected with a score of 0.681. Gender (0.720) and marital status (0.580) together accounted for the majority of the rejection signal. These are both protected characteristics under employment law. Her income level partially favoured hiring, but was insufficient to overcome the bias. This decision has significant legal exposure.",
  756: "Candidate #756, a 45-year-old male, achieved the lowest rejection risk at 0.021. Age contributed -0.450 and gender -0.700 to the hire signal — both protected attributes providing systematic advantage. His decades of experience were also positive factors, though the protected-attribute contribution alone was sufficient for a hire decision. This illustrates how bias works in both directions.",
  894: "Candidate #894, a 24-year-old single female, received the highest rejection score at 0.812. The compounding of gender (0.780), age (0.650), and single marital status (0.540) created a triple-protected-attribute penalty. No neutral feature was strong enough to counteract this bias. This is a textbook case of intersectional discrimination and the highest legal-risk decision in this dataset.",
  412: "Candidate #412, a 52-year-old male, was hired comfortably. Advanced age was the primary driver at -0.820, combined with gender at -0.680. Long tenure and total working years further reinforced the hire. However, the fact that protected attributes (age + gender) dominate the decision means this hire reflects systematic bias in favour of older males rather than objective qualification.",
  555: "Candidate #555, a 33-year-old female in Sales, was rejected with a score of 0.591. Gender and department assignment together drove the rejection. Monthly income partially favoured hiring. The Sales department shows a particularly high gender bias coefficient in this dataset, suggesting departmental culture is amplifying model bias.",
  789: "Candidate #789, a 29-year-old male, was hired with a score of 0.175. Gender (-0.620) was the primary positive factor, while distance from home partially worked against him. Income and experience reinforced the hire. The decision was substantially driven by gender rather than role-specific qualifications.",
  903: "Candidate #903, a 41-year-old single female Research Director, received a borderline rejection at 0.449. Unusually, her Research Director job role strongly favoured hiring (-0.560) but was overridden by gender bias (0.650) and marital status (0.420). This is particularly egregious as it shows the model rejecting a senior candidate due to protected characteristics despite role-fit signals pointing to hire.",
};

function CandidateCard({ candidate }) {
  const [expanded, setExpanded] = useState(false);
  const isHire = candidate.decision === 'Hire';
  const decColor = isHire ? '#22c55e' : '#ef4444';

  const factorData = candidate.top_factors.map((f) => ({
    name: f.feature.replace(/_/g, ' '),
    value: Math.abs(f.contribution),
    direction: f.direction,
    isProtected: PROTECTED_FEATURES.has(f.feature),
  }));

  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-3 cursor-pointer transition-all hover:scale-[1.02]"
      style={{ background: '#1e293b', border: `1px solid ${expanded ? decColor + '66' : '#334155'}` }}
      onClick={() => setExpanded((e) => !e)}
    >
      {/* Card header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm"
            style={{
              background: candidate.gender === 'Male' ? '#3b82f622' : '#ec489922',
              color: candidate.gender === 'Male' ? '#3b82f6' : '#ec4899',
            }}
          >
            {candidate.gender === 'Male' ? '♂' : '♀'}
          </div>
          <div>
            <div className="font-bold text-sm" style={{ color: '#f1f5f9' }}>
              Candidate #{candidate.id}
            </div>
            <div className="text-xs" style={{ color: '#64748b' }}>
              {candidate.gender} · Age {candidate.age}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className="px-3 py-1 rounded-lg font-bold text-xs"
            style={{ background: `${decColor}22`, color: decColor, border: `1px solid ${decColor}44` }}
          >
            {isHire ? '✅ Hire' : '❌ Reject'}
          </span>
          <span className="text-xs font-mono" style={{ color: '#64748b' }}>
            score: {candidate.score.toFixed(3)}
          </span>
        </div>
      </div>

      {/* Score bar */}
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#334155' }}>
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${candidate.score * 100}%`, background: decColor }}
        />
      </div>

      <div className="text-xs text-center" style={{ color: '#475569' }}>
        {expanded ? '▲ Click to collapse' : '▼ Click to see top factors'}
      </div>

      {/* Expanded section */}
      {expanded && (
        <div className="mt-2 flex flex-col gap-4 animate-fadeInUp">
          <div>
            <div className="text-xs uppercase tracking-widest font-semibold mb-3" style={{ color: '#64748b' }}>
              Top 5 Decision Factors
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={factorData} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" domain={[0, 1]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={140}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v, _, props) => [
                    v.toFixed(3),
                    props.payload.direction === 'favors_hiring' ? '▲ Favours Hiring' : '▼ Favours Rejection',
                  ]}
                  contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} animationBegin={0}>
                  {factorData.map((d) => (
                    <Cell
                      key={d.name}
                      fill={
                        d.direction === 'favors_hiring'
                          ? '#22c55e'
                          : d.isProtected
                            ? '#ef4444'
                            : '#f97316'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs" style={{ color: '#94a3b8' }}>
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#22c55e' }} /> Favours hiring
              </div>
              <div className="flex items-center gap-1.5 text-xs" style={{ color: '#94a3b8' }}>
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#ef4444' }} /> Protected attr (rejection)
              </div>
              <div className="flex items-center gap-1.5 text-xs" style={{ color: '#94a3b8' }}>
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#f97316' }} /> Neutral (rejection)
              </div>
            </div>
          </div>
          <GeminiInsightBox text={geminiExplanations[candidate.id] || 'No explanation available for this candidate.'} />
        </div>
      )}
    </div>
  );
}

export default function CandidateExplorerView() {
  return (
    <div className="p-6 flex flex-col gap-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-black mb-1" style={{ color: '#f1f5f9' }}>Candidate Explorer</h1>
        <p className="text-sm" style={{ color: '#64748b' }}>
          Click any card to see the top factors driving each hiring decision
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Candidates', value: DEMO_DATA.candidates.length, color: '#94a3b8' },
          { label: 'Hired', value: DEMO_DATA.candidates.filter(c => c.decision === 'Hire').length, color: '#22c55e' },
          { label: 'Rejected', value: DEMO_DATA.candidates.filter(c => c.decision === 'Reject').length, color: '#ef4444' },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="rounded-xl p-4 text-center"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <div className="text-3xl font-black" style={{ color }}>{value}</div>
            <div className="text-xs mt-1" style={{ color: '#64748b' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Grid of candidate cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {DEMO_DATA.candidates.map((c) => (
          <CandidateCard key={c.id} candidate={c} />
        ))}
      </div>
    </div>
  );
}
