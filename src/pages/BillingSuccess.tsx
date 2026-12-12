import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useBilling } from '../context/BillingContext';
import { getPlan } from '../lib/bachs';

export const BillingSuccess: React.FC = () => {
  const { subscription, hasAccess, refresh } = useBilling();
  const [attempts, setAttempts] = useState(0);
  const timedOut = attempts >= 15;

  // Never grant access from this redirect. Wait for the signed webhook to write
  // the subscription, then show the result from our own database.
  useEffect(() => {
    if (subscription || hasAccess || timedOut) return;
    const timer = window.setTimeout(async () => {
      await refresh();
      setAttempts((count) => count + 1);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [attempts, subscription, hasAccess, timedOut, refresh]);

  const plan = getPlan(subscription?.plan);

  return (
    <div className="max-w-xl mx-auto px-4 py-16 animate-fade-in">
      <div className="glass-panel p-8 text-center">
        {subscription ? (
          <>
            <div className="w-12 h-12 rounded-full bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#34D399] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="mt-4 text-xl font-semibold text-[#191919] dark:text-white">
              {hasAccess ? 'Your plan is active' : 'Payment recorded'}
            </h1>
            <p className="mt-2 text-xs text-[#5F5E5B] dark:text-[#B8B8B6] leading-relaxed">
              {plan ? `${plan.label} · ${subscription.cycle === 'yearly' ? 'yearly' : 'monthly'}. ` : ''}
              Bachs has confirmed your subscription. Your workspace is ready.
            </p>
          </>
        ) : timedOut ? (
          <>
            <h1 className="text-xl font-semibold text-[#191919] dark:text-white">Still confirming payment</h1>
            <p className="mt-2 text-xs text-[#5F5E5B] dark:text-[#B8B8B6] leading-relaxed">
              Your payment may still be processing. Check again in a moment — the subscription is activated by a
              signed webhook, not by this page.
            </p>
          </>
        ) : (
          <>
            <Loader2 className="w-7 h-7 animate-spin text-[#047857] dark:text-[#34D399] mx-auto" />
            <h1 className="mt-4 text-xl font-semibold text-[#191919] dark:text-white">Activating your plan…</h1>
            <p className="mt-2 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
              Waiting for Bachs to confirm your payment. This usually takes a few seconds.
            </p>
          </>
        )}

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2">
          <Link
            to="/dashboard"
            className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]"
          >
            Go to workspace <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/billing"
            className="btn-press px-4 py-2 rounded-lg text-xs font-semibold border border-[#E7E7E4] dark:border-[#303030] bg-white dark:bg-[#202020] text-[#37352F] dark:text-[#D4D4D2]"
          >
            Billing details
          </Link>
        </div>
      </div>
    </div>
  );
};
