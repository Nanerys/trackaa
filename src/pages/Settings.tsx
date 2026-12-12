import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { uploadProfileFile } from '../lib/storage';
import {
  RotateCcw,
  Shield,
  Database,
  Check,
  User,
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Camera,
  Plug,
  CreditCard,
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { resetAllData, currentUser, updateProfile, resetAdminPassword, integrations, toggleIntegration } = useApp();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const [emailDraft, setEmailDraft] = useState(currentUser.email || '');
  const [emailMessage, setEmailMessage] = useState('');
  const [googleConnected, setGoogleConnected] = useState(
    () => localStorage.getItem('trackaa_google_connected') === 'true'
  );
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarError, setAvatarError] = useState('');

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!newPassword.trim()) {
      setPasswordError('Please enter a new password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    const { error } = await resetAdminPassword(newPassword);
    if (error) {
      setPasswordError(error);
      return;
    }
    setPasswordSuccess('Password updated successfully.');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordSuccess(''), 4000);
  };

  const handleEmailSave = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailMessage('');
    const value = emailDraft.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setEmailMessage('Enter a valid email address.');
      return;
    }
    updateProfile({ email: value });
    setEmailMessage('Email updated successfully.');
    setTimeout(() => setEmailMessage(''), 4000);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError('');
    try {
      updateProfile({ avatar_url: await uploadProfileFile(currentUser.id, file) });
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Could not upload the photo.');
    }
    e.target.value = '';
  };

  const handleGoogleConnect = () => {
    const next = !googleConnected;
    setGoogleConnected(next);
    localStorage.setItem('trackaa_google_connected', String(next));
  };

  const handleReset = () => {
    if (window.confirm('Reset workspace data back to clean founder starter kits?')) {
      resetAllData();
      alert('Data reset successfully.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#191919] dark:text-white tracking-[-0.03em]">
          System Settings & Preferences
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5F5E5B] dark:text-[#B8B8B6]">
          Manage your administrator profile, sign-in methods and workspace data
        </p>
      </div>

      <div className="space-y-6">
        {/* Profile & account */}
        <div className="glass-panel p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#34D399] flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">Profile & Account</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                Your photo, email address and connected sign-in methods
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Identity */}
            <div className="inset p-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  <img
                    src={
                      currentUser.avatar_url ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'
                    }
                    alt={currentUser.full_name}
                    className="w-14 h-14 rounded-xl object-cover ring-2 ring-[#047857]/30"
                  />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    title="Change profile picture"
                    aria-label="Change profile picture"
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#047857] text-white flex items-center justify-center border-2 border-white dark:border-[#262626] hover:bg-[#065F46]"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>
                {avatarError && <p className="mt-2 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">{avatarError}</p>}
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#191919] dark:text-white truncate">
                    {currentUser.full_name}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#047857] text-white">
                      Admin
                    </span>
                    <span className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">admin</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E7E7E4] dark:border-[#303030] text-xs">
                <span className="flex items-center gap-1.5 text-[#5F5E5B] dark:text-[#B8B8B6]">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Role access</span>
                </span>
                <span className="font-medium text-[#0F1E36] dark:text-[#A8C0E0]">admin</span>
              </div>
            </div>

            {/* Email + Google */}
            <div className="inset p-4 space-y-4">
              <form onSubmit={handleEmailSave}>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                  Email address
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={emailDraft}
                      onChange={e => setEmailDraft(e.target.value)}
                      placeholder="you@company.com"
                      className="field w-full pl-8 pr-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-press px-3 py-2 rounded-lg bg-[#0F1E36] dark:bg-[#A8C0E0] text-white dark:text-[#0F1E36] text-xs font-semibold hover:bg-[#182B4A] dark:hover:bg-white whitespace-nowrap"
                  >
                    Save
                  </button>
                </div>
                {emailMessage && (
                  <p className="mt-1.5 text-[11px] font-medium text-[#047857] dark:text-[#34D399] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {emailMessage}
                  </p>
                )}
              </form>

              <div className="pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2]">
                      Google account
                    </div>
                    <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-0.5 truncate">
                      {googleConnected ? `Linked to ${emailDraft || currentUser.email}` : 'Connect Google for one-click sign in'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleConnect}
                    className={`btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      googleConnected
                        ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border border-[#C9E5DA] dark:border-[#1D5A49]'
                        : 'bg-[#F1F1EF] dark:bg-[#2A2A2A] text-[#37352F] dark:text-[#D4D4D2] border border-[#E7E7E4] dark:border-[#303030] hover:bg-[#E7E7E4] dark:hover:bg-[#333333]'
                    }`}
                  >
                    {googleConnected ? <Check className="w-3.5 h-3.5" /> : null}
                    <span>{googleConnected ? 'Connected' : 'Connect'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Password */}
        <div className="glass-panel p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#2F4D7A] dark:text-[#A8C0E0] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">Password</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                Update your administrator password
              </p>
            </div>
          </div>

          <form onSubmit={handleResetPassword} className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="New password (min 6 chars)"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="field w-full pl-8 pr-8 py-2 text-xs"
              />
              <Lock className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="field w-full pl-8 pr-3 py-2 text-xs"
              />
              <Lock className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#B8B8B6] absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            <div className="sm:col-span-2 flex items-center justify-between gap-3">
              <div>
                {passwordError && (
                  <p className="text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{passwordError}</p>
                )}
                {passwordSuccess && (
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#047857] dark:text-[#34D399]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="btn-press px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46] whitespace-nowrap"
              >
                Update password
              </button>
            </div>
          </form>
        </div>

        {/* Billing */}
        <div className="glass-panel p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#34D399] flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#191919] dark:text-white">Billing & Subscription</h2>
                <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                  Choose a plan, check your status or manage payments (powered by Bachs)
                </p>
              </div>
            </div>
            <Link
              to="/billing"
              className="btn-press px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]"
            >
              Open billing
            </Link>
          </div>
        </div>

        {/* Integrations */}
        <div className="glass-panel relative overflow-hidden p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#2F4D7A] dark:text-[#A8C0E0] flex items-center justify-center">
              <Plug className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">Integrations</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                Connect the tools you already use
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { key: 'trello', label: 'Trello' },
              { key: 'gmail', label: 'Gmail' },
              { key: 'posthog', label: 'PostHog' },
              { key: 'google_drive', label: 'Google Drive' },
              { key: 'open_banking', label: 'Open Banking' },
            ].map(tool => (
              <button
                key={tool.key}
                type="button"
                onClick={() => toggleIntegration(tool.key)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                  integrations[tool.key]
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border-[#C9E5DA] dark:border-[#1D5A49]'
                    : 'bg-white dark:bg-[#202020] text-[#37352F] dark:text-[#D4D4D2] border-[#E7E7E4] dark:border-[#303030] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
                }`}
              >
                <span>{tool.label}</span>
                <span>{integrations[tool.key] ? 'Connected' : 'Connect'}</span>
              </button>
            ))}
          </div>

          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-xl bg-white/75 dark:bg-[#202020]/80 backdrop-blur-[2px]">
            <span className="px-3 py-1 rounded-full bg-[#EAF0F8] dark:bg-[#1B2B45] border border-[#CBD6E6] dark:border-[#2B4368] text-[11px] font-semibold uppercase tracking-wider text-[#2F4D7A] dark:text-[#A8C0E0]">
              Coming soon
            </span>
            <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
              External connections are being prepared
            </p>
          </div>
        </div>

        {/* Data */}
        <div className="glass-panel p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#FEF2F2] dark:bg-[#3A1D1D] text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">Data Storage & Reset</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                Local persistent founder storage & cache management
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <div className="text-xs font-semibold text-[#191919] dark:text-white">
                Restore initial demo dataset
              </div>
              <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                Reset tasks, blockers and the financial ledger to a clean state
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#3A1D1D] hover:bg-[#FEE2E2] dark:hover:bg-[#472323] whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
