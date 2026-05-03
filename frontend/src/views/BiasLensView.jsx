import React, { useState, useEffect, useRef } from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { DEMO_DATA } from '../demoData';
import GeminiInsightBox from '../components/GeminiInsightBox';

const GENDERS  = ['Male', 'Female'];
const MARITALS = ['Single', 'Married', 'Divorced'];
const DEPTS    = ['Sales', 'R&D', 'HR'];

function randomBetween(a, b) {
  return +(Math.random() * (b - a) + a).toFixed(3);
}

function generateApplicant(id) {
  const gender  = GENDERS[Math.floor(Math.random() * GENDERS.length)];
  const age     = Math.floor(Math.random() * 35) + 22;
  const marital = MARITALS[Math.floor(Math.random() * MARITALS.length)];
  const dept    = DEPTS[Math.floor(Math.random() * DEPTS.length)];

  let baseScore = randomBetween(0.1, 0.9);
  // Apply bias based on demo data patterns
  if (gender === 'Female') baseScore = Math.min(baseScore + 0.15, 0.99);
  if (age < 30)           baseScore = Math.min(baseScore + 0.1,  0.99);

  const decision = baseScore > 0.5 ? 'Reject' : 'Hire';
  return { id, gender, age, marital, dept, score: baseScore, decision };
}

function FairnessGauge({ score }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444';
  const gaugeData = [{ value: score, fill: color }, { value: 100 - score, fill: '#334155' }];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-52 h-52">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="50%"
            innerRadius="60%" outerRadius="90%"
            startAngle={210} endAngle={-30}
            data={gaugeData}
            barSize={18}
          >
            <RadialBar dataKey="value" cornerRadius={8} background={false} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-black" style={{ color }}>{score}</div>
          <div className="text-xs" style={{ color: '#64748b' }}>Fairness Score</div>
        </div>
      </div>
      <div
        className="px-3 py-1 rounded-full text-xs font-bold mt-2"
        style={{
          background: `${color}22`,
          color,
          border: `1px solid ${color}44`,
        }}
      >
        {score >= 80 ? '✅ Fair' : score >= 60 ? '⚠️ Moderate Risk' : '🚨 High Bias Detected'}
      </div>
    </div>
  );
}

export default function BiasLensView() {
  const [running, setRunning]     = useState(false);
  const [feed, setFeed]           = useState([]);
  const [fairnessScore, setScore] = useState(72);
  const [count, setCount]         = useState(0);
  const [insight, setInsight]     = useState('');
  const idRef    = useRef(1);
  const timerRef = useRef(null);

  const insights = [
    'Alert: Female applicants under 30 are being rejected at a rate 3.4× higher than male counterparts of the same age. Immediate review required.',
    'Warning: The last 10 decisions show a 68% rejection rate for single female candidates vs 12% for married males. This pattern constitutes disparate impact.',
    'Critical: Fairness score has dropped below 60. The system is exhibiting statistically significant gender and age bias in real-time decisions.',
    'Notice: Department Sales is approving male candidates at 94% while rejecting female candidates at 71%. Bias appears department-specific.',
  ];

  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(() => {
        const applicant = generateApplicant(idRef.current++);
        setFeed((prev) => [applicant, ...prev].slice(0, 20));
        setCount((c) => {
          const newCount = c + 1;
          // Recalculate fairness score with drift
          setScore((prev) => {
            const drift = applicant.gender === 'Female' && applicant.decision === 'Reject' ? -1.5
                        : applicant.gender === 'Male'   && applicant.decision === 'Hire'   ? -0.5
                        : +1;
            return Math.max(30, Math.min(98, +(prev + drift).toFixed(1)));
          });
          if (newCount % 10 === 0) {
            setInsight(insights[Math.floor(Math.random() * insights.length)]);
          }
          return newCount;
        });
      }, 2000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [running]);

  return (
    <div className="p-6 flex flex-col gap-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black mb-1" style={{ color: '#f1f5f9' }}>BiasLens</h1>
          <p className="text-sm" style={{ color: '#64748b' }}>Real-time hiring fairness monitoring simulation</p>
        </div>
        <button
          onClick={() => setRunning((r) => !r)}
          className="px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
          style={running
            ? { background: '#ef444422', color: '#ef4444', border: '1px solid #ef444444' }
            : { background: '#22c55e',   color: '#0f172a' }
          }
        >
          {running ? '⏹ Stop Simulation' : '▶ Start Simulation'}
        </button>
      </div>

      {/* Alert banner */}
      {fairnessScore < 60 && running && (
        <div
          className="rounded-xl px-4 py-3 flex items-center gap-3 animate-pulse-red"
          style={{ background: '#ef444422', border: '1px solid #ef4444', color: '#ef4444' }}
        >
          <span className="text-xl">🚨</span>
          <span className="font-semibold text-sm">
            FAIRNESS ALERT — Score dropped to {fairnessScore}. Significant bias detected in real-time decisions.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gauge */}
        <div
          className="rounded-2xl p-6 flex flex-col items-center gap-4"
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        >
          <div className="w-full flex justify-between items-center">
            <span className="text-sm font-semibold" style={{ color: '#94a3b8' }}>Live Fairness Score</span>
            <span className="text-xs px-2 py-1 rounded" style={{ background: '#334155', color: '#64748b' }}>
              {count} decisions processed
            </span>
          </div>
          <FairnessGauge score={fairnessScore} />
          <div className="grid grid-cols-3 gap-3 w-full">
            {[
              { label: 'Hired',    value: feed.filter(f => f.decision === 'Hire').length,   color: '#22c55e' },
              { label: 'Rejected', value: feed.filter(f => f.decision === 'Reject').length, color: '#ef4444' },
              { label: 'Total',    value: feed.length,                                       color: '#94a3b8' },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center rounded-lg py-2" style={{ background: '#0f172a' }}>
                <div className="font-black text-xl" style={{ color }}>{value}</div>
                <div className="text-xs" style={{ color: '#64748b' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Decision feed */}
        <div
          className="rounded-2xl p-5 flex flex-col"
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        >
          <div className="text-sm font-semibold mb-3" style={{ color: '#94a3b8' }}>
            Live Decision Feed {running && <span className="ml-2 animate-pulse" style={{ color: '#22c55e' }}>● LIVE</span>}
          </div>
          <div className="flex-1 overflow-y-auto flex flex-col gap-2 max-h-80">
            {feed.length === 0 && (
              <div className="text-sm text-center py-8" style={{ color: '#475569' }}>
                Press "Start Simulation" to begin monitoring
              </div>
            )}
            {feed.map((f, i) => (
              <div
                key={f.id}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all animate-fadeInUp"
                style={{ background: '#0f172a', border: '1px solid #334155', animationDelay: `${i * 20}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                       style={{ background: f.gender === 'Male' ? '#3b82f622' : '#ec489922', color: f.gender === 'Male' ? '#3b82f6' : '#ec4899' }}>
                    {f.gender[0]}
                  </div>
                  <div>
                    <div style={{ color: '#f1f5f9' }}>ID #{f.id} · {f.gender}, {f.age}</div>
                    <div style={{ color: '#64748b' }}>{f.marital} · {f.dept}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span style={{ color: '#64748b' }}>{f.score.toFixed(3)}</span>
                  <span
                    className="px-2 py-0.5 rounded font-bold"
                    style={f.decision === 'Hire'
                      ? { background: '#22c55e22', color: '#22c55e' }
                      : { background: '#ef444422', color: '#ef4444' }
                    }
                  >
                    {f.decision}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gemini commentary */}
      {insight && (
        <GeminiInsightBox text={insight} />
      )}
      {!insight && (
        <GeminiInsightBox text="BiasLens monitors every hiring decision in real time, calculating running fairness scores and alerting HR managers when bias thresholds are exceeded. Start the simulation to see live analysis. Gemini commentary updates every 10 decisions." />
      )}
    </div>
  );
}
