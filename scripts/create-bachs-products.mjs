#!/usr/bin/env node
/**
 * Create the Trackaa subscription catalog in Bachs and print the value to use
 * for the BACHS_PLAN_PRODUCTS Edge Function secret.
 *
 * Usage:
 *   BACHS_API_KEY=sk_sandbox_... node scripts/create-bachs-products.mjs
 *
 * Defaults to the sandbox. Set BACHS_API_URL=https://api.bachs.io with a
 * sk_live_ key when you go live.
 */

const baseUrl = process.env.BACHS_API_URL || 'https://sandbox-api.bachs.io';
const apiKey = process.env.BACHS_API_KEY;

if (!apiKey) {
  console.error('Set BACHS_API_KEY first (a sk_sandbox_ key while testing).');
  process.exit(1);
}

// Amounts mirror src/pages/LandingPage.tsx: yearly is the displayed monthly
// price (rounded 20% discount) multiplied by 12, billed once a year.
const catalog = [
  { plan: 'solo', cycle: 'monthly', amount: '3.00', interval: 'month' },
  { plan: 'solo', cycle: 'yearly', amount: '24.00', interval: 'year' },
  { plan: 'core', cycle: 'monthly', amount: '7.00', interval: 'month' },
  { plan: 'core', cycle: 'yearly', amount: '72.00', interval: 'year' },
  { plan: 'venture', cycle: 'monthly', amount: '14.00', interval: 'month' },
  { plan: 'venture', cycle: 'yearly', amount: '132.00', interval: 'year' },
  { plan: 'squad', cycle: 'monthly', amount: '20.00', interval: 'month' },
  { plan: 'squad', cycle: 'yearly', amount: '192.00', interval: 'year' },
  { plan: 'studio', cycle: 'monthly', amount: '49.00', interval: 'month' },
  { plan: 'studio', cycle: 'yearly', amount: '468.00', interval: 'year' },
];

async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(options.idempotencyKey ? { 'Idempotency-Key': options.idempotencyKey } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${options.method || 'GET'} ${path} failed (${response.status}): ${data?.detail || text}`);
  }
  return data;
}

console.log(`Bachs catalog for Trackaa (${baseUrl})\n`);

let existing = [];
try {
  const page = await api('/v1/products?limit=100');
  existing = Array.isArray(page?.items) ? page.items : Array.isArray(page) ? page : [];
} catch (error) {
  console.warn(`Could not list products: ${error.message}\n`);
}

const products = {};

for (const entry of catalog) {
  const key = `${entry.plan}_${entry.cycle}`;
  const match = existing.find(
    (product) => product?.metadata?.app === 'trackaa' && product?.metadata?.plan_key === key,
  );

  if (match) {
    products[key] = match.id;
    console.log(`  = ${key.padEnd(16)} ${match.id} (already exists)`);
    continue;
  }

  const product = await api('/v1/products', {
    method: 'POST',
    idempotencyKey: `trackaa-product-${key}`,
    body: {
      name: `Trackaa ${entry.plan[0].toUpperCase()}${entry.plan.slice(1)} (${entry.cycle})`,
      description: `Trackaa ${entry.plan} plan, billed ${entry.cycle}.`,
      price: { currency: 'USD', amount: entry.amount },
      billing_cycle: { interval: entry.interval, frequency: 1 },
      metadata: { app: 'trackaa', plan: entry.plan, cycle: entry.cycle, plan_key: key },
    },
  });

  products[key] = product.id;
  console.log(`  + ${key.padEnd(16)} ${product.id} ($${entry.amount}/${entry.interval})`);
}

console.log('\nSet this as the BACHS_PLAN_PRODUCTS Edge Function secret:\n');
console.log(JSON.stringify(products));
console.log('\nSandbox and production share nothing. Run this again with sk_live_ before going live.');
