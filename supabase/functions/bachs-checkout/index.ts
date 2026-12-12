import {
  bachsRequest,
  corsHeaders,
  getAuthUser,
  getSubscription,
  json,
  requiredEnv,
} from '../_shared/bachs.ts';

const PLANS = ['solo', 'core', 'venture', 'squad', 'studio'];
const CYCLES = ['monthly', 'yearly'];

function publicUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  // Bachs refuses localhost and private IPs, including in sandbox.
  if (/localhost|127(?:\.\d+){3}|\[?::1\]?|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+/.test(value)) {
    return undefined;
  }
  return value.replace(/\/$/, '');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const user = await getAuthUser(req);
    if (!user?.id) return json({ error: 'Sign in to start a subscription.' }, 401);

    const { plan, cycle } = await req.json();
    if (!PLANS.includes(plan) || !CYCLES.includes(cycle)) {
      return json({ error: 'Unknown plan or billing cycle.' }, 400);
    }

    let products: Record<string, string>;
    try {
      products = JSON.parse(requiredEnv('BACHS_PLAN_PRODUCTS'));
    } catch {
      return json({ error: 'Billing catalog is not configured.' }, 500);
    }

    const key = `${plan}_${cycle}`;
    const productId = products[key];
    if (!productId) return json({ error: `No product configured for ${key}.` }, 500);

    // Reuse the Bachs customer on renewals so all charges stay under one record.
    const existing = await getSubscription(user.id);
    const customer = existing?.customer_id
      ? { customer_id: existing.customer_id }
      : {
          email: user.email,
          name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Trackaa Founder',
        };

    const appUrl = publicUrl(Deno.env.get('APP_URL') || req.headers.get('origin') || undefined);
    const successUrl = publicUrl(Deno.env.get('CHECKOUT_SUCCESS_URL')) || (appUrl ? `${appUrl}/billing/success` : undefined);
    const cancelUrl = publicUrl(Deno.env.get('CHECKOUT_CANCEL_URL')) || (appUrl ? `${appUrl}/billing` : undefined);

    const body: Record<string, unknown> = {
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer,
      billing_currency: 'USD',
      // Copied onto the subscription, so every webhook identifies the Trackaa user.
      metadata: { user_id: user.id, plan, cycle },
      reference: `trackaa-${user.id.slice(0, 8)}-${key}-${Date.now()}`,
    };
    if (successUrl) body.success_url = successUrl;
    if (cancelUrl) body.cancel_url = cancelUrl;

    const session = await bachsRequest('/v1/checkout-sessions', {
      method: 'POST',
      body,
      idempotencyKey: `checkout-${user.id}-${key}-${Date.now()}`,
    });

    return json({
      checkout_url: session.checkout_url,
      checkout_id: session.checkout_id,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not start checkout.';
    console.error('bachs-checkout failed:', message);
    return json({ error: message }, 502);
  }
});
