import React, { useState, useRef, useEffect } from 'react';
import { StatusLadderRung, StartupStatus } from '../types';
import { useApp } from '../context/AppContext';
import { ChevronDown, TrendingUp, AlertTriangle, CheckCircle2, Zap, Flame, ShieldAlert } from 'lucide-react';

interface StatusBadgeProps {
  startupId: string;
  status: StartupStatus;
  size?: 'sm' | 'md';
  interactive?: boolean;
}

// Quiet, tinted ladder rungs — from struggling to exceeding expectations
export const statusLadderConfig: Record<
  StatusLadderRung,
  {
    rung: number;
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
    dotClass: string;
    icon: any;
  }
> = {
  behind: {
    rung: 1,
    label: 'Struggling / Behind Schedule',
    shortLabel: 'Behind',
    description: 'Impediments blocking momentum',
    badgeClass:
      'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-[#3A1D1D] dark:text-[#FCA5A5] dark:border-[#5A2A2A]',
    dotClass: 'bg-[#DC2626]',
    icon: ShieldAlert,
  },
  friction: {
    rung: 2,
    label: 'Needs Attention / Friction',
    shortLabel: 'Friction',
    description: 'Bottlenecks identified; resolving',
    badgeClass:
      'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#3A2E18] dark:text-[#FCD34D] dark:border-[#5A482A]',
    dotClass: 'bg-[#D97706]',
    icon: AlertTriangle,
  },
  on_track: {
    rung: 3,
    label: 'On Track / Steady',
    shortLabel: 'On track',
    description: 'Meeting weekly targets consistently',
    badgeClass:
      'bg-[#EAF0F8] text-[#2F4D7A] border-[#CBD6E6] dark:bg-[#1B2B45] dark:text-[#A8C0E0] dark:border-[#2B4368]',
    dotClass: 'bg-[#2F4D7A]',
    icon: CheckCircle2,
  },
  velocity: {
    rung: 4,
    label: 'Gaining Velocity',
    shortLabel: 'Velocity',
    description: 'High throughput across sprints',
    badgeClass:
      'bg-[#EAF4F0] text-[#047857] border-[#C9E5DA] dark:bg-[#123B31] dark:text-[#6EE7B7] dark:border-[#1D5A49]',
    dotClass: 'bg-[#047857]',
    icon: Zap,
  },
  exceeding: {
    rung: 5,
    label: 'Exceeding Expectations',
    shortLabel: 'Exceeding',
    description: 'Surpassing KPIs and roadmap gates',
    badgeClass:
      'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-[#0F3A2C] dark:text-[#6EE7B7] dark:border-[#1D5A49]',
    dotClass: 'bg-[#059669]',
    icon: Flame,
  },
};

// Normalize legacy statuses to ladder
const normalizeStatus = (status: StartupStatus): StatusLadderRung => {
  if (status in statusLadderConfig) return status as StatusLadderRung;
  if (status === 'blocked') return 'behind';
  if (status === 'not-started') return 'friction';
  if (status === 'in-progress') return 'on_track';
  if (status === 'complete') return 'exceeding';
  return 'velocity';
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  startupId,
  status,
  size = 'md',
  interactive = true,
}) => {
  const { quickUpdateStatus, currentUser } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const canEdit = interactive && Boolean(currentUser.permissions?.canManageStartupSettings);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const rungKey = normalizeStatus(status);
  const current = statusLadderConfig[rungKey];
  const Icon = current.icon;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelect = (newRung: StatusLadderRung, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    quickUpdateStatus(startupId, newRung);
    setIsOpen(false);
  };

  const toggleDropdown = (e: React.MouseEvent) => {
    if (!canEdit) return;
    e.stopPropagation();
    e.preventDefault();
    setIsOpen(prev => !prev);
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        disabled={!canEdit}
        title={canEdit ? 'Click to adjust the momentum ladder' : undefined}
        className={`inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors ${current.badgeClass} ${
          size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
        } ${canEdit ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${current.dotClass}`} />
        <span className="font-medium">{current.shortLabel}</span>
        {canEdit && (
          <ChevronDown
            className={`w-3 h-3 opacity-60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-72 glass-dropdown rounded-lg p-1.5 z-50 animate-slide-up">
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#5F5E5B] dark:text-[#B8B8B6] border-b border-[#E7E7E4] dark:border-[#303030] mb-1 flex items-center justify-between">
            <span>Momentum ladder</span>
            <span className="text-[10px] normal-case text-[#047857] dark:text-[#6EE7B7]">Admin adjustable</span>
          </div>

          <div className="space-y-0.5">
            {(Object.keys(statusLadderConfig) as StatusLadderRung[]).map(key => {
              const rungItem = statusLadderConfig[key];
              const RungIcon = rungItem.icon;
              const isSelected = key === rungKey;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={e => handleSelect(key, e)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#F1F1EF] dark:bg-[#2A2A2A] text-[#191919] dark:text-white font-medium'
                      : 'text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
                  }`}
                >
                  <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 text-[#5F5E5B] dark:text-[#B8B8B6]">
                    <RungIcon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${rungItem.dotClass}`} />
                      <span>{rungItem.label}</span>
                    </div>
                    <div className="text-[10px] truncate text-[#5F5E5B] dark:text-[#B8B8B6]">{rungItem.description}</div>
                  </div>
                  {isSelected && <span className="text-[10px] text-[#5F5E5B] dark:text-[#B8B8B6]">Rung {rungItem.rung}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
