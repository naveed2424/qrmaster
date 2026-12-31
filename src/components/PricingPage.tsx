import { useEffect, useState, useCallback } from 'react';
import {
  Check,
  ShieldCheck,
  Sparkles,
  Building2,
  CreditCard,
  ExternalLink,
  LogIn,
  LogOut,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Minus,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { TOTAL_TOOLS_COUNT } from '../data/siteMetadata';

interface PricingPageProps {
  onNavigate: (view: string) => void;
}

type BillingInterval = 'month' | 'year';
type PlanKey = 'free' | 'pro' | 'business' | 'enterprise';

interface BillingConfig {
  configured: boolean;
  currency: string;
  automaticTax: boolean;
  plans: {
    pro: {
      monthlyEur: number;
      annualEur: number;
      monthConfigured: boolean;
      yearConfigured: boolean;
    };
    business: {
      monthlyEur: number;
      annualEur: number;
      monthConfigured: boolean;
      yearConfigured: boolean;
    };
  };
}

interface BillingStatus {
  configured: boolean;
  plan: 'free' | 'pro' | 'business';
  status: string;
  interval: BillingInterval | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasCustomerPortal: boolean;
}

const DEFAULT_CONFIG: BillingConfig = {
  configured: false,
  currency: 'EUR',
  automaticTax: false,
  plans: {
    pro: { monthlyEur: 9, annualEur: 90, monthConfigured: false, yearConfigured: false },
    business: { monthlyEur: 39, annualEur: 390, monthConfigured: false, yearConfigured: false },
  },
};

const COMPARISON_ROWS: Array<{
  feature: string;
  free: string | boolean;
  pro: string | boolean;
  business: string | boolean;
  enterprise: string | boolean;
}> = [
  { feature: `All ${TOTAL_TOOLS_COUNT} static QR generators`, free: 'Unlimited', pro: 'Unlimited', business: 'Unlimited', enterprise: 'Unlimited' },
  { feature: 'No signup & no expiration on static QR', free: true, pro: true, business: true, enterprise: true },
  { feature: 'PNG, SVG & JPG high-res downloads', free: true, pro: true, business: true, enterprise: true },
  { feature: 'QR Scanner, Print Calculator & Customizer', free: true, pro: true, business: true, enterprise: true },
  { feature: 'Dynamic editable QR codes', free: '3 to try (on launch)', pro: 'Up to 100', business: 'Up to 1,000', enterprise: 'Unlimited' },
  { feature: 'Real-time scan analytics & CSV export', free: 'Basic', pro: true, business: true, enterprise: true },
  { feature: 'Printable PDF / Avery label sheets', free: false, pro: true, business: true, enterprise: true },
  { feature: 'High-volume Bulk CSV exports', free: 'Preview batch', pro: 'Up to 5,000 rows', business: 'Up to 50,000 rows', enterprise: 'Custom' },
  { feature: 'Saved brand kits & UTM campaign builder', free: false, pro: true, business: true, enterprise: true },
  { feature: 'Custom branded short domains', free: false, pro: false, business: 'Up to 3 domains', enterprise: 'Unlimited' },
  { feature: 'Team workspaces, roles & approvals', free: false, pro: false, business: 'Up to 10 seats', enterprise: 'Unlimited' },
  { feature: 'Bulk employee vCard directory manager', free: false, pro: false, business: true, enterprise: true },
  { feature: 'Link-health alerts & GS1 QA reports', free: false, pro: false, business: true, enterprise: true },
  { feature: 'REST API, webhooks, SSO/SAML & audit logs', free: false, pro: false, business: false, enterprise: true },
  { feature: 'Annual SEPA / bank transfer invoicing', free: false, pro: false, business: 'Annual only', enterprise: true },
];

const PRICING_FAQS = [
  {
    q: 'Are static QR codes really staying free forever?',
    a: `Yes. Every one of the ${TOTAL_TOOLS_COUNT} static QR code generators, PNG/SVG/JPG downloads, the browser-local QR Scanner, and the Print Size Calculator remain free forever with no signup and no scan caps. You only pay for server-managed features like dynamic editable links, scan analytics, bulk PDF label sheets, custom domains, and team controls.`,
  },
  {
    q: 'How are payments processed in France and across Europe?',
    a: 'Paid subscriptions are billed securely in EUR through Stripe Checkout (supporting Carte Bancaire, Visa/Mastercard, Apple Pay, Google Pay, and SEPA options enabled in Stripe). Subscribers can manage cards, download invoices, or cancel anytime through the Stripe Customer Portal.',
  },
  {
    q: 'Can business customers enter a VAT / TVA number?',
    a: 'Yes. Stripe Checkout displays an optional VAT / Tax ID field so French and EU companies can attach their business tax number directly to invoices.',
  },
  {
    q: 'What happens to my static QR codes if I cancel a paid plan?',
    a: 'Nothing happens to your static QR codes—they stay encoded directly in the printed squares and never expire. Only server-managed dynamic features revert to Free limits at the end of your paid billing period.',
  },
  {
    q: 'Are dynamic QR codes and enterprise workflows already active right now?',
    a: 'Checkout connects live once Stripe keys and Price IDs are configured on the server. When keys are not yet configured, this page clearly indicates setup status and never charges or fakes paid unlocks.',
  },
];

function isTrustedStripeUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'checkout.stripe.com' ||
        parsed.hostname === 'billing.stripe.com' ||
        parsed.hostname.endsWith('.stripe.com'))
    );
  } catch {
    return false;
  }
}

function renderCellValue(val: string | boolean) {
  if (val === true) {
    return <Check className="w-4 h-4 text-emerald-700 mx-auto" aria-label="Included" />;
  }
  if (val === false) {
    return <Minus className="w-4 h-4 text-stone-400 mx-auto" aria-label="Not included" />;
  }
  return <span className="text-xs font-semibold text-stone-800">{val}</span>;
}

export default function PricingPage({ onNavigate }: PricingPageProps) {
  const [interval, setInterval] = useState<BillingInterval>('month');
  const [config, setConfig] = useState<BillingConfig>(DEFAULT_CONFIG);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkoutBanner, setCheckoutBanner] = useState<'success' | 'canceled' | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ck = params.get('checkout');
    if (ck === 'success' || ck === 'canceled') {
      setCheckoutBanner(ck);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/billing/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.plans) setConfig(data);
      })
      .catch(() => {
        // Keep safe unconfigured defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshBillingStatus = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setStatus(null);
      return;
    }
    setStatusLoading(true);
    try {
      const token = await currentUser.getIdToken();
      const resp = await fetch('/api/billing/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || 'Could not load subscription status.');
      }
      const data: BillingStatus = await resp.json();
      setStatus(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to check billing status.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void refreshBillingStatus(nextUser);
    });
    return () => unsub();
  }, [refreshBillingStatus]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    setBusyAction('signin');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    await signOut(auth);
    setStatus(null);
  };

  const handleCheckout = async (plan: 'pro' | 'business') => {
    setErrorMsg(null);
    if (!user) {
      setBusyAction(`checkout-${plan}`);
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        await startCheckoutForUser(cred.user, plan);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Sign-in is required before checkout.');
        setBusyAction(null);
      }
      return;
    }
    await startCheckoutForUser(user, plan);
  };

  const startCheckoutForUser = async (activeUser: User, plan: 'pro' | 'business') => {
    setBusyAction(`checkout-${plan}`);
    try {
      const token = await activeUser.getIdToken();
      const resp = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan, interval }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.url || !isTrustedStripeUrl(data.url)) {
        throw new Error(data.error || 'Could not start Stripe Checkout.');
      }
      window.location.assign(data.url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start checkout.');
      setBusyAction(null);
    }
  };

  const handleOpenPortal = async () => {
    if (!user) return;
    setErrorMsg(null);
    setBusyAction('portal');
    try {
      const token = await user.getIdToken();
      const resp = await fetch('/api/billing/portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.url || !isTrustedStripeUrl(data.url)) {
        throw new Error(data.error || 'Could not open the billing portal.');
      }
      window.location.assign(data.url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to open billing portal.');
      setBusyAction(null);
    }
  };

  const proPrice = interval === 'month' ? config.plans.pro.monthlyEur : config.plans.pro.annualEur;
  const bizPrice = interval === 'month' ? config.plans.business.monthlyEur : config.plans.business.annualEur;
  const proReady = interval === 'month' ? config.plans.pro.monthConfigured : config.plans.pro.yearConfigured;
  const bizReady = interval === 'month' ? config.plans.business.monthConfigured : config.plans.business.yearConfigured;

  const activePlanLabel =
    status?.plan === 'business'
      ? 'Business Plan'
      : status?.plan === 'pro'
      ? 'Pro Plan'
      : 'Free Forever';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Hero Header */}
      <header className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-700/25 text-amber-900 text-xs font-extrabold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
          <span>Static QR Codes Stay Free Forever</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 leading-tight">
          Free forever for static QR. Pay only for team &amp; dynamic tools.
        </h1>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
          Every one of our {TOTAL_TOOLS_COUNT} static QR code generators stays unlimited at €0 with no signup and no expiration. Upgrade only when your business needs dynamic editable codes, analytics, bulk PDF label sheets, custom domains, or team workflows.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#FFFDF9] border border-[#D4B075] shadow-sm mt-2">
          <button
            type="button"
            onClick={() => setInterval('month')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              interval === 'month'
                ? 'bg-amber-400 text-stone-950 shadow-xs'
                : 'text-stone-700 hover:bg-[#FBF2E3]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval('year')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              interval === 'year'
                ? 'bg-amber-400 text-stone-950 shadow-xs'
                : 'text-stone-700 hover:bg-[#FBF2E3]'
            }`}
          >
            <span>Yearly</span>
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black">
              2 months free
            </span>
          </button>
        </div>
      </header>

      {/* Checkout Feedback Banners */}
      {checkoutBanner === 'success' && (
        <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-start gap-3 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-extrabold">Payment received — verifying your subscription with Stripe.</p>
            <p className="text-xs text-emerald-900">
              Your live plan status refreshes directly from Stripe below. If it still shows Free for a moment, click Refresh Status once your bank confirms.
            </p>
          </div>
        </div>
      )}

      {checkoutBanner === 'canceled' && (
        <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-[#FFFDF9] border border-[#DFC7A0] text-stone-800 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm">Checkout was canceled. No charge was made, and all {TOTAL_TOOLS_COUNT} static QR tools remain completely free to use.</p>
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="max-w-3xl mx-auto p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 flex items-start gap-3 text-xs sm:text-sm">
          <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Account & Live Subscription Status Bar */}
      <section aria-label="Account and Subscription Status" className="max-w-4xl mx-auto p-5 rounded-3xl bg-[#FFFDF9]/95 border border-[#DFC7A0] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            Account &amp; Billing Status
          </p>
          {!authReady ? (
            <p className="text-xs text-stone-600">Checking sign-in status...</p>
          ) : user ? (
            <div className="space-y-0.5">
              <p className="text-sm font-extrabold text-stone-900 flex flex-wrap items-center gap-2">
                <span>{user.email}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-700/25 text-amber-900 text-[11px] font-black">
                  {statusLoading ? 'Verifying...' : activePlanLabel}
                </span>
              </p>
              {status?.currentPeriodEnd && (
                <p className="text-xs text-stone-600">
                  {status.cancelAtPeriodEnd ? 'Ends on ' : 'Renews on '}
                  {new Date(status.currentPeriodEnd).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                  {status.status === 'past_due' ? ' · Payment action needed' : ''}
                </p>
              )}
              {!config.configured && (
                <p className="text-xs text-amber-900 font-semibold">
                  Stripe keys are not connected on this server yet — live checkout activates as soon as Secrets are added.
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-stone-700">
              No account needed for free static QR codes. Sign in with Google only when upgrading or managing a Stripe subscription.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => void refreshBillingStatus(user)}
                disabled={statusLoading}
                className="px-3.5 py-2 rounded-xl bg-[#FBF2E3] hover:bg-[#F4E3C8] border border-[#DFC7A0] text-xs font-bold text-stone-900 cursor-pointer disabled:opacity-50"
              >
                {statusLoading ? 'Checking...' : 'Refresh Status'}
              </button>
              {status?.hasCustomerPortal && config.configured && (
                <button
                  type="button"
                  onClick={() => void handleOpenPortal()}
                  disabled={busyAction === 'portal'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-100 text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  {busyAction === 'portal' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Manage Billing</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#DFC7A0] hover:bg-[#FBF2E3] text-xs font-semibold text-stone-700 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void handleSignIn()}
              disabled={busyAction === 'signin'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FBF2E3] hover:bg-amber-100 border border-[#D4B075] text-xs font-extrabold text-stone-900 cursor-pointer disabled:opacity-60"
            >
              {busyAction === 'signin' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
              )}
              <span>Sign in with Google</span>
            </button>
          )}
        </div>
      </section>

      {/* 4-Tier Pricing Cards */}
      <section aria-label="Pricing Plans" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
        {/* FREE FOREVER */}
        <article className="flex flex-col p-6 rounded-3xl bg-[#FFFDF9]/95 border border-[#DFC7A0] shadow-sm space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-stone-900">Free Forever</h2>
            <p className="text-xs text-stone-600">For individuals, shops &amp; permanent print.</p>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black text-stone-900">€0</span>
            <span className="text-xs font-bold text-stone-600">/ forever</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('directory')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FBF2E3] hover:bg-[#F4E3C8] border border-[#D4B075] text-stone-900 font-extrabold text-xs cursor-pointer transition-colors"
          >
            Use Free Tools Now
          </button>
          <ul className="space-y-2.5 text-xs text-stone-700 pt-2 border-t border-[#E6D0AC] flex-1">
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span><strong>All {TOTAL_TOOLS_COUNT} static QR generators</strong> unlimited</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>No signup, no watermark, no expiry</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>PNG, SVG &amp; JPG high-resolution downloads</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Logo Customizer, Scanner &amp; Print Calculator</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span><strong>3 free dynamic QR codes</strong> to try (on launch)</span></li>
          </ul>
        </article>

        {/* PRO */}
        <article className="flex flex-col p-6 rounded-3xl bg-gradient-to-b from-[#FFFDF9] via-[#FFF9EE] to-[#FBF2E3] border-2 border-amber-600 shadow-[0_14px_38px_-10px_rgba(180,115,20,0.28)] space-y-5 relative">
          <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-amber-400 border border-amber-700/30 text-stone-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>Most Popular</span>
          </div>
          <div className="space-y-1.5 pt-1">
            <h2 className="text-lg font-extrabold text-stone-900">Pro</h2>
            <p className="text-xs text-stone-600">For small businesses, cafés &amp; marketers.</p>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-stone-900">€{proPrice}</span>
              <span className="text-xs font-bold text-stone-600">/{interval === 'month' ? 'month' : 'year'}</span>
            </div>
            <p className="text-[11px] text-stone-600">
              {interval === 'year' ? 'Equivalent to €7.50/month (2 months free)' : 'Or €90/year billed annually'}
              {config.automaticTax ? ' · VAT calculated at checkout' : ' · EUR billing via Stripe'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCheckout('pro')}
            disabled={busyAction !== null || status?.plan === 'pro' || !proReady}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/30 font-extrabold text-xs cursor-pointer transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
          >
            {busyAction === 'checkout-pro' && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            <span>
              {status?.plan === 'pro'
                ? 'Current Plan'
                : proReady
                ? 'Subscribe with Stripe'
                : 'Awaiting Stripe Keys'}
            </span>
          </button>
          <ul className="space-y-2.5 text-xs text-stone-700 pt-2 border-t border-[#DFC7A0] flex-1">
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Everything in Free Forever</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Up to <strong>100 dynamic editable QR codes</strong></span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Real-time scan analytics &amp; CSV export</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Printable Bulk PDF &amp; Avery label sheets</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Saved brand kits &amp; UTM campaign builder</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Bulk CSV runs up to 5,000 rows</span></li>
          </ul>
        </article>

        {/* BUSINESS */}
        <article className="flex flex-col p-6 rounded-3xl bg-[#FFFDF9]/95 border border-[#DFC7A0] shadow-sm space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-stone-900">Business</h2>
            <p className="text-xs text-stone-600">For teams, agencies &amp; retail chains.</p>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-stone-900">€{bizPrice}</span>
              <span className="text-xs font-bold text-stone-600">/{interval === 'month' ? 'month' : 'year'}</span>
            </div>
            <p className="text-[11px] text-stone-600">
              {interval === 'year' ? 'Equivalent to €32.50/month (2 months free)' : 'Or €390/year billed annually'}
              {config.automaticTax ? ' · VAT calculated at checkout' : ' · EUR billing via Stripe'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCheckout('business')}
            disabled={busyAction !== null || status?.plan === 'business' || !bizReady}
            className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-100 font-extrabold text-xs cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
          >
            {busyAction === 'checkout-business' && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            <span>
              {status?.plan === 'business'
                ? 'Current Plan'
                : bizReady
                ? 'Subscribe with Stripe'
                : 'Awaiting Stripe Keys'}
            </span>
          </button>
          <ul className="space-y-2.5 text-xs text-stone-700 pt-2 border-t border-[#E6D0AC] flex-1">
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Everything in Pro</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Up to <strong>1,000 dynamic QR codes</strong></span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Up to <strong>3 custom branded domains</strong></span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Team workspaces (up to 10 seats) &amp; approvals</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Bulk employee vCard directory manager</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Broken-URL alerts &amp; GS1 QA PDF reports</span></li>
          </ul>
        </article>

        {/* ENTERPRISE */}
        <article className="flex flex-col p-6 rounded-3xl bg-[#FBF2E3] border border-[#D4B075] shadow-sm space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-stone-900 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-amber-800" aria-hidden="true" />
              <span>Enterprise</span>
            </h2>
            <p className="text-xs text-stone-600">For logistics, CPG brands &amp; large orgs.</p>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black text-stone-900">Custom</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FFFDF9] hover:bg-amber-50 border border-[#D4B075] text-stone-900 font-extrabold text-xs cursor-pointer transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Request Quote / SEPA Invoice</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <ul className="space-y-2.5 text-xs text-stone-700 pt-2 border-t border-[#DFC7A0] flex-1">
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Unlimited dynamic QR codes &amp; seats</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>REST API, webhooks &amp; ERP/POS integration</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>SSO / SAML, audit logs &amp; governance</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Serialized anti-counterfeit product tags</span></li>
            <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>Annual SEPA / bank transfer invoicing</span></li>
          </ul>
        </article>
      </section>

      {/* Feature Comparison Matrix */}
      <section className="space-y-4">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-extrabold text-stone-900">Compare plans side by side</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            Static QR generation stays free for everyone. Paid tiers cover hosted infrastructure, analytics, compliance, and team workflows.
          </p>
        </div>
        <div className="overflow-x-auto rounded-3xl border border-[#DFC7A0] bg-[#FFFDF9]/95 shadow-sm">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#DFC7A0] bg-[#FBF2E3] text-xs font-extrabold text-stone-900">
                <th className="p-4">Feature</th>
                <th className="p-4 text-center">Free Forever</th>
                <th className="p-4 text-center text-amber-900">Pro</th>
                <th className="p-4 text-center">Business</th>
                <th className="p-4 text-center">Enterprise</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-[#EFE0C4]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-[#FFF9EE]/70">
                  <td className="p-3.5 font-semibold text-stone-800">{row.feature}</td>
                  <td className="p-3.5 text-center">{renderCellValue(row.free)}</td>
                  <td className="p-3.5 text-center bg-amber-50/40">{renderCellValue(row.pro)}</td>
                  <td className="p-3.5 text-center">{renderCellValue(row.business)}</td>
                  <td className="p-3.5 text-center">{renderCellValue(row.enterprise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Billing FAQs */}
      <section className="max-w-4xl mx-auto space-y-5">
        <h2 className="text-2xl font-extrabold text-stone-900 text-center">Billing &amp; Plan FAQs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRICING_FAQS.map((item) => (
            <article key={item.q} className="p-5 rounded-2xl bg-[#FFFDF9]/95 border border-[#DFC7A0] space-y-1.5">
              <h3 className="text-sm font-extrabold text-stone-900">{item.q}</h3>
              <p className="text-xs text-stone-700 leading-relaxed">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
