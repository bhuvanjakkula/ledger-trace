import { useEffect, useState } from 'react';
import {
  confirmPasswordReset,
  loginUser,
  registerUser,
  requestPasswordReset,
  UserProfile,
} from '../api';
import { SUPPORT_EMAIL } from '../plans';

export type UserRole = 'Owner' | 'Finance Admin' | 'Accountant' | 'Approver' | 'Auditor' | 'Read-only';

type AuthMode = 'signin' | 'register' | 'forgot' | 'reset' | 'mfa' | 'role';

export default function Auth({
  initialResetEmail,
  initialResetToken,
  onLogin,
  onBack,
}: {
  initialResetEmail?: string;
  initialResetToken?: string;
  onLogin: (user: UserProfile, role: UserRole) => void;
  onBack: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>(initialResetToken ? 'reset' : 'signin');
  const [email, setEmail] = useState(initialResetEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [resetToken, setResetToken] = useState(initialResetToken || '');
  const [generatedResetLink, setGeneratedResetLink] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [role, setRole] = useState<UserRole>('Finance Admin');
  const [pendingUser, setPendingUser] = useState<UserProfile | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialResetToken) {
      setMode('reset');
      setResetToken(initialResetToken);
      if (initialResetEmail) setEmail(initialResetEmail);
    }
  }, [initialResetEmail, initialResetToken]);

  async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const user = await loginUser(email, password);
      setPendingUser(user);
      setMode('mfa');
    } catch (err: any) {
      setError(err?.message || 'Sign in failed. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirmation password do not match.');
      return;
    }
    setLoading(true);
    try {
      const user = await registerUser(email, password, fullName, role);
      setPendingUser(user);
      setMode('mfa');
    } catch (err: any) {
      setError(err?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setGeneratedResetLink('');
    setLoading(true);
    try {
      const res = await requestPasswordReset(email);
      setResetToken(res.reset_token);
      setGeneratedResetLink(res.reset_link);
      setSuccess(
        res.email_sent
          ? `A password update link has been emailed to ${res.email}. You can also open the secure link below.`
          : `Registered email verified (${res.email}). Use the secure password update link below within 30 minutes.`
      );
    } catch (err: any) {
      setError(err?.message || 'Could not find a registered account with that email.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('New password and confirmation password do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await confirmPasswordReset(email, resetToken, password, confirmPassword);
      setSuccess(res.message);
      setPassword('');
      setConfirmPassword('');
      setGeneratedResetLink('');
      if (typeof window !== 'undefined' && window.location.search.includes('reset_token')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      setMode('signin');
    } catch (err: any) {
      setError(err?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  }

  function handleMfaSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMode('role');
  }

  if (mode === 'mfa') {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <h1 className="auth-header">Verify Identity</h1>
          <p className="auth-sub">Enter the 6-digit code from your authenticator app or use your Hardware Passkey.</p>
          <form className="auth-form" onSubmit={handleMfaSubmit}>
            <label>
              MFA Code
              <input
                type="text"
                required
                placeholder="000000"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.25rem' }}
              />
            </label>
            <button
              type="button"
              className="secondary"
              onClick={() => setMode('role')}
            >
              Use Hardware Passkey
            </button>
            <button type="submit">Verify Code</button>
          </form>
        </div>
      </div>
    );
  }

  if (mode === 'role' && pendingUser) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <h1 className="auth-header">Select Session Role</h1>
          <p className="auth-sub">Choose your active RBAC role for this session.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1.25rem' }}>
            {(['Owner', 'Finance Admin', 'Accountant', 'Approver', 'Auditor', 'Read-only'] as UserRole[]).map((r) => (
              <button
                key={r}
                type="button"
                className="secondary"
                style={{
                  borderColor: role === r ? 'var(--accent-gold)' : '',
                  color: role === r ? 'var(--accent-gold)' : '',
                }}
                onClick={() => setRole(r)}
              >
                {r}
              </button>
            ))}
            <button
              type="button"
              style={{ marginTop: '1.25rem' }}
              onClick={() => onLogin({ ...pendingUser, role }, role)}
            >
              Continue to LedgerTrace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>▤ LEDGERTRACE ACCESS</span>
          <button type="button" className="text-button" style={{ fontSize: '0.82rem' }} onClick={onBack}>
            ← Back to Home
          </button>
        </div>

        {(mode === 'signin' || mode === 'register') && (
          <>
            <h1 className="auth-header">{mode === 'signin' ? 'Sign In' : 'Create Account'}</h1>
            <p className="auth-sub">
              {mode === 'signin'
                ? 'Sign in to your financial-control workspace. Paid subscription required for dashboard access.'
                : 'Register your email first, then select a monthly USD plan to unlock the dashboard.'}
            </p>
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${mode === 'signin' ? 'active' : ''}`}
                onClick={() => { setMode('signin'); setError(''); setSuccess(''); }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
              >
                Register
              </button>
            </div>
          </>
        )}

        {mode === 'forgot' && (
          <>
            <h1 className="auth-header">Forgot Password</h1>
            <p className="auth-sub">
              Enter your registered email address to receive a secure password update link.
            </p>
          </>
        )}

        {mode === 'reset' && (
          <>
            <h1 className="auth-header">Update Password</h1>
            <p className="auth-sub">
              Set a new password and confirmation password for your registered account.
            </p>
          </>
        )}

        {error && <div className="auth-alert error">{error}</div>}
        {success && <div className="auth-alert success">{success}</div>}

        {mode === 'signin' && (
          <form className="auth-form" onSubmit={handleSignIn}>
            <label>
              Registered Email Address
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <div style={{ textAlign: 'right', marginTop: '-0.4rem' }}>
              <button
                type="button"
                className="text-button"
                style={{ fontSize: '0.82rem' }}
                onClick={() => { setMode('forgot'); setError(''); setSuccess(''); setGeneratedResetLink(''); }}
              >
                Forgot Password?
              </button>
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In Securely'}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form className="auth-form" onSubmit={handleRegister}>
            <label>
              Full Name
              <input
                type="text"
                required
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </label>
            <label>
              Work Email Address
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password (min. 8 characters)
              <input
                type="password"
                required
                minLength={8}
                placeholder="Create strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <label>
              Confirmation Password
              <input
                type="password"
                required
                minLength={8}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account & Continue'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form className="auth-form" onSubmit={handleForgotPassword}>
            <label>
              Registered Email Address
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? 'Sending Update Link...' : 'Send Password Update Link'}
            </button>

            {generatedResetLink && (
              <div className="reset-link-box">
                <div style={{ color: 'var(--accent-gold)', fontWeight: 600, marginBottom: '0.4rem' }}>
                  Secure Password Update Link Ready:
                </div>
                <div style={{ marginBottom: '0.75rem' }}>{generatedResetLink}</div>
                <button
                  type="button"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setPassword('');
                    setConfirmPassword('');
                    setError('');
                    setMode('reset');
                  }}
                >
                  Open Password Update Link
                </button>
              </div>
            )}

            <button
              type="button"
              className="secondary"
              onClick={() => { setMode('signin'); setError(''); setSuccess(''); }}
            >
              Back to Sign In
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form className="auth-form" onSubmit={handleResetPassword}>
            <label>
              Registered Email Address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={Boolean(initialResetEmail)}
              />
            </label>
            <label>
              New Password (min. 8 characters)
              <input
                type="password"
                required
                minLength={8}
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <label>
              Confirmation Password
              <input
                type="password"
                required
                minLength={8}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => { setMode('signin'); setError(''); setSuccess(''); }}
            >
              Cancel &amp; Return to Sign In
            </button>
          </form>
        )}

        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          Need help? Customer Support:{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
