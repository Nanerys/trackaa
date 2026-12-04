import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Profile, UserPermissions } from '../types';
import { X, UserCog, Check } from 'lucide-react';

interface EditMemberModalProps {
  member: Profile | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditMemberModal: React.FC<EditMemberModalProps> = ({ member, isOpen, onClose }) => {
  const { updateMember, startups } = useApp();
  const [fullName, setFullName] = useState(member?.full_name || '');
  const [email, setEmail] = useState(member?.email || '');
  const [role, setRole] = useState(member?.role || '');
  const [department, setDepartment] = useState(member?.department || '');
  const [startupIds, setStartupIds] = useState<string[]>(member?.startup_ids || []);
  const [permissions, setPermissions] = useState<UserPermissions>(member?.permissions || ({} as UserPermissions));

  if (!isOpen || !member) return null;

  const toggleStartup = (id: string) =>
    setStartupIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const togglePermission = (key: keyof UserPermissions) =>
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    updateMember(member.id, {
      full_name: fullName.trim(),
      email: email.trim(),
      role: role.trim(),
      department: department.trim(),
      startup_ids: startupIds,
      permissions,
    });
    onClose();
  };

  const actions: Array<[keyof UserPermissions, string]> = [
    ['canManageTasks', 'Manage tasks'],
    ['canManageBlockers', 'Resolve blockers'],
    ['canEditRoadmap', 'Edit roadmap'],
    ['canEditFeedback', 'Log feedback'],
    ['canEditFinances', 'Record finance'],
    ['canEditVault', 'Manage assets'],
    ['canCreateSubgroups', 'Create channels'],
    ['canDirectMessage', 'Direct message'],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
      <div className="relative w-full max-w-lg glass-dropdown p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg navy-soft text-[#2F4D7A] dark:text-[#A8C0E0] flex items-center justify-center">
              <UserCog className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-[#191919] dark:text-white">Edit member</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[#5F5E5B] hover:text-[#191919]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Full name</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Role</label>
              <input value={role} onChange={e => setRole(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Department</label>
              <input value={department} onChange={e => setDepartment(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
              Startups they belong to
            </span>
            <div className="flex flex-wrap gap-1.5">
              {startups.map(startup => (
                <button
                  key={startup.id}
                  type="button"
                  onClick={() => toggleStartup(startup.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                    startupIds.includes(startup.id)
                      ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                      : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                  }`}
                >
                  {startup.name}
                  {startupIds.includes(startup.id) && <Check className="w-3 h-3" />}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[10px] text-[#7A7976]">
              Members can only see startups they were invited to. Adding one here acts as a new invite.
            </p>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
              Actions they can perform
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {actions.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePermission(key)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-medium ${
                    permissions[key]
                      ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border-[#C9E5DA]'
                      : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                  }`}
                >
                  <span>{label}</span>
                  {permissions[key] && <Check className="w-3 h-3" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
            <button type="button" onClick={onClose} className="px-3.5 py-1.5 text-xs text-[#5F5E5B] hover:text-[#191919]">Cancel</button>
            <button type="submit" className="btn-press px-4 py-1.5 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};
