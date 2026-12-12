// Sends an invitation email through Resend when RESEND_API_KEY is configured.
// Without a key it returns the accept link so the UI can offer "Copy link".
// Self-contained on purpose: the Supabase bundler does not resolve ../_shared here.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function getAuthUser(req: Request): Promise<any | null> {
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: Deno.env.get('SUPABASE_ANON_KEY') || '',
    },
  });
  if (!response.ok) return null;
  return await response.json();
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const user = await getAuthUser(req);
    if (!user?.id) return json({ error: 'Sign in to send an invitation.' }, 401);

    const { email, full_name, startup_name, token, origin } = await req.json();
    if (!email || !token) return json({ error: 'Email and token are required.' }, 400);

    const baseUrl = (origin || Deno.env.get('APP_URL') || '').replace(/\/$/, '');
    if (!baseUrl) return json({ error: 'App URL is not configured.' }, 500);
    const url = `${baseUrl}/invite?token=${encodeURIComponent(token)}`;

    const apiKey = Deno.env.get('RESEND_API_KEY');
    if (!apiKey) return json({ sent: false, url });

    const from = Deno.env.get('TRACKAA_FROM_EMAIL') || 'Trackaa <invites@trackaa.app>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: `You are invited to ${startup_name || 'a Trackaa workspace'}`,
        text:
          `${full_name || 'A founder'} invited you to ${startup_name || 'their Trackaa workspace'}.\n\n` +
          `Open this link to join: ${url}\n\n` +
          `The link expires in seven days and can only be used once.`,
      }),
    });

    if (!response.ok) {
      console.error('Resend invite failed:', await response.text());
      return json({ error: 'Could not send the invitation email.', url }, 502);
    }

    return json({ sent: true, url });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not send invitation.';
    console.error('eagle-invite-email failed:', message);
    return json({ error: message }, 502);
  }
});
