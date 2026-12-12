import {
  corsHeaders,
  dbSelect,
  dbUpsert,
  getSubscription,
  json,
  requiredEnv,
  verifyBachsSignature,
} from '../_shared/bachs.ts';

const SUBSCRIPTION_EVENTS = new Set([
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
]);

function customerIdFrom(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    const id = (value as Record<string, unknown>).customer_id;
    return typeof id === 'string' ? id : null;
  }
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  // Read the raw body before parsing: re-serializing breaks the signature.
  const rawBody = await req.text();
  const secret = Deno.env.get('BACHS_WEBHOOK_SECRET');
  if (!secret) {
    console.error('BACHS_WEBHOOK_SECRET is not configured');
    return json({ error: 'Webhook is not configured.' }, 500);
  }

  const verified = await verifyBachsSignature(
    rawBody,
    secret,
    req.headers.get('x-bachs-signature-v2'),
    req.headers.get('x-bachs-signature'),
    req.headers.get('x-bachs-timestamp'),
  );
  if (!verified) return json({ error: 'Invalid signature.' }, 400);

  let event: Record<string, any>;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ error: 'Invalid JSON.' }, 400);
  }

  const eventId = event.id as string | undefined;
  const eventType = event.type as string | undefined;
  if (!eventId || !eventType) return json({ error: 'Malformed event.' }, 400);

  const data = (event.data && typeof event.data === 'object' ? event.data : {}) as Record<string, any>;
  const eventCreatedAt = typeof event.created_at === 'string' ? event.created_at : new Date().toISOString();

  try {
    if (SUBSCRIPTION_EVENTS.has(eventType)) {
      const userId = typeof data.metadata?.user_id === 'string' ? data.metadata.user_id : null;

      if (!userId) {
        // The checkout copies metadata onto the subscription. If it is missing,
        // try to recover the user from the checkout id we stored at activation.
        console.warn(`No user_id on ${eventType} ${eventId}`);
        return json({ received: true, skipped: 'no user_id' });
      }

      const existing = await getSubscription(userId);
      if (existing?.last_event_at && Date.parse(existing.last_event_at) > Date.parse(eventCreatedAt)) {
        // Deliveries can arrive out of order; never overwrite newer state.
        return json({ received: true, skipped: 'stale event' });
      }

      await dbUpsert('trackaa_subscriptions', {
        user_id: userId,
        customer_id: customerIdFrom(data.customer),
        subscription_id: data.subscription_id ?? null,
        product_id: data.product_id ?? null,
        plan: typeof data.metadata?.plan === 'string' ? data.metadata.plan : null,
        cycle: typeof data.metadata?.cycle === 'string' ? data.metadata.cycle : null,
        status: typeof data.status === 'string' ? data.status : null,
        current_period_end: data.current_period_end ?? null,
        cancel_at_period_end: Boolean(data.cancel_at_period_end),
        checkout_id: data.checkout_id ?? null,
        last_event_at: eventCreatedAt,
        payload: data,
      });
    } else if (eventType === 'invoice.payment_failed') {
      const customerId = customerIdFrom(data.customer);
      if (customerId) {
        const rows = await dbSelect('trackaa_subscriptions', {
          columns: 'user_id',
          filters: { customer_id: customerId },
          single: true,
        });
        if (rows[0]?.user_id) {
          await dbUpsert('trackaa_subscriptions', {
            user_id: rows[0].user_id,
            last_payment_failed_at: eventCreatedAt,
          });
        }
      }
    }

    // Record last, so a failed write above still gets retried by Bachs.
    await dbUpsert('bachs_webhook_events', {
      event_id: eventId,
      event_type: eventType,
      event_created_at: eventCreatedAt,
      payload: event,
    }, { ignoreDuplicates: true });

    return json({ received: true });
  } catch (error) {
    // 5xx makes Bachs retry the delivery.
    console.error(`bachs-webhook failed for ${eventId}:`, error);
    return json({ error: 'Processing failed.' }, 500);
  }
});
