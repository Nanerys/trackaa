import React from 'react';
import { PriorityLevel } from '../types';

interface PriorityBadgeProps {
  priority: PriorityLevel;
  size?: 'sm' | 'md';
}

const priorityConfig: Record<PriorityLevel, { label: string; badgeClass: string; dotClass: string }> = {
  low: {
    label: 'Low',
    badgeClass:
      'bg-[#F7F7F5] text-[#57534E] border-[#E9E9E7] dark:bg-[#2A2A2A] dark:text-[#B8B8B6] dark:border-[#3A3A3A]',
    dotClass: 'bg-[#A8A29E]',
  },
  medium: {
    label: 'Medium',
    badgeClass:
      'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#3A2E18] dark:text-[#FCD34D] dark:border-[#5A482A]',
    dotClass: 'bg-[#D97706]',
  },
  high: {
    label: 'High',
    badgeClass:
      'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA] dark:bg-[#3A2618] dark:text-[#FDBA74] dark:border-[#5A3A24]',
    dotClass: 'bg-[#EA580C]',
  },
  critical: {
    label: 'Critical',
    badgeClass:
      'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-[#3A1D1D] dark:text-[#FCA5A5] dark:border-[#5A2A2A]',
    dotClass: 'bg-[#DC2626]',
  },
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'sm' }) => {
  const config = priorityConfig[priority] || priorityConfig.medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.badgeClass} ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span className={`w-1 h-1 rounded-full ${config.dotClass}`} />
      {config.label}
    </span>
  );
};
