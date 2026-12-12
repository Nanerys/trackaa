import { supabase } from './supabase';

export type PlanKey = 'solo' | 'core' | 'venture' | 'squad' | 'studio';
export type BillingCycle = 'monthly' | 'yearly';

export interface TrackaaPlan {
  key: PlanKey;
  label: string;
  monthlyPrice: number;
  yearlyPrice: number; // charged once per year
  teamSize: string;
}

// Keep these in sync with the pricing slider in LandingPage.tsx and with
// scripts/create-bachs-products.mjs. Prices are USD decimal amounts.
export const TRACKAA_PLANS: TrackaaPlan[] = [
  { key: 'solo', label: 'Solo Founder', monthlyPrice: 3, yearlyPrice: 24, teamSize: '1 founder' },
  { key: 'core', label: 'Core Co-Founders', monthlyPrice: 7, yearlyPrice: 72, teamSize: '2–4 members' },
  { key: 'venture', label: 'Early Venture Squad', monthlyPrice: 14, yearlyPrice: 132, teamSize: '5–9 members' },
  { key: 'squad', label: 'Full Product Squad', monthlyPrice: 20, yearlyPrice: 192, teamSize: '10–19 members' },
  { key: 'studio', label: 'Venture Studio & Incubator', monthlyPrice: 49, yearlyPrice: 468, teamSize: '20+ members' },
];

export const planForTeamSize = (teamSize: number): PlanKey => {
  if (teamSize === 1) return 'solo';
  if (teamSize <= 4) return 'core';
  if (teamSize <= 9) return 'venture';
  if (teamSize <= 19) return 'squad';
  return 'studio';
};

export const getPlan = (key: string | null | undefined): TrackaaPlan | undefined =>
  TRACKAA_PLANS.find((plan) => plan.key === key);

export const hasSubscriptionAccess = (status: string | null | undefined): boolean =>
  Boolean(status && ['trialing', 'active', 'past_due'].includes(status));

/** Ask the Edge Function to create a hosted Bachs checkout and return its URL. */
export async function createCheckoutUrl(plan: PlanKey, cycle: BillingCycle): Promise<string> {
  const { data, error } = await supabase.functions.invoke('bachs-checkout', {
    body: { plan, cycle },
  });
  if (error) throw new Error(error.message || 'Could not start checkout.');
  if (data?.error) throw new Error(String(data.error));
  if (!data?.checkout_url) throw new Error('Bachs did not return a checkout URL.');
  return data.checkout_url as string;
}

/** Mint a short-lived customer portal session URL. */
export async function createPortalUrl(): Promise<string> {
  const { data, error } = await supabase.functions.invoke('bachs-portal', { body: {} });
  if (error) throw new Error(error.message || 'Could not open billing.');
  if (data?.error) throw new Error(String(data.error));
  if (!data?.url) throw new Error('Bachs did not return a billing portal URL.');
  return data.url as string;
}
