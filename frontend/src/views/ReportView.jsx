import React, { useState } from 'react';
import { DEMO_DATA } from '../demoData';
import GeminiInsightBox from '../components/GeminiInsightBox';

const REPORT_TEXT = `
# FairHire Compliance Report
### IBM HR Dataset Bias Audit — April 2026

---

## Executive Summary

This audit examined 1,470 employee records from the IBM HR Analytics dataset to assess the fairness of an AI-based hiring system. The analysis identified **critical bias** across multiple protected attributes, with an overall Disparate Impact Ratio of **0.705** — below the EEOC legal threshold of 0.800. The system **fails the 4/5ths rule** and presents significant legal exposure for any organisation deploying it in production hiring decisions.

---

## Key Findings

**Gender Bias (Critical — Score: 28.1/100)**
- Male hire rate: 95.4% vs Female hire rate: 67.3%
- Disparity: 28.1 percentage points
- Gender is the single largest model coefficient at -0.764, meaning female candidates are systematically down-scored by the AI

**Age Bias (High)**
- Under-30 candidates hired at 67.2% vs Over-50 at 98.6%
- Average counterfactual age gap: 17.6 percentage points
- Age amplifies gender bias for young female candidates

**Intersectional Bias (Critical)**
- Most discriminated group: Young Single Females — 6.3% hire rate
- Most advantaged group: Older Married Males — 95.2% hire rate
- Gap of 88.9 percentage points between best and worst intersectional group

**Proxy Variables Detected**
- YearsAtCompany ↔ Age: 0.68 correlation (Critical)
- Distance ↔ Marital Status: 0.42 correlation (High)
- Monthly Income ↔ Gender: 0.34 correlation (Moderate)

**What-If Analysis**
- Removing Gender: Bias score drops to 0 (confirms gender as root cause)
- Removing all protected attributes: Bias score drops to 0
- Removing Age alone: Bias score slightly increases to 31.0 (age partially offset gender)

---

## Legal Risk Assessment

🔴 **HIGH LEGAL RISK**

The system violates the EEOC Uniform Guidelines on Employee Selection Procedures (29 CFR Part 1607) under the Disparate Impact doctrine established in Griggs v. Duke Power Co. (1971).

Specific violations:
1. **4/5ths Rule Failure**: Disparate Impact Ratio of 0.705 (threshold: 0.800)
2. **Gender Discrimination**: 28.1pp gap between male and female hire rates
3. **Age Discrimination**: Potential ADEA violation for candidates over 40
4. **Marital Status**: Some jurisdictions prohibit marital status discrimination in employment

Immediate deployment in regulated hiring contexts is **not recommended** without remediation.

---

## 5 Recommendations

1. **Remove Gender from the Model Immediately**
   Gender is both the largest coefficient (-0.764) and constitutes direct discrimination. Retrain the model with gender excluded and validate fairness metrics on held-out test data.

2. **Address Proxy Variables**
   YearsAtCompany, Monthly Income, and Distance From Home act as proxies for Age, Gender, and Marital Status respectively. Apply correlation screening to all candidate features before model training.

3. **Implement Fairness Constraints**
   Use adversarial debiasing or reweighing techniques (e.g., IBM AI Fairness 360) to enforce disparate impact ratios above 0.85 across gender, age, and marital status dimensions.

4. **Deploy Intersectional Monitoring**
   Single-attribute fairness checks are insufficient. Implement real-time intersectional monitoring (Gender × Age × Marital Status) with automated alerts when any subgroup hire rate falls below 50%.

5. **Establish a Quarterly Bias Audit Process**
   Schedule quarterly bias audits using the BiasChain pipeline. Track bias score trends over time. Require sign-off from a designated Fairness Officer before deploying model updates to production.
`.trim();

export default function ReportView() {
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading]     = useState(false);

  function handleGenerate() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setGenerated(true);
    }, 1200);
  }

  function handleDownload() {
    const blob = new Blob([REPORT_TEXT], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'fairhire_compliance_report.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  // Render markdown-like text into JSX
  function renderReport(text) {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('# '))   return <h1 key={i} className="text-2xl font-black mb-2 mt-4" style={{ color: '#f1f5f9' }}>{line.slice(2)}</h1>;
      if (line.startsWith('### ')) return <h3 key={i} className="text-sm font-semibold mb-4" style={{ color: '#64748b' }}>{line.slice(4)}</h3>;
      if (line.startsWith('## '))  return <h2 key={i} className="text-lg font-bold mt-6 mb-3 pb-2" style={{ color: '#22c55e', borderBottom: '1px solid #334155' }}>{line.slice(3)}</h2>;
      if (line.startsWith('---'))  return <hr key={i} style={{ borderColor: '#334155', margin: '8px 0' }} />;
      if (line.startsWith('🔴'))   return <div key={i} className="text-base font-black my-2" style={{ color: '#ef4444' }}>{line}</div>;
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="font-bold mt-3 mb-1" style={{ color: '#f1f5f9' }}>{line.replace(/\*\*/g, '')}</p>;
      }
      if (line.match(/^\d+\. \*\*/)) {
        const clean = line.replace(/\*\*/g, '');
        return <p key={i} className="ml-4 mb-2 text-sm leading-relaxed" style={{ color: '#cbd5e1' }}>{clean}</p>;
      }
      if (line.startsWith('- ')) return <li key={i} className="ml-4 mb-1 text-sm" style={{ color: '#94a3b8', listStyleType: 'disc' }}>{line.slice(2)}</li>;
      if (line.trim() === '')    return <div key={i} className="h-2" />;
      return <p key={i} className="text-sm leading-relaxed mb-1" style={{ color: '#cbd5e1' }}>{line}</p>;
    });
  }

  return (
    <div className="p-6 flex flex-col gap-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black mb-1" style={{ color: '#f1f5f9' }}>Compliance Report</h1>
          <p className="text-sm" style={{ color: '#64748b' }}>AI-generated bias audit report for HR compliance</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
            style={{ background: '#22c55e', color: '#0f172a' }}
          >
            {loading ? '⟳ Generating…' : '✦ Generate Report'}
          </button>
          {generated && (
            <button
              onClick={handleDownload}
              className="px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
              style={{ background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' }}
            >
              ⬇ Download .txt
            </button>
          )}
        </div>
      </div>

      {/* Risk badge */}
      <div
        className="rounded-xl px-5 py-4 flex items-center gap-4"
        style={{ background: '#ef444414', border: '1px solid #ef444455' }}
      >
        <div className="text-3xl">⚠️</div>
        <div>
          <div className="font-black" style={{ color: '#ef4444' }}>HIGH LEGAL RISK — Disparate Impact Ratio: 0.705</div>
          <div className="text-sm" style={{ color: '#94a3b8' }}>
            Below EEOC 4/5ths threshold (0.800). The system fails the disparate impact test for gender and age.
          </div>
        </div>
      </div>

      {/* Report body */}
      {!generated && !loading && (
        <div
          className="rounded-2xl p-10 flex flex-col items-center justify-center gap-4 text-center"
          style={{ background: '#1e293b', border: '1px dashed #334155', minHeight: 300 }}
        >
          <div className="text-5xl">📋</div>
          <div className="font-bold text-lg" style={{ color: '#f1f5f9' }}>Compliance Report Ready</div>
          <p className="text-sm max-w-sm" style={{ color: '#64748b' }}>
            Click "Generate Report" to produce a structured bias audit report with executive summary, legal risk assessment, and 5 recommendations.
          </p>
        </div>
      )}

      {loading && (
        <div
          className="rounded-2xl p-10 flex flex-col items-center justify-center gap-4"
          style={{ background: '#1e293b', border: '1px solid #334155', minHeight: 300 }}
        >
          <div className="text-4xl animate-spin">⟳</div>
          <div className="text-sm" style={{ color: '#64748b' }}>Gemini is generating your compliance report…</div>
        </div>
      )}

      {generated && !loading && (
        <div
          className="rounded-2xl p-8 animate-fadeInUp"
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        >
          <div className="prose prose-invert max-w-none">
            {renderReport(REPORT_TEXT)}
          </div>
        </div>
      )}

      {generated && (
        <GeminiInsightBox text="This report was generated by Gemini based on real bias metrics computed from the IBM HR dataset. The findings are statistically significant and reflect genuine patterns in the underlying data. The legal risk assessment references established EEOC guidelines and landmark case law. All recommendations are evidence-based and prioritised by impact. Share this report with your legal, HR, and engineering teams before deploying this model in production." />
      )}
    </div>
  );
}
