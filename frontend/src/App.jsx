import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import LandingView from './views/LandingView';
import BiasChainView from './views/BiasChainView';
import BiasLensView from './views/BiasLensView';
import WhatIfView from './views/WhatIfView';
import IntersectionalView from './views/IntersectionalView';
import FeatureImportanceView from './views/FeatureImportanceView';
import CandidateExplorerView from './views/CandidateExplorerView';
import ReportView from './views/ReportView';

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0f172a' }}>
      {/* Sidebar — hidden on landing page via CSS below */}
      <Routes>
        <Route path="/" element={null} />
        <Route path="*" element={<Sidebar />} />
      </Routes>

      {/* Main content area */}
      <main className="flex-1 overflow-y-auto">
        {/* DEMO MODE banner */}
        <div className="w-full text-center py-1 text-xs font-semibold tracking-widest"
             style={{ background: '#22c55e22', color: '#22c55e', borderBottom: '1px solid #22c55e44' }}>
          ✦ DEMO MODE — Pre-loaded with IBM HR Dataset Results ✦
        </div>

        <Routes>
          <Route path="/"                  element={<LandingView />} />
          <Route path="/biaschain"         element={<BiasChainView />} />
          <Route path="/biaslens"          element={<BiasLensView />} />
          <Route path="/whatif"            element={<WhatIfView />} />
          <Route path="/intersectional"    element={<IntersectionalView />} />
          <Route path="/featureimportance" element={<FeatureImportanceView />} />
          <Route path="/candidates"        element={<CandidateExplorerView />} />
          <Route path="/report"            element={<ReportView />} />
          <Route path="*"                  element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
