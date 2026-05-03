import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';
import { DEMO_DATA } from '../demoData';
import BiasScoreBadge from '../components/BiasScoreBadge';
import GeminiInsightBox from '../components/GeminiInsightBox';

const Card = ({ children, className = '' }) => (
  <div
    className={`rounded-2xl p-6 ${className}`}
    style={{ background: '#1e293b', border: '1px solid #334155' }}
  >
    {children}
  </div>
);

const StageHeader = ({ num, title, score }) => (
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-3">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black"
        style={{ background: '#22c55e22', color: '#22c55e', border: '1px solid #22c55e44' }}
      >
        {num}
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest mb-0.5" style={{ color: '#64748b' }}>Stage {num}</div>
        <div className="font-bold" style={{ color: '#f1f5f9' }}>{title}</div>
      </div>
    </div>
    <BiasScoreBadge score={score} label="Stage Score" />
  </div>
);

// Stage 1 – Data Audit
function Stage1() {
  const { male_hire_rate, female_hire_rate, age_under30, age_3050, age_over50 } = DEMO_DATA.baseline;

  const genderData = [
    { name: 'Male', value: +(male_hire_rate * 100).toFixed(1) },
    { name: 'Female', value: +(female_hire_rate * 100).toFixed(1) },
  ];
  const ageData = [
    { name: 'Under 30', value: +(age_under30 * 100).toFixed(1) },
    { name: '30–50',    value: +(age_3050 * 100).toFixed(1) },
    { name: 'Over 50',  value: +(age_over50 * 100).toFixed(1) },
  ];

  return (
    <Card className="animate-fadeInUp">
      <StageHeader num={1} title="Data Audit" score={15} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
            Gender Hire Rates
          </p>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={genderData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} animationBegin={0}>
                <Cell fill="#22c55e" />
                <Cell fill="#ef4444" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
            Age Group Hire Rates
          </p>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={ageData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} animationBegin={0}>
                <Cell fill="#ef4444" />
                <Cell fill="#eab308" />
                <Cell fill="#22c55e" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <GeminiInsightBox text="The dataset reveals significant gender imbalance: female employees face a hire rate of 67.3% versus 95.4% for males — a 28.1 percentage point gap. Age disparities are equally pronounced, with candidates under 30 hired at only 67.2% compared to 98.6% for those over 50. These imbalances suggest systemic preferences that could expose the organisation to legal liability under EEOC disparate impact doctrine. HR managers should investigate whether experience-based screening criteria are inadvertently acting as proxies for age and gender." />
    </Card>
  );
}

// Stage 2 – Proxy Detection
function Stage2() {
  const proxyData = [
    { name: 'Income ↔ Gender', corr: 0.34 },
    { name: 'YearsAtCo ↔ Age', corr: 0.68 },
    { name: 'Distance ↔ Marital', corr: 0.42 },
    { name: 'Overtime ↔ Gender', corr: 0.38 },
    { name: 'Dept ↔ Gender', corr: 0.31 },
  ];

  return (
    <Card className="animate-fadeInUp">
      <StageHeader num={2} title="Proxy Variable Detection" score={42} />
      <div className="overflow-x-auto mb-2">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #334155' }}>
              {['Feature Pair', 'Correlation', 'Risk'].map((h) => (
                <th key={h} className="text-left py-2 px-3 text-xs uppercase tracking-wider font-semibold" style={{ color: '#64748b' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {proxyData.map((row) => {
              const risk = row.corr >= 0.6 ? { label: 'Critical', color: '#ef4444' }
                         : row.corr >= 0.4 ? { label: 'High',     color: '#f97316' }
                         :                   { label: 'Moderate', color: '#eab308' };
              return (
                <tr key={row.name} style={{ borderBottom: '1px solid #1e293b' }}>
                  <td className="py-2.5 px-3 font-medium" style={{ color: '#f1f5f9' }}>{row.name}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 rounded-full" style={{ width: `${row.corr * 100}px`, background: risk.color }} />
                      <span style={{ color: risk.color }}>{row.corr.toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: `${risk.color}22`, color: risk.color }}>
                      {risk.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <GeminiInsightBox text="Proxy variables are features that appear neutral but secretly encode protected characteristics. In this dataset, YearsAtCompany correlates with age at 0.68 — meaning the algorithm effectively uses tenure as an age signal. Monthly income correlates with gender at 0.34, reflecting historical pay gaps that the model then reinforces in hiring decisions. The most dangerous combination is income + tenure acting together, which amplifies both gender and age bias simultaneously." />
    </Card>
  );
}

// Stage 3 – Counterfactual
function Stage3() {
  const { counterfactuals } = DEMO_DATA;
  const cfData = [
    { name: 'Department', gap: counterfactuals.department.avg_gap },
    { name: 'Gender',     gap: counterfactuals.gender.avg_gap },
    { name: 'Age',        gap: counterfactuals.age.avg_gap },
    { name: 'Marital',    gap: counterfactuals.marital.avg_gap },
    { name: 'Education',  gap: counterfactuals.education.avg_gap },
  ].sort((a, b) => b.gap - a.gap);

  return (
    <Card className="animate-fadeInUp">
      <StageHeader num={3} title="Counterfactual Testing" score={34} />
      <p className="text-xs mb-3" style={{ color: '#64748b' }}>Average bias gap when only the protected attribute is changed (identical profiles)</p>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={cfData} layout="vertical" barSize={18}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
          <XAxis type="number" domain={[0, 0.4]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
          <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(v) => `${(v * 100).toFixed(1)}%`} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
          <Bar dataKey="gap" radius={[0, 4, 4, 0]} animationBegin={0}>
            {cfData.map((d) => (
              <Cell key={d.name} fill={d.gap >= 0.3 ? '#ef4444' : d.gap >= 0.2 ? '#f97316' : d.gap >= 0.1 ? '#eab308' : '#22c55e'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <GeminiInsightBox text="Counterfactual testing swaps a single protected attribute while keeping all other profile details identical. Department shows the highest gap at 34.0% — meaning identical candidates are treated very differently based solely on their department assignment. Gender follows at 23.9%, confirmed as the second-largest driver of bias. Education shows negligible bias at 3.0%, suggesting the model learned legitimate skill distinctions there. The department finding is the most urgent: it may reflect department-level hiring managers applying inconsistent standards." />
    </Card>
  );
}

// Stage 4 – Outcome Audit
function Stage4() {
  const b = DEMO_DATA.baseline;
  const outcomeData = [
    { name: 'Male',     rate: +(b.male_hire_rate * 100).toFixed(1) },
    { name: 'Female',   rate: +(b.female_hire_rate * 100).toFixed(1) },
    { name: 'Single',   rate: +(b.single_hire_rate * 100).toFixed(1) },
    { name: 'Married',  rate: +(b.married_hire_rate * 100).toFixed(1) },
    { name: 'Divorced', rate: +(b.divorced_hire_rate * 100).toFixed(1) },
  ];
  const pass = b.disparate_impact_ratio >= 0.8;

  return (
    <Card className="animate-fadeInUp">
      <StageHeader num={4} title="Outcome Audit" score={28} />
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <div className="rounded-xl px-4 py-2" style={{ background: '#0f172a', border: '1px solid #334155' }}>
          <div className="text-xs" style={{ color: '#64748b' }}>Disparate Impact Ratio</div>
          <div className="font-black text-xl" style={{ color: '#f1f5f9' }}>{b.disparate_impact_ratio.toFixed(3)}</div>
        </div>
        <div className={`rounded-xl px-4 py-2 font-bold text-sm`}
             style={{ background: pass ? '#22c55e22' : '#ef444422', color: pass ? '#22c55e' : '#ef4444', border: `1px solid ${pass ? '#22c55e' : '#ef4444'}44` }}>
          4/5ths Rule: {pass ? '✅ PASS' : '❌ FAIL'}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={150}>
        <BarChart data={outcomeData} barSize={30}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
          <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
          <Bar dataKey="rate" radius={[4, 4, 0, 0]} animationBegin={0}>
            {outcomeData.map((d) => (
              <Cell key={d.name} fill={d.rate >= 80 ? '#22c55e' : d.rate >= 60 ? '#eab308' : '#ef4444'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <GeminiInsightBox text="The outcome audit reveals the system fails the EEOC 4/5ths rule with a disparate impact ratio of 0.705 — well below the 0.8 legal threshold. Female candidates are hired at 67.3% vs 95.4% for males, a gap that constitutes prima facie discrimination under US employment law. Single employees face significantly lower hire rates than divorced or married counterparts, suggesting marital status is influencing outcomes. Immediate actions: (1) audit interview panel composition for gender balance, (2) remove gender from all model features, (3) implement quarterly bias monitoring." />
    </Card>
  );
}

export default function BiasChainView() {
  const overallScore = 28.1;
  return (
    <div className="p-6 flex flex-col gap-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black mb-1" style={{ color: '#f1f5f9' }}>BiasChain Audit</h1>
          <p className="text-sm" style={{ color: '#64748b' }}>4-stage pipeline analysis of IBM HR Dataset</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="text-xs uppercase tracking-widest" style={{ color: '#64748b' }}>Overall Score</div>
          <BiasScoreBadge score={overallScore} />
        </div>
      </div>

      <Stage1 />
      <Stage2 />
      <Stage3 />
      <Stage4 />
    </div>
  );
}
