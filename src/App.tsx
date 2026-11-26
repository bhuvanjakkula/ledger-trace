import { useEffect, useState } from 'react';
import Landing from './screens/Landing';
import Auth, { UserRole } from './screens/Auth';
import PaymentGate from './screens/PaymentGate';
import CopilotDashboard from './screens/CopilotDashboard';
import InvoiceExceptions from './screens/InvoiceExceptions';
import SecurityAuditLog from './screens/SecurityAuditLog';
import Upload from './screens/Upload';
import Export from './screens/Export';
import { DISCLAIMER, getStoredSession, saveSession, UserProfile } from './api';
import { PlanId, SUPPORT_EMAIL } from './plans';

type View = 'landing' | 'dashboard' | 'exceptions' | 'security' | 'upload' | 'export';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => getStoredSession());
  const [showAuth, setShowAuth] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('professional');
  const [role, setRole] = useState<UserRole>('Finance Admin');
  const [view, setView] = useState<View>('landing');
  const [jobId, setJobId] = useState('');
  const [resetParams, setResetParams] = useState<{ token?: string; email?: string }>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('reset_token');
    const email = params.get('email');
    if (token) {
      setResetParams({ token, email: email || '' });
      setShowAuth(true);
    }
  }, []);

  function handleLogout() {
    saveSession(null);
    setUser(null);
    setShowAuth(false);
    setView('landing');
  }

  function handleSelectPlan(planId: PlanId) {
    setSelectedPlan(planId);
    if (!user) {
      setShowAuth(true);
    } else if (!user.has_active_subscription) {
      setView('dashboard');
    }
  }

  if (showAuth && !user) {
    return (
      <Auth
        initialResetEmail={resetParams.email}
        initialResetToken={resetParams.token}
        onBack={() => {
          setShowAuth(false);
          setResetParams({});
        }}
        onLogin={(loggedInUser, selectedRole) => {
          setUser(loggedInUser);
          saveSession(loggedInUser);
          setRole(selectedRole);
          setShowAuth(false);
          setResetParams({});
          setView('dashboard');
        }}
      />
    );
  }

  // Strictly block Dashboard & workspace views if user is authenticated but has NOT paid
  if (user && !user.has_active_subscription) {
    return (
      <>
        <header>
          <div className="brand">
            ▤ LedgerTrace <small>SUBSCRIPTION REQUIRED</small>
          </div>
          <nav>
            <button onClick={handleLogout}>Sign Out</button>
          </nav>
        </header>
        <main>
          <PaymentGate
            user={user}
            initialPlanId={selectedPlan}
            onSubscribed={(paidUser) => {
              setUser(paidUser);
              saveSession(paidUser);
              setView('dashboard');
            }}
            onLogout={handleLogout}
          />
        </main>
        <footer>
          LedgerTrace • Intelligent Financial-Control Layer • Customer Support:{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
            {SUPPORT_EMAIL}
          </a>
        </footer>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <header>
          <div className="brand">
            ▤ LedgerTrace <small>AP COPILOT</small>
          </div>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <a href="#technologies" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.88rem' }}>
              Technologies
            </a>
            <a href="#pricing" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.88rem' }}>
              Pricing
            </a>
            <a href="#support" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.88rem' }}>
              Support
            </a>
            <button onClick={() => setShowAuth(true)}>Sign In / Register</button>
          </nav>
        </header>
        <main>
          <Landing onStart={() => setShowAuth(true)} onSelectPlan={handleSelectPlan} />
        </main>
        <footer>
          LedgerTrace • Intelligent Financial-Control Layer • Privacy First • Customer Support:{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
            {SUPPORT_EMAIL}
          </a>
        </footer>
      </>
    );
  }

  return (
    <>
      <header>
        <div className="brand" style={{ cursor: 'pointer' }} onClick={() => setView('dashboard')}>
          ▤ LedgerTrace <small>{(user.subscription_tier || 'PRO').toUpperCase()} PLAN</small>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            className="text-button"
            onClick={() => setView('dashboard')}
            style={{ fontWeight: view === 'dashboard' ? 'bold' : 'normal' }}
          >
            Dashboard
          </button>
          <button
            className="text-button"
            onClick={() => setView('exceptions')}
            style={{ fontWeight: view === 'exceptions' ? 'bold' : 'normal' }}
          >
            Exceptions Queue
          </button>
          <button
            className="text-button"
            onClick={() => setView('upload')}
            style={{ fontWeight: view === 'upload' ? 'bold' : 'normal' }}
          >
            Import Hub
          </button>
          <button
            className="text-button"
            onClick={() => setView('export')}
            style={{ fontWeight: view === 'export' ? 'bold' : 'normal' }}
          >
            Export &amp; Finalize
          </button>
          <button
            className="text-button"
            onClick={() => setView('security')}
            style={{ fontWeight: view === 'security' ? 'bold' : 'normal', color: 'var(--accent-emerald)' }}
          >
            Audit Log
          </button>

          <div
            style={{
              marginLeft: '1rem',
              paddingLeft: '1rem',
              borderLeft: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-emerald)' }}></div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {role} • ${user.monthly_price_usd}/mo
            </span>
            <button className="text-button" style={{ marginLeft: '0.5rem', fontSize: '0.75rem' }} onClick={handleLogout}>
              Logout
            </button>
          </div>
        </nav>
      </header>
      <div className="banner">{DISCLAIMER}</div>
      <main>
        {(view === 'dashboard' || view === 'landing') && (
          <CopilotDashboard user={user} onReviewExceptions={() => setView('exceptions')} />
        )}
        {view === 'exceptions' && <InvoiceExceptions onBack={() => setView('dashboard')} />}
        {view === 'security' && <SecurityAuditLog />}
        {view === 'upload' && <Upload jobId={jobId} onCreated={setJobId} onRun={() => setView('dashboard')} />}
        {view === 'export' && <Export jobId={jobId} />}
      </main>
      <footer>
        LedgerTrace Copilot • Zero Cloud Data Retention • Human-In-The-Loop AI • Customer Support:{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
          {SUPPORT_EMAIL}
        </a>
      </footer>
    </>
  );
}
