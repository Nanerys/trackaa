import React, { useState, useRef, useEffect } from 'react';
import { StartupStage } from '../types';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Beaker,
  Hammer,
  Rocket,
  TrendingUp,
  Award,
  ChevronDown,
  Layers,
  Coins,
  Building,
} from 'lucide-react';

interface StageBadgeProps {
  startupId?: string;
  stage: StartupStage;
  size?: 'sm' | 'md';
  interactive?: boolean;
  alignRight?: boolean;
}

const NAVY_BADGE = 'bg-[#EAF0F8] text-[#2F4D7A] border-[#CBD6E6] dark:bg-[#1B2B45] dark:text-[#A8C0E0] dark:border-[#2B4368]';
const EMERALD_BADGE = 'bg-[#EAF4F0] text-[#047857] border-[#C9E5DA] dark:bg-[#123B31] dark:text-[#6EE7B7] dark:border-[#1D5A49]';
const NEUTRAL_BADGE = 'bg-[#F1F1EF] text-[#37352F] dark:text-[#D4D4D2] border-[#D6D5D1] dark:bg-[#2A2A2A] dark:text-[#D4D4D2] dark:border-[#3D3D3D]';

export const stageConfig: Record<
  StartupStage,
  {
    label: string;
    icon: any;
    badgeClass: string;
    dotClass: string;
  }
> = {
  idea: {
    label: 'Idea Stage',
    icon: Sparkles,
    badgeClass: NAVY_BADGE,
    dotClass: 'bg-[#2F4D7A]',
  },
  validation: {
    label: 'Problem Validation',
    icon: Layers,
    badgeClass: NAVY_BADGE,
    dotClass: 'bg-[#1E3A8A]',
  },
  building: {
    label: 'Building MVP',
    icon: Hammer,
    badgeClass: NEUTRAL_BADGE,
    dotClass: 'bg-[#57534E]',
  },
  beta: {
    label: 'Private Beta',
    icon: Beaker,
    badgeClass: NAVY_BADGE,
    dotClass: 'bg-[#3B5A8C]',
  },
  public_beta: {
    label: 'Public Beta',
    icon: Beaker,
    badgeClass: NAVY_BADGE,
    dotClass: 'bg-[#1D4ED8]',
  },
  launched: {
    label: 'Launched & Live',
    icon: Rocket,
    badgeClass: EMERALD_BADGE,
    dotClass: 'bg-[#047857]',
  },
  seed: {
    label: 'Seed Stage',
    icon: Coins,
    badgeClass: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] dark:bg-[#3A2E18] dark:text-[#FCD34D] dark:border-[#5A482A]',
    dotClass: 'bg-[#B45309]',
  },
  series_a: {
    label: 'Series A',
    icon: TrendingUp,
    badgeClass: EMERALD_BADGE,
    dotClass: 'bg-[#047857]',
  },
  series_b: {
    label: 'Series B',
    icon: Award,
    badgeClass: EMERALD_BADGE,
    dotClass: 'bg-[#065F46]',
  },
  series_c: {
    label: 'Series C',
    icon: Building,
    badgeClass: NEUTRAL_BADGE,
    dotClass: 'bg-[#37352F]',
  },
  series_d: {
    label: 'Series D+',
    icon: Building,
    badgeClass: NEUTRAL_BADGE,
    dotClass: 'bg-[#0F1E36]',
  },
};

export const StageBadge: React.FC<StageBadgeProps> = ({
  startupId,
  stage,
  size = 'sm',
  interactive = true,
  alignRight = false,
}) => {
  const { updateStartupStage } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const config = stageConfig[stage] || stageConfig.idea;
  const Icon = config.icon;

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

  const handleSelect = (newStage: StartupStage, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (startupId) {
      updateStartupStage(startupId, newStage);
    }
    setIsOpen(false);
  };

  const toggleDropdown = (e: React.MouseEvent) => {
    if (!interactive || !startupId) return;
    e.stopPropagation();
    e.preventDefault();
    setIsOpen(prev => !prev);
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        disabled={!interactive || !startupId}
        title={interactive && startupId ? 'Click to change venture stage' : undefined}
        className={`inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors ${config.badgeClass} ${
          size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
        } ${
          interactive && startupId
            ? 'cursor-pointer hover:opacity-80'
            : 'cursor-default'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
        <span className="font-medium">{config.label}</span>
        {interactive && startupId && (
          <ChevronDown
            className={`w-3 h-3 opacity-60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        )}
      </button>

      {isOpen && (
        <div className={`absolute ${alignRight ? 'left-0 lg:left-auto lg:right-0' : 'left-0'} mt-2 w-64 glass-dropdown rounded-lg p-1.5 z-50 animate-slide-up max-h-72 overflow-y-auto`}>
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#5F5E5B] dark:text-[#B8B8B6] border-b border-[#E7E7E4] dark:border-[#303030] mb-1">
            Startup lifecycle stage
          </div>

          <div className="space-y-0.5">
            {(Object.keys(stageConfig) as StartupStage[]).map(key => {
              const item = stageConfig[key];
              const ItemIcon = item.icon;
              const isSelected = key === stage;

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
                  <ItemIcon className="w-3.5 h-3.5 flex-shrink-0 text-[#5F5E5B] dark:text-[#B8B8B6]" />
                  <span className={`w-1.5 h-1.5 rounded-full ${item.dotClass}`} />
                  <span className="flex-1">{item.label}</span>
                  {isSelected && <span className="text-[10px] text-[#5F5E5B] dark:text-[#B8B8B6]">Current</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
