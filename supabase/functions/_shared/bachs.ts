// Shared helpers for the Trackaa <-> Bachs Edge Functions.
// Runs on the Supabase Edge Runtime (Deno). No external imports on purpose.

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export class BachsError extends Error {
  status: number;
  details: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'BachsError';
    this.status = status;
    this.details = details;
  }
}

export function requiredEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing Edge Function secret: ${name}`);
  return value;
}

export function bachsBaseUrl(): string {
  return Deno.env.get('BACHS_API_URL') || 'https://sandbox-api.bachs.io';
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/** Call the Bachs REST API with the secret key. Never call it from the browser. */
export async function bachsRequest(
  path: string,
  options: { method?: string; body?: Record<string, unknown>; idempotencyKey?: string } = {},
): Promise<any> {
  const { method = 'GET', body, idempotencyKey } = options;
  const response = await fetch(`${bachsBaseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${requiredEnv('BACHS_API_KEY')}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    throw new BachsError(
      response.status,
      data?.detail || data?.error || `Bachs request failed (${response.status})`,
      data,
    );
  }
  return data;
}

/** Verify the caller's Supabase JWT and return the auth user (or null). */
export async function getAuthUser(req: Request): Promise<any | null> {
  const authorization = req.headers.get('Authorization') || '';
  const token = authorization.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;

  const response = await fetch(`${requiredEnv('SUPABASE_URL')}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: requiredEnv('SUPABASE_ANON_KEY'),
    },
  });
  if (!response.ok) return null;
  return await response.json();
}

/** Query PostgREST as the service role (bypasses RLS). */
export async function dbSelect(
  table: string,
  options: { columns?: string; filters?: Record<string, string>; single?: boolean } = {},
): Promise<any[]> {
  const { columns = '*', filters = {}, single = false } = options;
  const url = new URL(`${requiredEnv('SUPABASE_URL')}/rest/v1/${table}`);
  url.searchParams.set('select', columns);
  for (const [key, value] of Object.entries(filters)) url.searchParams.set(key, `eq.${value}`);
  if (single) url.searchParams.set('limit', '1');

  const response = await fetch(url.toString(), {
    headers: {
      apikey: requiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
      Authorization: `Bearer ${requiredEnv('SUPABASE_SERVICE_ROLE_KEY')}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Supabase read failed (${response.status}): ${await response.text()}`);
  }
  return await response.json();
}

/** Upsert a row as the service role. `onConflict` defaults to the primary key. */
export async function dbUpsert(
  table: string,
  row: Record<string, unknown>,
  options: { onConflict?: string; ignoreDuplicates?: boolean } = {},
): Promise<any[]> {
  const url = new URL(`${requiredEnv('SUPABASE_URL')}/rest/v1/${table}`);
  if (options.onConflict) url.searchParams.set('on_conflict', options.onConflict);

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      apikey: requiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
      Authorization: `Bearer ${requiredEnv('SUPABASE_SERVICE_ROLE_KEY')}`,
      'Content-Type': 'application/json',
      Prefer: `return=representation, resolution=${
        options.ignoreDuplicates ? 'ignore-duplicates' : 'merge-duplicates'
      }`,
    },
    body: JSON.stringify(row),
  });
  if (!response.ok) {
    throw new Error(`Supabase write failed (${response.status}): ${await response.text()}`);
  }
  return await response.json();
}

export async function getSubscription(userId: string): Promise<any | null> {
  const rows = await dbSelect('trackaa_subscriptions', { filters: { user_id: userId }, single: true });
  return rows[0] || null;
}

/** HMAC-SHA256 verification of X-Bachs-Signature-V2 (and the legacy headers). */
export async function verifyBachsSignature(
  rawBody: string,
  secret: string,
  v2Header: string | null,
  legacySignature: string | null,
  legacyTimestamp: string | null,
  toleranceSeconds = 300,
): Promise<boolean> {
  let timestamp: number | null = null;
  const signatures: string[] = [];

  if (v2Header) {
    for (const part of v2Header.split(',')) {
      const separator = part.indexOf('=');
      if (separator < 0) continue;
      const key = part.slice(0, separator).trim();
      const value = part.slice(separator + 1).trim();
      if (key === 't' && value) timestamp = Number(value);
      if (key === 'v1' && value) signatures.push(value);
    }
  } else if (legacyTimestamp && legacySignature) {
    timestamp = Number(legacyTimestamp);
    signatures.push(legacySignature);
  }

  if (!timestamp || !Number.isFinite(timestamp) || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - timestamp) > toleranceSeconds) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${rawBody}`));
  const expected = Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');

  // Compare every v1 value; during a secret rotation more than one is valid.
  return signatures.some((candidate) => constantTimeEqual(candidate, expected));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}
