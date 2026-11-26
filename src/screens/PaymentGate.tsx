import { useState } from 'react';
import { completeSubscriptionPayment, UserProfile } from '../api';
import { PRICING_PLANS, PlanId, SUPPORT_EMAIL } from '../plans';

export default function PaymentGate({
  user,
  initialPlanId,
  onSubscribed,
  onLogout,
}: {
  user: UserProfile;
  initialPlanId: PlanId;
  onSubscribed: (updatedUser: UserProfile) => void;
  onLogout: () => void;
}) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(initialPlanId);
  const [stripeReference, setStripeReference] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const activePlan = PRICING_PLANS.find((p) => p.id === selectedPlan) || PRICING_PLANS[1];
  const stripeCheckoutHref = `${activePlan.stripeUrl}?prefilled_email=${encodeURIComponent(user.email)}`;

  async function handleVerifyPayment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setProcessing(true);
    try {
      const updated = await completeSubscriptionPayment(user.email, selectedPlan, stripeReference);
      onSubscribed(updated);
    } catch (err: any) {
      setError(err?.message || 'Payment verification failed. Please check your Stripe receipt ID.');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="paywall-wrapper">
      <div className="paywall-banner">
        <div>
          <strong style={{ color: '#fca5a5', display: 'block', marginBottom: '0.2rem' }}>
            Dashboard Access Locked — Paid Stripe Subscription Required
          </strong>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Signed in as <strong>{user.email}</strong>. Without completing a monthly USD Stripe
            subscription, users cannot access the LedgerTrace Dashboard, Exceptions Queue, Import
            Hub, or Audit Log.
          </span>
        </div>
        <button type="button" className="secondary" onClick={onLogout}>
          Sign Out
        </button>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <p className="eyebrow">SELECT YOUR MONTHLY PLAN (USD)</p>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>Unlock Your LedgerTrace Dashboard</h1>
        <p className="sub" style={{ marginBottom: 0 }}>
          Choose Starter ($49/mo), Professional ($149/mo), or Enterprise ($499/mo) and complete
          secure Stripe checkout.
        </p>
      </div>

      <div className="pricing-grid" style={{ marginTop: '1.5rem' }}>
        {PRICING_PLANS.map((plan) => {
          const isSelected = plan.id === selectedPlan;
          const planHref = `${plan.stripeUrl}?prefilled_email=${encodeURIComponent(user.email)}`;
          return (
            <div
              key={plan.id}
              className={`pricing-card ${plan.highlighted ? 'premium' : ''}`}
              style={{
                borderColor: isSelected ? 'var(--accent-gold)' : undefined,
                boxShadow: isSelected ? '0 0 25px rgba(212, 175, 55, 0.2)' : undefined,
                cursor: 'pointer',
              }}
              onClick={() => setSelectedPlan(plan.id)}
            >
              <div className="pricing-card-head">
                <h3>{plan.name}</h3>
                {isSelected && <span className="badge high-confidence">Selected</span>}
              </div>
              <p className="sub" style={{ marginBottom: '0.5rem', fontSize: '0.88rem' }}>
                {plan.tagline}
              </p>
              <div className="pricing-price">
                ${plan.priceUsd}
                <span> / month USD</span>
              </div>
              <div className="pricing-tx-limit">{plan.txLimit}</div>
              <ul>
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a
                href={planHref}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'none', width: '100%', marginTop: 'auto' }}
                onClick={() => setSelectedPlan(plan.id)}
              >
                <button type="button" className={isSelected ? '' : 'secondary'} style={{ width: '100%' }}>
                  Pay ${plan.priceUsd}/mo via Stripe
                </button>
              </a>
            </div>
          );
        })}
      </div>

      <div className="panel checkout-panel">
        <p className="eyebrow">STRIPE PAYMENT &amp; ACTIVATION</p>
        <h2 style={{ marginBottom: '0.25rem' }}>
          {activePlan.name} Plan — ${activePlan.priceUsd}.00 / month USD
        </h2>
        <p className="sub" style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
          Step 1: Complete your monthly USD payment on Stripe. Step 2: Enter your Stripe payment or
          receipt ID to unlock your dashboard.
        </p>

        <a
          href={stripeCheckoutHref}
          target="_blank"
          rel="noreferrer"
          style={{ textDecoration: 'none', display: 'block', marginBottom: '1.5rem' }}
        >
          <button type="button" style={{ width: '100%' }}>
            Step 1: Pay ${activePlan.priceUsd}.00 USD / month on Stripe →
          </button>
        </a>

        {error && <div className="auth-alert error">{error}</div>}

        <form className="auth-form" onSubmit={handleVerifyPayment}>
          <label>
            Step 2: Stripe Receipt / Payment Confirmation ID
            <input
              type="text"
              required
              placeholder="e.g. 1234-5678 or pi_3Qx... / cs_live_..."
              value={stripeReference}
              onChange={(e) => setStripeReference(e.target.value)}
            />
          </label>
          <button type="submit" className="secondary" disabled={processing}>
            {processing ? 'Verifying Stripe Payment...' : 'Verify Stripe Payment & Unlock Dashboard'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          Need billing assistance or manual activation? Email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
