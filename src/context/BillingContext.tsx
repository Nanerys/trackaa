import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { hasSubscriptionAccess } from '../lib/bachs';
import type { BachsSubscription } from '../types';

interface BillingContextType {
  subscription: BachsSubscription | null;
  loading: boolean;
  hasAccess: boolean;
  refresh: () => Promise<void>;
}

const BillingContext = createContext<BillingContextType | undefined>(undefined);

export const BillingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [subscription, setSubscription] = useState<BachsSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);

  const refresh = useCallback(async (overrideId?: string | null) => {
    const userId = overrideId === undefined ? userIdRef.current : overrideId;
    if (!userId) {
      setSubscription(null);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('trackaa_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (!error) setSubscription((data as BachsSubscription | null) ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      userIdRef.current = data.user?.id ?? null;
      setUserId(userIdRef.current);
      void refresh(userIdRef.current);
    });

    const { data: { subscription: authListener } } = supabase.auth.onAuthStateChange((_event, session) => {
      userIdRef.current = session?.user?.id ?? null;
      setUserId(userIdRef.current);
      void refresh(userIdRef.current);
    });

    return () => {
      active = false;
      authListener.unsubscribe();
    };
  }, [refresh]);

  // Webhooks write subscription state from the server; keep the UI in sync.
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`trackaa-billing-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trackaa_subscriptions', filter: `user_id=eq.${userId}` },
        () => void refresh(userId),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, refresh]);

  // Cheap fallback for missed realtime events (e.g. laptop slept through one).
  useEffect(() => {
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);

  return (
    <BillingContext.Provider
      value={{
        subscription,
        loading,
        hasAccess: hasSubscriptionAccess(subscription?.status),
        refresh: () => refresh(),
      }}
    >
      {children}
    </BillingContext.Provider>
  );
};

export const useBilling = (): BillingContextType => {
  const context = useContext(BillingContext);
  if (!context) throw new Error('useBilling must be used within a BillingProvider');
  return context;
};
