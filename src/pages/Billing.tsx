import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Info,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBilling } from '../context/BillingContext';
import {
  createCheckoutUrl,
  createPortalUrl,
  getPlan,
  TRACKAA_PLANS,
  type BillingCycle,
  type PlanKey,
} from '../lib/bachs';

const statusLabel = (status: string | null | undefined): string => {
  switch (status) {
    case 'trialing': return 'Trial active';
    case 'active': return 'Active';
    case 'past_due': return 'Payment due — Bachs is retrying';
    case 'canceled': return 'Canceled';
    case 'unpaid': return 'Unpaid';
    default: return status ? status.replace(/_/g, ' ') : 'No active plan';
  }
};

export const Billing: React.FC = () => {
  const { isAuthenticated } = useApp();
  const { subscription, loading, hasAccess, refresh } = useBilling();
  const [searchParams] = useSearchParams();
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [busy, setBusy] = useState<PlanKey | 'portal' | null>(null);
  const [error, setError] = useState('');

  const canceled = searchParams.get('canceled') === '1';
  const plan = getPlan(subscription?.plan);

  const subscribe = async (key: PlanKey) => {
    setError('');
    setBusy(key);
    try {
      const url = await createCheckoutUrl(key, cycle);
      window.location.assign(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start checkout.');
      setBusy(null);
    }
  };

  const manage = async () => {
    setError('');
    setBusy('portal');
    try {
      const url = await createPortalUrl();
      window.location.assign(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open billing.');
      setBusy(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#191919] dark:text-white tracking-[-0.03em]">
          Billing & Subscription
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5F5E5B] dark:text-[#B8B8B6]">
          Payments are securely processed by Bachs. Your plan status updates automatically when a payment is confirmed.
        </p>
      </div>

      {canceled && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-[#E7E7E4] dark:border-[#303030] bg-white dark:bg-[#202020] px-4 py-3 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
          <Info className="w-4 h-4 flex-shrink-0" />
          Checkout was canceled. Your existing plan is unchanged.
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-lg border border-[#FCA5A5]/50 bg-[#FEF2F2] dark:bg-[#3A1D1D] px-4 py-3 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
          {error}
        </div>
      )}

      {/* Current subscription */}
      <div className="glass-panel p-6 sm:p-7 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#34D399] flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">
                {plan ? `${plan.label} · ${subscription?.cycle === 'yearly' ? 'Yearly' : 'Monthly'}` : 'Your plan'}
              </h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mt-0.5">
                {loading ? 'Loading billing status…' : statusLabel(subscription?.status)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refresh()}
              className="btn-press px-3 py-2 rounded-lg text-xs font-semibold border border-[#E7E7E4] dark:border-[#303030] bg-white dark:bg-[#202020] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]"
            >
              Refresh
            </button>
            {subscription?.customer_id && (
              <button
                type="button"
                onClick={() => void manage()}
                disabled={busy === 'portal'}
                className="btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#0F1E36] dark:bg-[#A8C0E0] text-white dark:text-[#0F1E36] hover:bg-[#182B4A] dark:hover:bg-white disabled:opacity-50"
              >
                {busy === 'portal' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
                Manage billing
              </button>
            )}
          </div>
        </div>

        {subscription?.current_period_end && (
          <div className="mt-4 pt-4 border-t border-[#E7E7E4] dark:border-[#303030] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <div className="text-[#5F5E5B] dark:text-[#B8B8B6]">Current period ends</div>
              <div className="font-semibold text-[#191919] dark:text-white mt-0.5">
                {new Date(subscription.current_period_end).toLocaleDateString()}
              </div>
            </div>
            <div>
              <div className="text-[#5F5E5B] dark:text-[#B8B8B6]">Renewal</div>
              <div className="font-semibold text-[#191919] dark:text-white mt-0.5">
                {subscription.cancel_at_period_end ? 'Ends at period end' : 'Auto-renews'}
              </div>
            </div>
            <div>
              <div className="text-[#5F5E5B] dark:text-[#B8B8B6]">Access</div>
              <div className={`font-semibold mt-0.5 ${hasAccess ? 'text-[#047857] dark:text-[#34D399]' : 'text-[#5F5E5B] dark:text-[#B8B8B6]'}`}>
                {hasAccess ? 'Full workspace' : 'Workspace still available'}
              </div>
            </div>
          </div>
        )}

        {!subscription && !loading && (
          <p className="mt-4 pt-4 border-t border-[#E7E7E4] dark:border-[#303030] text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
            You are on the free workspace. Choose a plan below to subscribe — nothing is locked out in the meantime.
          </p>
        )}
      </div>

      {/* Plan picker */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#047857] dark:text-[#34D399]" />
            <h2 className="text-sm font-bold text-[#191919] dark:text-white">Choose your plan</h2>
          </div>
          <div className="inline-flex p-1 rounded-lg bg-[#F1F1EF] dark:bg-[#2A2A2A] text-xs">
            {(['monthly', 'yearly'] as BillingCycle[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCycle(option)}
                className={`px-3 py-1.5 rounded-md font-medium capitalize transition-colors ${
                  cycle === option
                    ? 'bg-white dark:bg-[#3A3A3A] text-[#191919] dark:text-white shadow-sm'
                    : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-lg border border-[#E7E7E4] dark:border-[#303030] p-5 text-center">
            <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mb-3">
              Sign in to subscribe and manage your plan.
            </p>
            <Link
              to="/auth?mode=signin"
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]"
            >
              Sign in <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TRACKAA_PLANS.map((option) => {
              const isCurrent = subscription?.plan === option.key && subscription?.cycle === cycle;
              const price = cycle === 'yearly' ? option.yearlyPrice : option.monthlyPrice;
              return (
                <div
                  key={option.key}
                  className={`flex flex-col rounded-xl border p-4 ${
                    isCurrent
                      ? 'border-[#047857] bg-[#EAF4F0]/60 dark:bg-[#123B31]/40'
                      : 'border-[#E7E7E4] dark:border-[#303030] bg-white dark:bg-[#202020]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#191919] dark:text-white">{option.label}</div>
                  <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-0.5">{option.teamSize}</div>
                  <div className="mt-3 text-2xl font-semibold text-[#191919] dark:text-white tracking-tight">
                    ${price}
                    <span className="text-[11px] font-normal text-[#5F5E5B] dark:text-[#B8B8B6]">
                      {cycle === 'yearly' ? ' / year' : ' / month'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void subscribe(option.key)}
                    disabled={busy !== null}
                    className="btn-press mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46] disabled:opacity-50"
                  >
                    {busy === option.key ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isCurrent ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : null}
                    {isCurrent ? 'Current plan' : `Choose ${option.label.split(' ')[0]}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-[#E7E7E4] dark:border-[#303030] flex items-start gap-2 text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
          <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-[#047857] dark:text-[#34D399]" />
          <span>
            Checkout is hosted by Bachs. Access is granted only after a signed webhook confirms payment — closing the
            success page never affects your plan.
          </span>
        </div>
      </div>
    </div>
  );
};
