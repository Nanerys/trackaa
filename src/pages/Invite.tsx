import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TrackaaLogo } from '../components/TrackaaLogo';

type Invitation = {
  email: string;
  startup_id: string;
  startup_name: string | null;
  role: string | null;
  expires_at: string;
  accepted_at: string | null;
};

export const Invite: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { isAuthenticated, currentUser, getInvitation, acceptInvitation, signIn, signUp } = useApp();

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setError('This invitation link is missing its token.');
      setLoading(false);
      return;
    }
    void getInvitation(token).then(result => {
      if (!active) return;
      if (!result || Object.keys(result).length === 0) {
        setError('This invitation link was not found.');
      } else if (result.error) {
        setError(String(result.error));
      } else {
        const row = result as unknown as Invitation;
        if (row.accepted_at) setError('This invitation has already been used.');
        else {
          setInvitation(row);
          setEmail(row.email || '');
        }
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [token, getInvitation]);

  const submit = async (mode: 'signin' | 'signup') => {
    setBusy(true);
    setError('');
    const result = mode === 'signin'
      ? await signIn(email, password)
      : await signUp(email, password, email.split('@')[0]);
    if (result.error) {
      setError(result.error);
      setBusy(false);
      return;
    }
    if (mode === 'signup' && 'needsConfirmation' in result && result.needsConfirmation) {
      setNeedsConfirmation(true);
      setBusy(false);
      return;
    }
    const acceptedResult = await acceptInvitation(token);
    setBusy(false);
    if (acceptedResult.error) {
      setError(acceptedResult.error);
      return;
    }
    setAccepted(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 bg-[#F7F7F5] dark:bg-[#191919]">
        <p className="text-[15px] text-[#5F5E5B] dark:text-[#9B9B99]">Reading your invitation…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#191919] px-5 py-12">
      <div className="max-w-[520px] mx-auto">
        <Link to="/" className="inline-flex min-h-11 items-center"><TrackaaLogo size="sm" /></Link>

        <div className="mt-12 rounded-lg border border-[#E7E7E4] dark:border-[#303030] bg-white dark:bg-[#202020] p-7 sm:p-9">
          {error && (
            <>
              <h1 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.02em]">
                We could not open this invitation
              </h1>
              <p className="mt-4 text-[16px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">{error}</p>
              <Link
                to="/auth?mode=signin"
                className="mt-8 inline-flex min-h-11 items-center px-4 rounded-lg bg-[#047857] text-white text-[15px] font-semibold"
              >
                Go to sign in
              </Link>
            </>
          )}

          {!error && invitation && accepted && (
            <>
              <h1 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.02em]">
                You are in.
              </h1>
              <p className="mt-4 text-[16px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">
                {invitation.startup_name || 'Your startup'} is now in your workspace.
              </p>
              <Link
                to={`/startups/${invitation.startup_id}`}
                className="mt-8 inline-flex min-h-11 items-center px-4 rounded-lg bg-[#047857] text-white text-[15px] font-semibold"
              >
                Open the workspace
              </Link>
            </>
          )}

          {!error && invitation && !accepted && (
            <>
              <h1 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.02em]">
                Join {invitation.startup_name || 'this startup'} on Trackaa
              </h1>
              <p className="mt-4 text-[16px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">
                {invitation.email} was invited as {invitation.role || 'a team member'}. This link expires on{' '}
                {new Date(invitation.expires_at).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                })}.
              </p>

              {needsConfirmation ? (
                <p className="mt-7 text-[15px] leading-[1.5] text-[#0F1E36] dark:text-[#A8C0E0]">
                  Check your inbox to confirm the account, then come back to this link and sign in.
                </p>
              ) : isAuthenticated ? (
                <div className="mt-7">
                  <p className="text-[15px] text-[#5F5E5B] dark:text-[#C4C4C2]">
                    Signed in as {currentUser.email}. Accepting will add you to the team.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void submit('signin')}
                    className="mt-6 w-full min-h-11 rounded-lg bg-[#047857] text-white text-[15px] font-semibold disabled:opacity-60"
                  >
                    {busy ? 'Joining…' : 'Accept invitation'}
                  </button>
                </div>
              ) : (
                <form
                  className="mt-7 space-y-4"
                  onSubmit={e => { e.preventDefault(); void submit('signin'); }}
                >
                  <div>
                    <label htmlFor="invite-email" className="block text-[14px] font-medium">Email</label>
                    <input
                      id="invite-email"
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="field mt-1.5 w-full px-3 py-2.5 min-h-11"
                    />
                  </div>
                  <div>
                    <label htmlFor="invite-password" className="block text-[14px] font-medium">Password</label>
                    <input
                      id="invite-password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="field mt-1.5 w-full px-3 py-2.5 min-h-11"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-11 rounded-lg bg-[#047857] text-white text-[15px] font-semibold disabled:opacity-60"
                  >
                    {busy ? 'Joining…' : 'Sign in and accept'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void submit('signup')}
                    className="w-full min-h-11 rounded-lg border border-[#D6D5D1] dark:border-[#3D3D3D] text-[15px] font-medium disabled:opacity-60"
                  >
                    Create an account with this email
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
