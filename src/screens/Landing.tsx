import { ADVANCED_TECHNOLOGIES, PRICING_PLANS, PlanId, SUPPORT_EMAIL } from '../plans';

export default function Landing({
  onStart,
  onSelectPlan,
}: {
  onStart: () => void;
  onSelectPlan: (planId: PlanId) => void;
}) {
  return (
    <div>
      {/* FIRST WEB PAGE LAYER — Innovations & Usefulness */}
      <section className="hero">
        <div className="hero-eyebrow-pill">
          INNOVATIVE DETERMINISTIC AI • FINANCIAL-CONTROL LAYER
        </div>
        <h1 className="brand" style={{ justifyContent: 'center' }}>
          ▤ LedgerTrace
        </h1>
        <p className="hero-lead">
          <strong>Innovation meets audit-grade usefulness:</strong> LedgerTrace fuses a
          zero-hallucination deterministic General Ledger replay engine, cryptographic SHA-256
          evidence packs, and an AI Accounts Payable Copilot into one unified platform. It
          automatically reconciles bank statements to your GL, catches silent post-close edits and
          duplicate payments in seconds, and cuts month-end close time by 85%.
        </p>

        <div className="hero-actions">
          <a href="#pricing" style={{ textDecoration: 'none' }}>
            <button>View USD Plans &amp; Subscribe</button>
          </a>
          <button className="secondary" onClick={onStart}>
            Sign In to Paid Workspace
          </button>
        </div>

        <div className="hero-innovations">
          <div className="innovation-pill-card">
            <span className="innovation-tag">INNOVATION 01</span>
            <h3>Zero-Hallucination Forensic Math</h3>
            <p>
              Exact integer-cent ledger replay flags balance drift, post-close mutations, and
              edited-after-clear entries deterministically.
            </p>
          </div>
          <div className="innovation-pill-card">
            <span className="innovation-tag">INNOVATION 02</span>
            <h3>Cryptographic SHA-256 Audit Packs</h3>
            <p>
              Every run produces tamper-evident PDF &amp; JSON workpapers citing exact bank lines
              and journal entries for instant audit readiness.
            </p>
          </div>
          <div className="innovation-pill-card">
            <span className="innovation-tag">USEFULNESS</span>
            <h3>85% Faster Month-End Close</h3>
            <p>
              AI AP Copilot automates 3-way invoice matching, blocks duplicate payouts, and turns
              days of spreadsheet reconciliation into seconds.
            </p>
          </div>
        </div>

        <div className="hero-stats">
          <div className="hero-stat-item">
            <strong>99.8%</strong>
            <span>Automatic-Match Accuracy</span>
          </div>
          <div className="hero-stat-item">
            <strong>&lt;0.1%</strong>
            <span>False-Match Rate</span>
          </div>
          <div className="hero-stat-item">
            <strong>85%</strong>
            <span>Less Reconciliation Time</span>
          </div>
          <div className="hero-stat-item">
            <strong>6 Engines</strong>
            <span>Forensic Integrity Detectors</span>
          </div>
        </div>
      </section>

      {/* ADVANCED TECHNOLOGIES & FEATURES */}
      <section id="technologies" className="tech-section">
        <p className="eyebrow">ADVANCED TECHNOLOGIES &amp; FEATURES</p>
        <h2>Engineered for Modern Finance, Audit &amp; CFO Teams</h2>
        <p className="sub">
          Combining deterministic accounting verification, cryptographic proof, and intelligent AP
          automation.
        </p>

        <div className="tech-grid">
          {ADVANCED_TECHNOLOGIES.map((tech) => (
            <div key={tech.title} className="tech-card">
              <span className="tech-tag">{tech.tag}</span>
              <h3>{tech.title}</h3>
              <p>{tech.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRIVACY & SECURITY */}
      <section className="privacy-grid">
        <div className="privacy-card">
          <h2>Privacy First. Zero Data Leakage.</h2>
          <p className="sub">
            Because financial records are highly sensitive, LedgerTrace enforces strict isolation
            and zero-training guarantees.
          </p>
          <ul>
            <li>
              <strong>Zero Model Training:</strong> Your ledgers and bank statements are NEVER used
              to train external AI models.
            </li>
            <li>
              <strong>Cryptographic File Hashing:</strong> Every uploaded CSV is fingerprinted with
              SHA-256 before processing.
            </li>
            <li>
              <strong>Ephemeral &amp; Encrypted Sessions:</strong> TLS 1.3 in transit and AES-256
              encryption at rest.
            </li>
            <li>
              <strong>Role-Based Governance:</strong> Strict separation of duties with hardware
              passkey MFA support.
            </li>
          </ul>
        </div>
        <div className="privacy-card">
          <h2>Bank-Grade Audit Architecture</h2>
          <p className="sub">Designed for CPAs, controllers, internal auditors, and CFO offices.</p>
          <ul>
            <li>Deterministic forensic detectors (zero LLM math hallucinations)</li>
            <li>Immutable audit trail generated automatically on every run</li>
            <li>Balanced draft adjusting journal entries ready for QBO &amp; Xero</li>
            <li>Verified paid subscription gating for every dashboard workspace</li>
          </ul>
        </div>
      </section>

      {/* PRICING SECTION — Starter, Professional, Enterprise in USD / month */}
      <section id="pricing" className="pricing-section">
        <p className="eyebrow">TRANSPARENT USD MONTHLY PRICING</p>
        <h2>Choose Your LedgerTrace Plan</h2>
        <p className="sub">
          Priced per month in US Dollars (USD) according to transaction scale, forensic automation,
          and enterprise ERP controls. An active paid subscription is required to unlock the
          Dashboard.
        </p>

        <div className="pricing-grid">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`pricing-card ${plan.highlighted ? 'premium' : ''}`}
              data-badge={plan.badge || ''}
            >
              <div className="pricing-card-head">
                <h3 style={{ color: plan.highlighted ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                  {plan.name}
                </h3>
                {plan.badge && !plan.highlighted && (
                  <span className="badge info">{plan.badge}</span>
                )}
              </div>
              <p className="sub" style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                {plan.tagline}
              </p>
              <div className="pricing-price">
                ${plan.priceUsd}
                <span> / month USD</span>
              </div>
              <div className="pricing-tx-limit">{plan.txLimit}</div>
              <ul>
                {plan.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
              <a
                href={plan.stripeUrl}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'none', width: '100%', marginTop: 'auto' }}
              >
                <button className={plan.highlighted ? '' : 'secondary'} style={{ width: '100%' }}>
                  {plan.ctaLabel}
                </button>
              </a>
              <button
                type="button"
                className="text-button"
                style={{ marginTop: '0.75rem', fontSize: '0.8rem', alignSelf: 'center' }}
                onClick={() => onSelectPlan(plan.id)}
              >
                Already subscribed? Sign in &amp; activate
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CUSTOMER SUPPORT SECTION */}
      <section id="support" className="support-section">
        <div className="support-card">
          <div>
            <p className="eyebrow">CUSTOMER SUPPORT &amp; ENTERPRISE ASSISTANCE</p>
            <h2>Need Help With Onboarding, Billing, or Security?</h2>
            <p className="sub" style={{ marginBottom: '1rem' }}>
              Our dedicated Apollo AI Global support team assists with plan upgrades, ERP
              integrations, account recovery, and compliance reviews.
            </p>
            <div className="support-meta">
              <span>Direct Support Email:</span>{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="support-email-link">
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
          <div className="support-actions">
            <a href={`mailto:${SUPPORT_EMAIL}?subject=LedgerTrace%20Customer%20Support`} style={{ textDecoration: 'none' }}>
              <button>Contact Customer Support</button>
            </a>
            <span className="support-sla">Response SLA: &lt; 4 business hours (24/7 for Enterprise)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
