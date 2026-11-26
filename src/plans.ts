export type PlanId = 'starter' | 'professional' | 'enterprise';

export interface PricingPlan {
  id: PlanId;
  name: string;
  priceUsd: number;
  billingCycle: string;
  currency: string;
  tagline: string;
  badge?: string;
  highlighted?: boolean;
  txLimit: string;
  features: string[];
  ctaLabel: string;
  stripeUrl: string;
}

export const SUPPORT_EMAIL = 'contact@apolloaiglobalcompany.com';

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    priceUsd: 49,
    billingCycle: 'month',
    currency: 'USD',
    tagline: 'For independent accountants, bookkeepers & small finance teams',
    txLimit: 'Up to 10,000 transactions / month',
    features: [
      'Up to 10,000 bank & GL transactions / month',
      'Deterministic Bank-to-GL Matching Engine',
      'Core Forensic Integrity Detectors (D1–D5)',
      'Cryptographic SHA-256 PDF & JSON Evidence Packs',
      'Single-entity workspace with RBAC',
      `Standard Email Support (${SUPPORT_EMAIL})`,
    ],
    ctaLabel: 'Subscribe to Starter — $49/mo',
    stripeUrl: 'https://buy.stripe.com/cNifZ969ofWt1eDbwy2oE0Q',
  },
  {
    id: 'professional',
    name: 'Professional',
    priceUsd: 149,
    billingCycle: 'month',
    currency: 'USD',
    tagline: 'For CPA firms, controllers & growing finance departments',
    badge: 'MOST POPULAR',
    highlighted: true,
    txLimit: 'Up to 100,000 transactions / month',
    features: [
      'Up to 100,000 transactions / month across 5 entities',
      'Full AI AP Copilot & Natural-Language Ledger Search',
      'All 6 Forensic Detectors + Post-Close Mutation Guard',
      'Real-Time Duplicate Payment & Vendor Fraud Shield',
      'One-Click QuickBooks Online (QBO) & Xero Exports',
      'Multi-User RBAC & Hardware Passkey MFA',
      `Priority Support (${SUPPORT_EMAIL})`,
    ],
    ctaLabel: 'Subscribe to Professional — $149/mo',
    stripeUrl: 'https://buy.stripe.com/dRmfZ99lA11zg9xcAC2oE0R',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    priceUsd: 499,
    billingCycle: 'month',
    currency: 'USD',
    tagline: 'For multi-entity enterprises, audit practices & CFO offices',
    badge: 'FULL SUITE',
    txLimit: 'Unlimited transactions & legal entities',
    features: [
      'Unlimited transactions, workspaces & legal entities',
      'Continuous Autonomous Reconciliation & Real-Time Alerts',
      'Immutable Cryptographic Evidence Vault (SOX-Ready)',
      'Custom ERP Connectors (NetSuite, SAP, Oracle) & REST API',
      'Dual-Approval Separation of Duties & SIEM Audit Feeds',
      'Dedicated Account Manager & 24/7 SLA Support',
    ],
    ctaLabel: 'Subscribe to Enterprise — $499/mo',
    stripeUrl: 'https://buy.stripe.com/9B6eV50P4h0x2iHgQS2oE0O',
  },
];

export const ADVANCED_TECHNOLOGIES = [
  {
    tag: 'DETERMINISTIC ENGINE',
    title: '6-Detector Forensic Integrity Engine',
    description:
      'Integer-cent deterministic replay detects beginning balance drift, edited-after-clear mutations, duplicate events, unmatched bank lines, post-close mutations, and statement ending breaks with zero LLM hallucination.',
  },
  {
    tag: 'CRYPTOGRAPHIC PROOF',
    title: 'SHA-256 Tamper-Evident Evidence Vault',
    description:
      'Every reconciliation run hashes raw bank and GL files with SHA-256 and generates audit-ready PDF & JSON workpapers citing exact line IDs, entry timestamps, and variance deltas.',
  },
  {
    tag: 'AI AP COPILOT',
    title: 'Natural-Language Ledger & 3-Way Matching',
    description:
      'Interrogate invoices, purchase orders, and GL exceptions in plain English. Straight-through processing automates 91.5% of routine matches while routing anomalies to human-in-the-loop review.',
  },
  {
    tag: 'FRAUD SHIELD',
    title: 'Real-Time Duplicate & Vendor Anomaly Guard',
    description:
      'Automatically flags duplicate payments, split-invoice threshold evasion, backdated post-close entries, and unauthorized supplier bank account changes requiring dual approval.',
  },
  {
    tag: 'ERP ECOSYSTEM',
    title: 'Multi-ERP Normalization & One-Click Exports',
    description:
      'Ingest and normalize QuickBooks Online, Xero, NetSuite, SAP, and multi-bank CSV/OFX feeds into a unified ledger schema with balanced draft adjusting journal entries.',
  },
  {
    tag: 'ZERO-TRUST SECURITY',
    title: 'Hardware Passkey MFA & 6-Role RBAC',
    description:
      'Enforce strict separation of duties across Owner, Finance Admin, Accountant, Approver, Auditor, and Read-only roles with FIDO2 Passkeys, AES-256 encryption, and zero AI training on your data.',
  },
];
