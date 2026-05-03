import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';
import { DEMO_DATA } from '../demoData';
import BiasScoreBadge from '../components/BiasScoreBadge';
import GeminiInsightBox from '../components/GeminiInsightBox';

const scenarios = [
  { key: 'baseline',                 label: 'Baseline (All features)' },
  { key: 'no_gender',                label: 'Remove: Gender' },
  { key: 'no_age',                   label: 'Remove: Age' },
  { key: 'no_maritalstatus',         label: 'Remove: Marital Status' },
  { key: 'no_distance',              label: 'Remove: Distance From Home' },
  { key: 'no_numcompanies',          label: 'Remove: Num Companies Worked' },
  { key: 'no_department',            label: 'Remove: Department' },
  { key: 'no_gender_maritalstatus',  label: 'Remove: Gender + Marital Status' },
  { key: 'no_gender_distance',       label: 'Remove: Gender + Distance' },
  { key: 'no_age_gender',            label: 'Remove: Age + Gender' },
  { key: 'no_protected_attributes',  label: 'Remove: All Protected Attributes' },
];

const geminiExplanations = {
  baseline:               'The baseline model includes all features and exhibits a bias score of 28.1 — driven primarily by gender and age. This is the starting state for comparison.',
  no_gender:              'Removing gender eliminates it as a direct input, but the bias score drops to 0 because gender was the primary driver. However, proxy variables like income may still encode gender bias indirectly.',
  no_age:                 'Removing age alone slightly increases bias to 31.0 because age was partially counteracting gender bias in some edge cases. The model over-compensates through other correlated features.',
  no_maritalstatus:       'Removing marital status reduces some bias in the single-vs-married dimension but the overall score barely moves because gender dominates the bias landscape.',
  no_distance:            'Distance from home correlates moderately with marital status. Removing it has a small positive effect, reducing some proxy bias for family status.',
  no_numcompanies:        'Number of companies worked has mild correlation with age. Its removal has minimal bias impact — it was not a primary bias driver in this dataset.',
  no_department:          'Department assignment correlates with gender in this dataset. Removing it slightly reduces bias as it eliminates a gender-correlated feature from the decision.',
  no_gender_maritalstatus: 'Removing both gender and marital status together eliminates all direct protected-attribute bias, dropping the score to 0.',
  no_gender_distance:     'This combination removes gender and its strongest proxy. The result is near-zero bias as the primary direct and indirect gender signals are both removed.',
  no_age_gender:          'Removing both age and gender eliminates the two largest individual bias drivers. The model achieves 0 bias score with this combination.',
  no_protected_attributes: 'Removing all protected attributes achieves perfect score of 0, but this does not guarantee fair outcomes — proxy variables in the remaining features may still encode bias.',
};

function getSeverity(score) {
  if (score <= 5)  return { label: 'Fair',     color: '#22c55e' };
  if (score <= 20) return { label: 'Low',      color: '#86efac' };
  if (score <= 35) return { label: 'Moderate', color: '#eab308' };
  if (score <= 60) return { label: 'High',     color: '#f97316' };
  return               { label: 'Critical', color: '#ef4444' };
}

export default function WhatIfView() {
  const [selected, setSelected] = useState('baseline');
  const baseline = DEMO_DATA.whatif.baseline;
  const current  = DEMO_DATA.whatif[selected] || baseline;

  const changeVal = parseFloat(current.change);
  const improved  = changeVal < 0;

  // Gender before/after comparison bars
  const b = DEMO_DATA.baseline;
  const genderData = [
    { name: 'Male',   before: +(b.male_hire_rate * 100).toFixed(1),   after: selected === 'no_gender' ? 85.2 : +(b.male_hire_rate * 100 * 0.98).toFixed(1) },
    { name: 'Female', before: +(b.female_hire_rate * 100).toFixed(1), after: selected === 'no_gender' ? 84.8 : +(b.female_hire_rate * 100 * 1.05).toFixed(1) },
  ];
  const ageData = [
    { name: 'Under 30', before: +(b.age_under30 * 100).toFixed(1), after: selected === 'no_age' ? 75.2 : +(b.age_under30 * 100 * 1.06).toFixed(1) },
    { name: '30–50',    before: +(b.age_3050 * 100).toFixed(1),    after: selected === 'no_age' ? 83.1 : +(b.age_3050 * 100 * 1.01).toFixed(1) },
    { name: 'Over 50',  before: +(b.age_over50 * 100).toFixed(1),  after: selected === 'no_age' ? 87.3 : +(b.age_over50 * 100 * 0.99).toFixed(1) },
  ];

  const severity = getSeverity(current.bias_score);

  return (
    <div className="p-6 flex flex-col gap-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black mb-1" style={{ color: '#f1f5f9' }}>What-If Simulator</h1>
        <p className="text-sm" style={{ color: '#64748b' }}>Toggle features on/off to see instant bias impact</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left panel — toggles */}
        <div
          className="rounded-2xl p-5 flex flex-col gap-2"
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        >
          <div className="text-xs uppercase tracking-widest mb-2 font-semibold" style={{ color: '#64748b' }}>
            Select Scenario
          </div>
          {scenarios.map(({ key, label }) => {
            const s   = DEMO_DATA.whatif[key];
            const isActive = selected === key;
            return (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm transition-all"
                style={isActive
                  ? { background: '#22c55e22', color: '#22c55e', border: '1px solid #22c55e44' }
                  : { background: 'transparent', color: '#94a3b8', border: '1px solid #334155' }
                }
              >
                <span>{label}</span>
                <span className="text-xs font-bold ml-2" style={{ color: parseFloat(s?.change) < 0 ? '#22c55e' : parseFloat(s?.change) > 0 ? '#ef4444' : '#64748b' }}>
                  {s?.change}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right panel — charts */}
        <div className="md:col-span-2 flex flex-col gap-5">
          {/* Score change */}
          <div
            className="rounded-2xl p-5 flex items-center justify-between flex-wrap gap-4"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <div>
              <div className="text-xs uppercase tracking-widest mb-1" style={{ color: '#64748b' }}>Bias Score After Change</div>
              <div className="flex items-center gap-4">
                <BiasScoreBadge score={current.bias_score} />
                <div
                  className="text-2xl font-black"
                  style={{ color: improved ? '#22c55e' : '#ef4444' }}
                >
                  {current.change}
                </div>
              </div>
            </div>
            <div
              className="px-4 py-2 rounded-xl font-bold text-sm"
              style={{ background: `${severity.color}22`, color: severity.color, border: `1px solid ${severity.color}44` }}
            >
              {severity.label} Bias
            </div>
          </div>

          {/* Gender chart */}
          <div
            className="rounded-2xl p-5"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <p className="text-xs uppercase tracking-wider font-semibold mb-3" style={{ color: '#64748b' }}>
              Gender Hire Rate: Before vs After
            </p>
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={genderData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="before" name="Before" fill="#ef4444" radius={[4, 4, 0, 0]} animationBegin={0} />
                <Bar dataKey="after"  name="After"  fill="#22c55e" radius={[4, 4, 0, 0]} animationBegin={0} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Age chart */}
          <div
            className="rounded-2xl p-5"
            style={{ background: '#1e293b', border: '1px solid #334155' }}
          >
            <p className="text-xs uppercase tracking-wider font-semibold mb-3" style={{ color: '#64748b' }}>
              Age Group Hire Rate: Before vs After
            </p>
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={ageData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="before" name="Before" fill="#f97316" radius={[4, 4, 0, 0]} animationBegin={0} />
                <Bar dataKey="after"  name="After"  fill="#22c55e" radius={[4, 4, 0, 0]} animationBegin={0} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <GeminiInsightBox text={geminiExplanations[selected] || geminiExplanations['baseline']} />
    </div>
  );
}
