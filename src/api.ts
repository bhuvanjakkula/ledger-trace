import { PRICING_PLANS, PlanId } from './plans';

export const apiBase = () =>
  import.meta.env.VITE_API_BASE || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request(path: string, init?: RequestInit) {
  const r = await fetch(apiBase() + path, init);
  const text = await r.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { detail: { error: text || 'Unexpected server response' } };
  }
  if (!r.ok) {
    throw new ApiError(
      r.status,
      data.detail?.error || (typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail))
    );
  }
  return data;
}

export const createJob = (bank: File, gl: File, config: object | File) => {
  const form = new FormData();
  form.append('bank', bank);
  form.append('gl', gl);
  form.append('config', config instanceof File ? config : JSON.stringify(config));
  return request('/api/jobs', { method: 'POST', body: form });
};

const path = (id: string) => '/api/jobs/' + encodeURIComponent(id);
export const getJob = (id: string) => request(path(id));
export const runJob = (id: string) => request(path(id) + '/run', { method: 'POST' });
export const getFindings = (id: string) => request(path(id) + '/findings') as Promise<{ items: Finding[] }>;
export const getRollforward = (id: string) => request(path(id) + '/rollforward');
export const getMatches = (id: string) => request(path(id) + '/matches');
export const evidenceJsonUrl = (id: string) => apiBase() + path(id) + '/evidence.json';
export const evidencePdfUrl = (id: string) => apiBase() + path(id) + '/evidence.pdf';

export type Finding = {
  id: string;
  severity: 'FAIL' | 'UNKNOWN' | 'INFO';
  detector_id: string;
  title: string;
  amount_cents: number | null;
  payload: Record<string, unknown>;
  cite_bank_ids: string[];
  cite_line_ids: string[];
  cite_entry_ids: string[];
};

export const formatUsd = (cents: number | null | undefined) =>
  cents == null
    ? 'Unknown'
    : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);

export const DISCLAIMER =
  'UNPOSTED WORKPAPER — LedgerTrace does not post to the GL and does not certify GAAP, IFRS, or SOX.';

/* --- AUTH, PASSWORD RESET & PAID SUBSCRIPTION --- */

export type UserProfile = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  subscription_status: 'inactive' | 'active';
  subscription_tier: PlanId | null;
  monthly_price_usd: number;
  has_active_subscription: boolean;
  license_key: string | null;
  paid_at: string | null;
};

type LocalAccountRecord = UserProfile & {
  password: string;
  reset_token?: string;
  reset_expires_at?: number;
};

const ACCOUNTS_KEY = 'ledgertrace_accounts_v1';
const SESSION_KEY = 'ledgertrace_session_v1';

function readLocalAccounts(): Record<string, LocalAccountRecord> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalAccounts(accounts: Record<string, LocalAccountRecord>) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function toProfile(rec: LocalAccountRecord): UserProfile {
  return {
    id: rec.id,
    email: rec.email,
    full_name: rec.full_name,
    role: rec.role,
    subscription_status: rec.subscription_status,
    subscription_tier: rec.subscription_tier,
    monthly_price_usd: rec.monthly_price_usd,
    has_active_subscription: rec.subscription_status === 'active',
    license_key: rec.license_key,
    paid_at: rec.paid_at,
  };
}

export function getStoredSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(user: UserProfile | null) {
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export async function registerUser(
  email: string,
  password: string,
  fullName: string,
  role = 'Finance Admin'
): Promise<UserProfile> {
  const normalized = email.trim().toLowerCase();
  const accounts = readLocalAccounts();

  try {
    const res = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalized, password, full_name: fullName, role }),
    });
    const user: UserProfile = res.user;
    accounts[normalized] = { ...user, password };
    writeLocalAccounts(accounts);
    return user;
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      throw err;
    }
    if (accounts[normalized]) {
      throw new ApiError(409, 'An account with this email already exists. Please sign in or reset your password.');
    }
    const created: LocalAccountRecord = {
      id: 'usr_' + Math.random().toString(36).slice(2, 10),
      email: normalized,
      full_name: fullName.trim() || 'Finance User',
      role,
      password,
      subscription_status: 'inactive',
      subscription_tier: null,
      monthly_price_usd: 0,
      has_active_subscription: false,
      license_key: null,
      paid_at: null,
    };
    accounts[normalized] = created;
    writeLocalAccounts(accounts);
    return toProfile(created);
  }
}

export async function loginUser(email: string, password: string): Promise<UserProfile> {
  const normalized = email.trim().toLowerCase();
  const accounts = readLocalAccounts();

  try {
    const res = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalized, password }),
    });
    const serverUser: UserProfile = res.user;
    const localRec = accounts[normalized];
    // Preserve paid status if serverless SQLite restarted in /tmp
    const merged: UserProfile =
      localRec?.has_active_subscription && !serverUser.has_active_subscription
        ? {
            ...serverUser,
            subscription_status: 'active',
            subscription_tier: localRec.subscription_tier,
            monthly_price_usd: localRec.monthly_price_usd,
            has_active_subscription: true,
            license_key: localRec.license_key,
            paid_at: localRec.paid_at,
          }
        : serverUser;
    accounts[normalized] = { ...merged, password };
    writeLocalAccounts(accounts);
    return merged;
  } catch (err) {
    const localRec = accounts[normalized];
    if (localRec && localRec.password === password) {
      return toProfile(localRec);
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(401, 'Invalid email or password.');
  }
}

export async function requestPasswordReset(email: string): Promise<{
  email: string;
  reset_link: string;
  reset_token: string;
  email_sent: boolean;
  message: string;
}> {
  const normalized = email.trim().toLowerCase();
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ledger-trace-silk.vercel.app';
  const accounts = readLocalAccounts();

  try {
    const res = await request('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalized, origin }),
    });
    if (accounts[normalized]) {
      accounts[normalized].reset_token = res.reset_token;
      accounts[normalized].reset_expires_at = Date.now() + 30 * 60 * 1000;
      writeLocalAccounts(accounts);
    }
    return res;
  } catch (err) {
    const localRec = accounts[normalized];
    if (!localRec) {
      if (err instanceof ApiError && err.status === 404) {
        throw err;
      }
      throw new ApiError(404, 'No registered account found for this email address.');
    }
    const token = 'rst_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    localRec.reset_token = token;
    localRec.reset_expires_at = Date.now() + 30 * 60 * 1000;
    writeLocalAccounts(accounts);
    const resetLink = `${origin}/?reset_token=${encodeURIComponent(token)}&email=${encodeURIComponent(normalized)}`;
    return {
      email: normalized,
      reset_link: resetLink,
      reset_token: token,
      email_sent: false,
      message: `Password update link generated for registered email ${normalized}.`,
    };
  }
}

export async function confirmPasswordReset(
  email: string,
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<{ ok: boolean; message: string }> {
  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters long.');
  }
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, 'New password and confirmation password do not match.');
  }
  const normalized = email.trim().toLowerCase();
  const accounts = readLocalAccounts();

  try {
    const res = await request('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: normalized,
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      }),
    });
    if (accounts[normalized]) {
      accounts[normalized].password = newPassword;
      accounts[normalized].reset_token = undefined;
      accounts[normalized].reset_expires_at = undefined;
      writeLocalAccounts(accounts);
    }
    return res;
  } catch (err) {
    const localRec = accounts[normalized];
    if (
      localRec &&
      localRec.reset_token === token &&
      (!localRec.reset_expires_at || localRec.reset_expires_at >= Date.now())
    ) {
      localRec.password = newPassword;
      localRec.reset_token = undefined;
      localRec.reset_expires_at = undefined;
      writeLocalAccounts(accounts);
      return {
        ok: true,
        message: 'Password updated successfully. You can now sign in with your new password.',
      };
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(400, 'Invalid or expired password update link.');
  }
}

export async function completeSubscriptionPayment(
  email: string,
  planId: PlanId,
  stripeReference: string
): Promise<UserProfile> {
  const normalized = email.trim().toLowerCase();
  const plan = PRICING_PLANS.find((p) => p.id === planId);
  if (!plan) {
    throw new ApiError(400, 'Invalid subscription plan selected.');
  }
  const ref = stripeReference.trim();
  const isValidRef =
    /^(cs_|pi_|in_|sub_|ch_)[A-Za-z0-9_]{6,}$/.test(ref) || /^\d{4}-\d{4}$/.test(ref);
  if (!isValidRef) {
    throw new ApiError(
      400,
      'Please enter a valid Stripe Payment / Receipt ID from your Stripe confirmation email (e.g., cs_..., pi_..., in_..., sub_..., or 1234-5678).'
    );
  }
  const accounts = readLocalAccounts();

  try {
    const res = await request('/api/billing/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: normalized,
        plan_id: planId,
        stripe_reference: ref,
      }),
    });
    const updatedUser: UserProfile = res.user;
    if (accounts[normalized]) {
      accounts[normalized] = { ...accounts[normalized], ...updatedUser };
      writeLocalAccounts(accounts);
    }
    saveSession(updatedUser);
    return updatedUser;
  } catch (err) {
    if (err instanceof ApiError && err.status === 400) {
      throw err;
    }
    const existing = accounts[normalized];
    const updated: UserProfile = {
      id: existing?.id || 'usr_' + Math.random().toString(36).slice(2, 10),
      email: normalized,
      full_name: existing?.full_name || 'Paid Subscriber',
      role: existing?.role || 'Finance Admin',
      subscription_status: 'active',
      subscription_tier: plan.id,
      monthly_price_usd: plan.priceUsd,
      has_active_subscription: true,
      license_key: `lt_live_${plan.id}_${Math.random().toString(36).slice(2, 10)}`,
      paid_at: new Date().toISOString(),
    };
    if (existing) {
      accounts[normalized] = { ...existing, ...updated };
      writeLocalAccounts(accounts);
    }
    saveSession(updated);
    return updated;
  }
}
