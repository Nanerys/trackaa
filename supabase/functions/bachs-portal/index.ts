import { bachsRequest, corsHeaders, getAuthUser, getSubscription, json } from '../_shared/bachs.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const user = await getAuthUser(req);
    if (!user?.id) return json({ error: 'Sign in to manage billing.' }, 401);

    const subscription = await getSubscription(user.id);
    if (!subscription?.customer_id) {
      return json({ error: 'No Bachs customer is linked to your account yet. Subscribe first.' }, 400);
    }

    // Portal sessions are short-lived: mint a fresh one on every click.
    const session = await bachsRequest(`/v1/customers/${subscription.customer_id}/portal-sessions`, {
      method: 'POST',
      idempotencyKey: `portal-${user.id}-${Date.now()}`,
    });

    return json({ url: session.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not open the billing portal.';
    console.error('bachs-portal failed:', message);
    return json({ error: message }, 502);
  }
});
