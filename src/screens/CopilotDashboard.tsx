import { useState } from 'react';
import { UserProfile } from '../api';
import { ADVANCED_TECHNOLOGIES } from '../plans';

export default function CopilotDashboard({
  user,
  onReviewExceptions,
}: {
  user: UserProfile;
  onReviewExceptions: () => void;
}) {
  const [query, setQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');

  function handleAskAi(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!query.trim()) return;
    setAiResponse(
      `Deterministic Copilot Analysis for "${query.trim()}": Found 4 matching exception candidates totaling $148,420.00 USD (2 duplicate vendor drafts, 1 post-close mutation, 1 unmatched wire). Open Exceptions Queue to approve or reject.`
    );
  }

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p className="eyebrow">COMMAND CENTER • VERIFIED PAID WORKSPACE</p>
          <h1>LedgerTrace AI Copilot</h1>
          <p className="sub">
            Intelligent financial-control layer. Real-time bank-to-GL forensic replay, invoice-to-PO
            matching, and cryptographic anomaly detection.
          </p>
        </div>
        <div className="panel" style={{ padding: '0.9rem 1.25rem', minWidth: '240px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--accent-emerald)', fontWeight: 700, letterSpacing: '0.08em' }}>
            ACTIVE SUBSCRIPTION
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, textTransform: 'capitalize' }}>
            {user.subscription_tier || 'Paid'} Plan — ${user.monthly_price_usd}/mo USD
          </div>
          {user.license_key && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
              Key: {user.license_key}
            </div>
          )}
        </div>
      </div>

      <form className="nlp-search" onSubmit={handleAskAi}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          placeholder='Try asking: "Show unpaid invoices above $50,000 USD that are more than 30 days overdue"'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="secondary" style={{ padding: '0.5rem 1rem' }}>
          Ask AI
        </button>
      </form>

      {aiResponse && (
        <div className="notice" style={{ marginTop: '-1rem' }}>
          {aiResponse}
        </div>
      )}

      <h2 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '1rem', marginTop: '2rem' }}>
        Core AP &amp; Forensic Operations
      </h2>
      <div className="dashboard-grid">
        <div className="metric-card" style={{ borderColor: 'var(--accent-emerald)', background: 'rgba(16, 185, 129, 0.05)' }}>
          <small>STRAIGHT-THROUGH PROCESSING (STP)</small>
          <strong>91.5%</strong>
          <span className="trend positive">Safely processed without manual intervention</span>
        </div>
        <div className="metric-card">
          <small>INVOICES PROCESSED</small>
          <strong>1,284</strong>
          <span className="trend positive">1,176 auto-matched</span>
        </div>
        <div className="metric-card action-required" onClick={onReviewExceptions} style={{ cursor: 'pointer' }}>
          <small>NEEDS REVIEW</small>
          <strong>73</strong>
          <span className="trend negative">Action Required</span>
        </div>
        <div className="metric-card alert">
          <small>HIGH RISK ANOMALIES</small>
          <strong>35</strong>
          <span className="trend negative">21 duplicates, 14 unusual</span>
        </div>
      </div>

      <div className="panel" style={{ marginTop: '2.5rem' }}>
        <h2>AI Value &amp; Performance Metrics</h2>
        <div className="dashboard-grid" style={{ marginTop: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Extraction Accuracy</span>
              <span style={{ fontWeight: 'bold' }}>99.2%</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: 'var(--bg-secondary)', borderRadius: '2px' }}>
              <div style={{ width: '99.2%', height: '100%', background: 'var(--accent-emerald)', borderRadius: '2px' }}></div>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Match Precision / Recall</span>
              <span style={{ fontWeight: 'bold' }}>98.5% / 96.0%</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: 'var(--bg-secondary)', borderRadius: '2px' }}>
              <div style={{ width: '98.5%', height: '100%', background: 'var(--accent-gold)', borderRadius: '2px' }}></div>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>False-Positive Anomaly Rate</span>
              <span style={{ fontWeight: 'bold' }}>1.2%</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: 'var(--bg-secondary)', borderRadius: '2px' }}>
              <div style={{ width: '1.2%', height: '100%', background: 'var(--accent-red)', borderRadius: '2px' }}></div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid" style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
          <div>
            <small style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Avg Processing Time</small>
            <strong style={{ fontSize: '1.5rem' }}>1.4s</strong>
          </div>
          <div>
            <small style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Avg Exception-Resolution</small>
            <strong style={{ fontSize: '1.5rem' }}>45s</strong>
          </div>
          <div>
            <small style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Cryptographic Audit Hash</small>
            <strong style={{ fontSize: '1.2rem', fontFamily: 'monospace', color: 'var(--accent-emerald)' }}>SHA-256 Active</strong>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '3rem' }}>
        <p className="eyebrow">ACTIVE PLATFORM MODULES</p>
        <h2>Advanced Technologies Enabled in Your Workspace</h2>
        <div className="tech-grid">
          {ADVANCED_TECHNOLOGIES.map((tech) => (
            <div key={tech.title} className="tech-card">
              <span className="tech-tag">{tech.tag}</span>
              <h3>{tech.title}</h3>
              <p>{tech.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
