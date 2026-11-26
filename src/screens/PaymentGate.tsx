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
  const [cardholderName, setCardholderName] = useState(user.full_name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const activePlan = PRICING_PLANS.find((p) => p.id === selectedPlan) || PRICING_PLANS[1];

  async function handleCheckout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 12) {
      setError('Please enter a valid payment card number (at least 12 digits).');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry.trim())) {
      setError('Please enter card expiry in MM/YY format.');
      return;
    }
    if (cvc.replace(/\D/g, '').length < 3) {
      setError('Please enter a valid 3- or 4-digit security code (CVC).');
      return;
    }
    setProcessing(true);
    try {
      const updated = await completeSubscriptionPayment(
        user.email,
        selectedPlan,
        cardholderName,
        digits.slice(-4)
      );
      onSubscribed(updated);
    } catch (err: any) {
      setError(err?.message || 'Payment verification failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="paywall-wrapper">
      <div className="paywall-banner">
        <div>
          <strong style={{ color: '#fca5a5', display: 'block', marginBottom: '0.2rem' }}>
            Dashboard Access Locked — Paid Subscription Required
          </strong>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Signed in as <strong>{user.email}</strong>. Without an active monthly USD subscription,
            users cannot access the LedgerTrace Dashboard, Exceptions Queue, Import Hub, or Audit Log.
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
          Choose Starter, Professional, or Enterprise and complete payment to activate immediate access.
        </p>
      </div>

      <div className="pricing-grid" style={{ marginTop: '1.5rem' }}>
        {PRICING_PLANS.map((plan) => {
          const isSelected = plan.id === selectedPlan;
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
              <button
                type="button"
                className={isSelected ? '' : 'secondary'}
                onClick={() => setSelectedPlan(plan.id)}
              >
                {isSelected ? `Selected: ${plan.name} ($${plan.priceUsd}/mo)` : `Select ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="panel checkout-panel">
        <p className="eyebrow">SECURE USD MONTHLY CHECKOUT</p>
        <h2 style={{ marginBottom: '0.25rem' }}>
          {activePlan.name} Plan — ${activePlan.priceUsd}.00 / month USD
        </h2>
        <p className="sub" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          Complete payment below to generate your verified license key and unlock the dashboard immediately.
        </p>

        {error && <div className="auth-alert error">{error}</div>}

        <form className="auth-form" onSubmit={handleCheckout}>
          <label>
            Cardholder Name
            <input
              type="text"
              required
              placeholder="Full name on card"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
            />
          </label>
          <label>
            Card Number
            <input
              type="text"
              required
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              maxLength={19}
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
            />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <label>
              Expiry (MM/YY)
              <input
                type="text"
                required
                placeholder="12/28"
                maxLength={5}
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
              />
            </label>
            <label>
              CVC
              <input
                type="password"
                required
                placeholder="123"
                maxLength={4}
                value={cvc}
                onChange={(e) => setCvc(e.target.value)}
              />
            </label>
          </div>
          <button type="submit" disabled={processing} style={{ marginTop: '0.5rem' }}>
            {processing
              ? 'Verifying Payment...'
              : `Pay $${activePlan.priceUsd}.00 USD / month & Unlock Dashboard`}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          Billing questions or Enterprise invoicing? Contact{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
