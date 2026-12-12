import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { createCheckoutUrl, type BillingCycle, type PlanKey } from '../lib/bachs';
import { TrackaaLogo } from '../components/TrackaaLogo';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  X,
  Check,
  User,
  ArrowLeft,
} from 'lucide-react';

export const Auth: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password states
  const [forgotStep, setForgotStep] = useState<'request' | 'sent' | 'reset' | 'success'>('request');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotError, setForgotError] = useState('');

  // Supabase puts the recovery token in the URL fragment. Show the new-password
  // form when the user returns from the reset email.
  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) {
      setMode('forgot');
      setForgotStep('reset');
    }
  }, []);

  // Google OAuth popup modal simulation
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');

  const { signIn, signUp, resetAdminPassword } = useApp();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState('');

  // A pricing CTA can send the user here first. After auth, continue to checkout.
  const finishAuth = async () => {
    const plan = searchParams.get('plan');
    const cycle = searchParams.get('cycle');
    const validPlans = ['solo', 'core', 'venture', 'squad', 'studio'];
    if (plan && validPlans.includes(plan) && (cycle === 'monthly' || cycle === 'yearly')) {
      try {
        const url = await createCheckoutUrl(plan as PlanKey, cycle as BillingCycle);
        window.location.assign(url);
        return;
      } catch {
        // Fall back to the workspace if checkout could not be started.
      }
    }
    navigate('/dashboard');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!email.trim() || !password) {
      setAuthError('Enter your email and password.');
      return;
    }
    const { error } = await signIn(email.trim(), password);
    if (error) {
      setAuthError(error);
      return;
    }
    await finishAuth();
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!email.trim() || !password) {
      setAuthError('Enter your email and password.');
      return;
    }
    if (password.length < 8) {
      setAuthError('Use at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    const { error, needsConfirmation } = await signUp(email.trim(), password, fullName.trim());
    if (error) {
      setAuthError(error);
      return;
    }
    if (needsConfirmation) {
      setAuthError('Check your email to confirm your account, then sign in.');
      setMode('signin');
      return;
    }
    await finishAuth();
  };

  const handleGoogleSelect = (_userEmail?: string, _userName?: string) => {
    setIsGoogleModalOpen(false);
    setAuthError('Google sign-in is coming soon. Use email/password or the demo account.');
  };

  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGoogleModalOpen(false);
    setAuthError('Google sign-in is coming soon. Use email/password or the demo account.');
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setForgotError('Please enter your registered email address.');
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth?mode=signin`,
    });
    if (error) {
      setForgotError(error.message);
      return;
    }
    setForgotError('');
    setForgotStep('sent');
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setForgotError('Password must be at least 8 characters.');
      return;
    }
    setForgotError('');
    const { error } = await resetAdminPassword(newPassword);
    if (error) {
      setForgotError(error);
      return;
    }
    setForgotStep('success');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#191919] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Repeating real Trackaa mark behind the auth panels */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-16 opacity-[0.06] dark:hidden"
        style={{
          backgroundImage: 'url(/trackaa-mark-dark.png)',
          backgroundSize: '104px 104px',
          backgroundRepeat: 'repeat',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-16 opacity-[0.07] hidden dark:block"
        style={{
          backgroundImage: 'url(/trackaa-mark-light.png)',
          backgroundSize: '104px 104px',
          backgroundRepeat: 'repeat',
        }}
      />
      <div className="relative z-10 w-full max-w-4xl">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-block">
            <TrackaaLogo size="lg" />
          </Link>
        </div>

        {/* 2-Column Split: Brand Story + Auth Form */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left Column: Brand Story */}
          <div className="hidden md:flex md:col-span-5 flex-col items-start text-left p-7 rounded-xl border border-[#E9E9E7] dark:border-[#2F2F2F] bg-white dark:bg-[#202020]">
            <h3 className="text-2xl font-semibold text-slate-900 dark:text-white leading-snug tracking-tight">
              For Founders who want to stay organized from day one.
            </h3>

            <div className="mt-6 flex flex-col gap-2.5 w-full">
              {[
                'Create and measure milestones',
                'Track customer conversations',
                'Keep vital docs and links handy',
                'Communicate with your team easily',
                'Track the finance of your startup',
              ].map(item => (
                <div key={item} className="flex items-center gap-2 text-xs text-[#37352F] dark:text-[#D4D4D2]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-[#6EE7B7] flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Main Auth Card */}
          <div className="md:col-span-7 rounded-xl bg-white dark:bg-[#202020] p-7 sm:p-8 border border-[#E9E9E7] dark:border-[#2F2F2F] animate-slide-up">
            {/* Mode Switcher Tabs */}
            {mode !== 'forgot' && (
              <>
                <div className="flex p-1 rounded-lg bg-[#F1F1EF] dark:bg-[#2A2A2A] mb-6">
                  <button
                    type="button"
                    onClick={() => setMode('signin')}
                    className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      mode === 'signin'
                        ? 'bg-white dark:bg-[#3A3A3A] text-slate-900 dark:text-white shadow-sm'
                        : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      mode === 'signup'
                        ? 'bg-white dark:bg-[#3A3A3A] text-slate-900 dark:text-white shadow-sm'
                        : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {/* Social Auth: Google Workspace */}
                <button
                  type="button"
                  onClick={() => setIsGoogleModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg bg-white dark:bg-[#252525] text-slate-800 dark:text-white text-xs font-medium hover:bg-[#F7F7F5] dark:hover:bg-[#2A2A2A] transition-colors border border-[#E9E9E7] dark:border-[#2F2F2F] mb-5"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google Workspace</span>
                </button>

                <div className="relative flex items-center justify-center mb-5">
                  <div className="border-t border-[#E9E9E7] dark:border-[#2F2F2F] w-full" />
                  <span className="bg-white dark:bg-[#202020] px-3 text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] absolute">
                    use email
                  </span>
                </div>

                {/* Form: Sign In */}
                {mode === 'signin' && (
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          placeholder="founder@mail.com"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-lg text-xs bg-[#F7F7F5] dark:bg-[#191919] border border-[#E9E9E7] dark:border-[#2F2F2F] text-slate-900 dark:text-white placeholder:text-[#5F5E5B] dark:text-[#B8B8B6] focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                        />
                        <Mail className="w-4 h-4 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-3" />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setForgotStep('request');
                          }}
                          className="text-[11px] font-semibold text-[#047857] dark:text-[#34D399] hover:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder="••••••••••••"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          className="w-full pl-9 pr-10 py-2.5 rounded-lg text-xs bg-[#F7F7F5] dark:bg-[#191919] border border-[#E9E9E7] dark:border-[#2F2F2F] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                        />
                        <Lock className="w-4 h-4 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-3" />
                        <button
                          type="button"
                          onClick={() => setShowPassword(p => !p)}
                          className="absolute right-3 top-3 text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-slate-600 dark:hover:text-white"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {authError && (
                      <p className="text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-all active:scale-[0.98]"
                    >
                      <span>Sign In to Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}

                {/* Form: Sign Up */}
                {mode === 'signup' && (
                  <form onSubmit={handleSignUp} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Founder Full Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          placeholder="Your full name"
                          value={fullName}
                          onChange={e => setFullName(e.target.value)}
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-lg text-xs bg-[#F7F7F5] dark:bg-[#191919] border border-[#E9E9E7] dark:border-[#2F2F2F] text-slate-900 dark:text-white placeholder:text-[#5F5E5B] dark:text-[#B8B8B6] focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                        />
                        <User className="w-4 h-4 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-3" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email *
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          placeholder="founder@yourstartup.com"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-lg text-xs bg-[#F7F7F5] dark:bg-[#191919] border border-[#E9E9E7] dark:border-[#2F2F2F] text-slate-900 dark:text-white placeholder:text-[#5F5E5B] dark:text-[#B8B8B6] focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                        />
                        <Mail className="w-4 h-4 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-3" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="At least 8 characters"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full px-3 pr-9 py-2 rounded-xl text-xs bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(prev => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'View password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white"
                          >
                            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Confirm
                        </label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder="Repeat password"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl text-xs bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                        />
                      </div>
                    </div>

                    {authError && (
                      <p className="text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-all active:scale-[0.98]"
                    >
                      <span>Launch Free Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </>
            )}

            {/* Mode: Forgot Password */}
            {mode === 'forgot' && (
              <div className="space-y-4 animate-fade-in">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="text-xs font-semibold text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>

                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-8 h-8 rounded-xl bg-[#047857]/15 text-[#047857] dark:text-[#34D399] flex items-center justify-center font-bold">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Reset Password</h3>
                    <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Regain access to your Trackaa OS account</p>
                  </div>
                </div>

                {forgotStep === 'request' && (
                  <form onSubmit={handleForgotRequest} className="space-y-3.5">
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Enter the email associated with your startup workspace. We'll send you an instant reset token.
                    </p>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Account Email
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          placeholder="founder@mail.com"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-xs bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                        />
                        <Mail className="w-4 h-4 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-3" />
                      </div>
                    </div>

                    {forgotError && (
                      <p className="text-[11px] text-rose-500 font-semibold">{forgotError}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-all"
                    >
                      Send Reset Verification
                    </button>
                  </form>
                )}

                {forgotStep === 'reset' && (
                  <form onSubmit={handleForgotSubmit} className="space-y-3.5 animate-slide-up">
                    <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
                      Reset link verified for <strong>{email || 'your account'}</strong>.
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        New Password *
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Minimum 6 characters"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                      />
                    </div>

                    {forgotError && (
                      <p className="text-[11px] text-rose-500 font-semibold">{forgotError}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-all"
                    >
                      Update Password & Proceed
                    </button>
                  </form>
                )}

                {forgotStep === 'sent' && (
                  <div className="text-center py-4 space-y-3 animate-fade-in">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <Mail className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Check your email</h4>
                    <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                      We sent a reset link to {email || 'your inbox'}. Open it to choose a new password.
                    </p>
                    <button
                      type="button"
                      onClick={() => { setMode('signin'); setForgotStep('request'); }}
                      className="w-full py-2.5 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-all"
                    >
                      Back to sign in
                    </button>
                  </div>
                )}

                {forgotStep === 'success' && (
                  <div className="text-center py-4 space-y-3 animate-fade-in">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Password updated</h4>
                    <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                      You can now sign in with your new password.
                    </p>
                    <button
                      type="button"
                      onClick={() => { setMode('signin'); setForgotStep('request'); }}
                      className="w-full py-2.5 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-all"
                    >
                      Proceed to sign in
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Quick Demo Access at Bottom */}
            <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/10 text-center">
              <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mb-2 space-y-0.5">
                <p>Founder demo: demo@trackaa.app · TrackaaDemo2026!</p>
                <p>Invited member: member@trackaa.app · MemberDemo2026!</p>
              </div>
              <p className="text-[10px] text-[#7A7976]">
                Use these details in the sign in form above.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
          By signing in, you agree to our{' '}
          <Link to="/terms" className="font-medium text-[#047857] dark:text-[#34D399] hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="font-medium text-[#047857] dark:text-[#34D399] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>

      {/* Google OAuth Simulation Modal */}
      {isGoogleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/50 animate-fade-in">
          <div className="relative w-full max-w-sm glass-dropdown rounded-3xl p-6 shadow-2xl border border-black/10 dark:border-white/15 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span className="text-xs font-bold text-slate-900 dark:text-white">Choose a Google Account</span>
              </div>
              <button
                type="button"
                onClick={() => setIsGoogleModalOpen(false)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => handleGoogleSelect('founder@mail.com', 'Triumph Ugoji')}
                className="w-full flex items-center gap-3 p-3 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-[#047857]/15 transition-all text-left group"
              >
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80"
                  alt="Triumph"
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-trackaa-green"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#047857] dark:text-[#34D399] truncate">
                    Triumph Ugoji
                  </div>
                  <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] truncate">founder@mail.com</div>
                </div>
                <span className="text-[10px] font-semibold text-[#047857] dark:text-[#34D399] bg-[#047857]/10 px-2 py-0.5 rounded-full">
                  Admin
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleGoogleSelect('founder@trackaa.com', 'Founder Lead')}
                className="w-full flex items-center gap-3 p-3 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-[#047857]/15 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-full bg-trackaa-navy text-[#047857] dark:text-[#34D399] font-bold text-sm flex items-center justify-center">
                  FL
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#047857] dark:text-[#34D399] truncate">
                    Founder Lead
                  </div>
                  <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] truncate">founder@trackaa.com</div>
                </div>
              </button>
            </div>

            {/* Custom Google account */}
            <form onSubmit={handleCustomGoogleSubmit} className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 space-y-2">
              <label className="text-[11px] font-semibold text-[#5F5E5B] dark:text-[#B8B8B6] block">
                Or sign in with another Google email:
              </label>
              <input
                type="email"
                placeholder="your.name@gmail.com"
                value={customGoogleEmail}
                onChange={e => setCustomGoogleEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs hover:opacity-90 transition-opacity"
              >
                Continue
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
