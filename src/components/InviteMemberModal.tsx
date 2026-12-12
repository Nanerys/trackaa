import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { UserPermissions } from '../types';
import {
  X,
  UserPlus,
  Mail,
  Lock,
  Key,
  Shield,
  Layers,
  Eye,
  Check,
  Sparkles,
  Info,
} from 'lucide-react';

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  startupId: string;
}

export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({ isOpen, onClose, startupId }) => {
  const { inviteMember, startups } = useApp();

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Product Associate');
  const [department, setDepartment] = useState('Dev team');
  const [tempPassword, setTempPassword] = useState('Trackaa2026!');
  const [autoGen, setAutoGen] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [emailStatus, setEmailStatus] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);

  // Granular RBAC Permissions
  const [permissions, setPermissions] = useState<UserPermissions>({
    canViewRoadmap: false, // Default restricted per user prompt
    canEditRoadmap: false,
    canViewFeedback: true, // View feedback enabled
    canEditFeedback: true,
    canViewFinances: false, // Finances restricted
    canEditFinances: false,
    canViewVault: true,
    canEditVault: false,
    canManageTasks: true,
    canManageBlockers: true,
    canCreateSubgroups: true,
    canDirectMessage: true,
  });

  if (!isOpen) return null;

  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let res = '';
    for (let i = 0; i < 10; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setTempPassword(res);
  };

  const togglePermission = (key: keyof UserPermissions) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !fullName.trim()) return;

    const member = inviteMember({
      email: email.trim(),
      full_name: fullName.trim(),
      role: role.trim(),
      department: department.trim(),
      temporary_password: tempPassword,
      permissions,
      startup_id: startupId,
    });

    const link = `${window.location.origin}/invite?token=${member.invite_token || ''}`;
    setInviteLink(link);
    setEmailStatus('Sending invitation email…');
    setSendingInvite(true);
    try {
      const { data, error } = await supabase.functions.invoke('eagle-invite-email', {
        body: {
          email: email.trim(),
          full_name: fullName.trim(),
          startup_name: startups.find(s => s.id === startupId)?.name,
          token: member.invite_token,
          origin: window.location.origin,
        },
      });
      if (error) throw new Error(error.message);
      setEmailStatus(
        data?.sent
          ? `Invitation email sent to ${email.trim()}.`
          : 'Email is not configured yet. Copy the link below and send it yourself.'
      );
    } catch (err) {
      setEmailStatus(
        `Could not send the email: ${err instanceof Error ? err.message : 'unknown error'}. Copy the link below instead.`
      );
    } finally {
      setSendingInvite(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl glass-dropdown rounded-3xl p-6 sm:p-7 shadow-2xl border border-black/10 dark:border-white/15 animate-slide-up my-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#047857]/20 text-[#047857] dark:text-[#34D399] flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#191919] dark:text-white">Invite Team Member & Set Roles</h2>
              <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Add team members to your startup and control what they can do</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#5F5E5B] dark:text-[#9B9B99] hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {inviteLink && (
          <div className="mt-4 rounded-xl border border-[#047857]/30 dark:border-[#34D399]/30 bg-[#EAF4F0]/60 dark:bg-[#123B31]/40 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#047857] dark:text-[#34D399]">
              <Check className="w-4 h-4" />
              Invitation created
            </div>
            <p className="mt-2 text-[11px] text-[#37352F] dark:text-[#D4D4D2]">
              {sendingInvite ? 'Sending invitation email…' : emailStatus}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <input
                readOnly
                value={inviteLink}
                aria-label="Invitation link"
                className="field flex-1 px-3 py-2 text-[11px]"
              />
              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(inviteLink)}
                className="px-3 py-2 rounded-lg bg-[#047857] text-white text-[11px] font-semibold hover:bg-[#065F46] transition-colors"
              >
                Copy link
              </button>
            </div>
            <p className="mt-2 text-[10px] text-[#5F5E5B] dark:text-[#9B9B99]">
              The link expires in seven days and can only be used once.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Email & Full Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Collaborator Email *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="mirabel@trackaa.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                />
                <Mail className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Mirabel Kalu"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
              />
            </div>
          </div>

          {/* Role & Department (Hierarchy path) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Role Title (e.g. PM 2, Tech Lead)
              </label>
              <input
                type="text"
                placeholder="e.g., PM 2"
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2] mb-1">
                Department / Sub-Team
              </label>
              <input
                type="text"
                placeholder="e.g., Dev team, Growth, Design"
                value={department}
                onChange={e => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
              />
            </div>
          </div>

          {/* Hierarchy preview banner */}
          <div className="p-2.5 rounded-xl bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] flex items-center gap-1.5">
            <span className="font-semibold text-[#37352F] dark:text-[#C4C4C2]">Comms Hierarchy:</span>
            <span className="font-mono text-[#047857] dark:text-[#34D399] font-medium">
              {fullName || 'Member'} &gt; Trackaa &gt; {role || 'Role'} &gt; {department || 'Team'}
            </span>
          </div>

          {/* Temporary Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#C4C4C2]">
                Temporary Password *
              </label>
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="text-[11px] text-[#047857] dark:text-[#34D399] hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>Auto-Generate Secure Password</span>
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                value={tempPassword}
                onChange={e => setTempPassword(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-[#F1F1EF] dark:bg-[#262626] border border-black/10 dark:border-white/10 text-[#191919] dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
              />
              <Key className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-2.5 top-2.5" />
            </div>
            <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
              User will be prompted to reset upon first login to Trackaa.
            </p>
          </div>

          {/* RBAC Granular Access Control Checklist */}
          <div>
            <div className="flex items-center justify-between mb-2 pt-2 border-t border-[#E7E7E4] dark:border-[#303030]">
              <label className="text-xs font-bold uppercase tracking-wider text-[#37352F] dark:text-[#C4C4C2] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" />
                <span>roles and permissions</span>
              </label>
              <span className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Select what this member can see</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Roadmap access */}
              <label
                onClick={() => togglePermission('canViewRoadmap')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  permissions.canViewRoadmap
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#047857]/40 text-[#191919] dark:text-white'
                    : 'bg-[#F1F1EF] dark:bg-[#262626] border-transparent text-[#5F5E5B] dark:text-[#9B9B99]'
                }`}
              >
                <div className="text-xs">
                  <div className="font-semibold">Roadmap & Milestones</div>
                  <div className="text-[10px] opacity-75">View strategic timeline gates</div>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    permissions.canViewRoadmap
                      ? 'bg-[#047857] border-trackaa-green text-white'
                      : 'border-slate-400'
                  }`}
                >
                  {permissions.canViewRoadmap && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </label>

              {/* Feedback access */}
              <label
                onClick={() => togglePermission('canViewFeedback')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  permissions.canViewFeedback
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#047857]/40 text-[#191919] dark:text-white'
                    : 'bg-[#F1F1EF] dark:bg-[#262626] border-transparent text-[#5F5E5B] dark:text-[#9B9B99]'
                }`}
              >
                <div className="text-xs">
                  <div className="font-semibold">Customer Discovery</div>
                  <div className="text-[10px] opacity-75">Access interview notes & transcripts</div>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    permissions.canViewFeedback
                      ? 'bg-[#047857] border-trackaa-green text-white'
                      : 'border-slate-400'
                  }`}
                >
                  {permissions.canViewFeedback && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </label>

              {/* Finance / Runway access */}
              <label
                onClick={() => togglePermission('canViewFinances')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  permissions.canViewFinances
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#047857]/40 text-[#191919] dark:text-white'
                    : 'bg-[#F1F1EF] dark:bg-[#262626] border-transparent text-[#5F5E5B] dark:text-[#9B9B99]'
                }`}
              >
                <div className="text-xs">
                  <div className="font-semibold">Finance & Cash Runway</div>
                  <div className="text-[10px] opacity-75">Inspect ledger, burn, and receipts</div>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    permissions.canViewFinances
                      ? 'bg-[#047857] border-trackaa-green text-white'
                      : 'border-slate-400'
                  }`}
                >
                  {permissions.canViewFinances && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </label>

              {/* Assets Vault access */}
              <label
                onClick={() => togglePermission('canViewVault')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  permissions.canViewVault
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#047857]/40 text-[#191919] dark:text-white'
                    : 'bg-[#F1F1EF] dark:bg-[#262626] border-transparent text-[#5F5E5B] dark:text-[#9B9B99]'
                }`}
              >
                <div className="text-xs">
                  <div className="font-semibold">Founder Assets Vault</div>
                  <div className="text-[10px] opacity-75">Access pitch decks & legal SAFE docs</div>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    permissions.canViewVault
                      ? 'bg-[#047857] border-trackaa-green text-white'
                      : 'border-slate-400'
                  }`}
                >
                  {permissions.canViewVault && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </label>

              {/* Tasks & Blockers */}
              <label
                onClick={() => togglePermission('canManageTasks')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  permissions.canManageTasks
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#047857]/40 text-[#191919] dark:text-white'
                    : 'bg-[#F1F1EF] dark:bg-[#262626] border-transparent text-[#5F5E5B] dark:text-[#9B9B99]'
                }`}
              >
                <div className="text-xs">
                  <div className="font-semibold">Tasks & Execution</div>
                  <div className="text-[10px] opacity-75">Manage daily sprint tasks & blockers</div>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    permissions.canManageTasks
                      ? 'bg-[#047857] border-trackaa-green text-white'
                      : 'border-slate-400'
                  }`}
                >
                  {permissions.canManageTasks && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </label>

              {/* Comms & Subgroup Creation */}
              <label
                onClick={() => togglePermission('canCreateSubgroups')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  permissions.canCreateSubgroups
                    ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#047857]/40 text-[#191919] dark:text-white'
                    : 'bg-[#F1F1EF] dark:bg-[#262626] border-transparent text-[#5F5E5B] dark:text-[#9B9B99]'
                }`}
              >
                <div className="text-xs">
                  <div className="font-semibold">Comms & Sub-Groups</div>
                  <div className="text-[10px] opacity-75">Create new sub-group channels in Comms</div>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    permissions.canCreateSubgroups
                      ? 'bg-[#047857] border-trackaa-green text-white'
                      : 'border-slate-400'
                  }`}
                >
                  {permissions.canCreateSubgroups && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
            <p className="text-xs font-semibold text-[#191919] dark:text-white mb-2">
              Actions they can perform
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {([
                ['canEditRoadmap', 'Edit roadmap'],
                ['canEditFeedback', 'Log & edit feedback'],
                ['canEditFinances', 'Record transactions'],
                ['canEditVault', 'Upload to vault'],
                ['canManageTasks', 'Manage tasks'],
                ['canManageBlockers', 'Resolve blockers'],
                ['canCreateSubgroups', 'Create channels'],
                ['canDirectMessage', 'Direct message'],
              ] as Array<[keyof UserPermissions, string]>).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePermission(key)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                    permissions[key]
                      ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border-[#C9E5DA] dark:border-[#1D5A49]'
                      : 'bg-white dark:bg-[#202020] text-[#5F5E5B] dark:text-[#B8B8B6] border-[#E7E7E4] dark:border-[#303030]'
                  }`}
                >
                  <span>{label}</span>
                  {permissions[key] && <Check className="w-3 h-3" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-all"
            >
              Send Onboarding Invitation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
