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
}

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
    badgeClass:
      'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE] dark:bg-[#2A2340] dark:text-[#C4B5FD] dark:border-[#3D3358]',
    dotClass: 'bg-[#7C3AED]',
  },
  validation: {
    label: 'Problem Validation',
    icon: Layers,
    badgeClass:
      'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE] dark:bg-[#2A2340] dark:text-[#C4B5FD] dark:border-[#3D3358]',
    dotClass: 'bg-[#8B5CF6]',
  },
  building: {
    label: 'Building MVP',
    icon: Hammer,
    badgeClass:
      'bg-[#ECFEFF] text-[#0E7490] border-[#A5F3FC] dark:bg-[#163038] dark:text-[#67E8F9] dark:border-[#23505C]',
    dotClass: 'bg-[#0891B2]',
  },
  beta: {
    label: 'Private Beta',
    icon: Beaker,
    badgeClass:
      'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-[#1B2A44] dark:text-[#93C5FD] dark:border-[#2B4368]',
    dotClass: 'bg-[#2563EB]',
  },
  public_beta: {
    label: 'Public Beta',
    icon: Beaker,
    badgeClass:
      'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-[#1B2A44] dark:text-[#93C5FD] dark:border-[#2B4368]',
    dotClass: 'bg-[#3B82F6]',
  },
  launched: {
    label: 'Launched & Live',
    icon: Rocket,
    badgeClass:
      'bg-[#EAF4F0] text-[#047857] border-[#C9E5DA] dark:bg-[#123B31] dark:text-[#6EE7B7] dark:border-[#1D5A49]',
    dotClass: 'bg-[#047857]',
  },
  seed: {
    label: 'Seed Stage',
    icon: Coins,
    badgeClass:
      'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#3A2E18] dark:text-[#FCD34D] dark:border-[#5A482A]',
    dotClass: 'bg-[#D97706]',
  },
  series_a: {
    label: 'Series A',
    icon: TrendingUp,
    badgeClass:
      'bg-[#EAF4F0] text-[#047857] border-[#C9E5DA] dark:bg-[#123B31] dark:text-[#6EE7B7] dark:border-[#1D5A49]',
    dotClass: 'bg-[#059669]',
  },
  series_b: {
    label: 'Series B',
    icon: Award,
    badgeClass:
      'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-[#1B2A44] dark:text-[#93C5FD] dark:border-[#2B4368]',
    dotClass: 'bg-[#1D4ED8]',
  },
  series_c: {
    label: 'Series C',
    icon: Building,
    badgeClass:
      'bg-[#F7F7F5] text-[#37352F] border-[#E9E9E7] dark:bg-[#2A2A2A] dark:text-[#D4D4D2] dark:border-[#3A3A3A]',
    dotClass: 'bg-[#57534E]',
  },
  series_d: {
    label: 'Series D+',
    icon: Building,
    badgeClass:
      'bg-[#F7F7F5] text-[#37352F] border-[#E9E9E7] dark:bg-[#2A2A2A] dark:text-[#D4D4D2] dark:border-[#3A3A3A]',
    dotClass: 'bg-[#191919]',
  },
};

export const StageBadge: React.FC<StageBadgeProps> = ({
  startupId,
  stage,
  size = 'sm',
  interactive = true,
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
        <div className="absolute left-0 mt-2 w-64 glass-dropdown rounded-lg p-1.5 z-50 animate-slide-up max-h-72 overflow-y-auto">
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#9B9A97] border-b border-[#E9E9E7] dark:border-[#2F2F2F] mb-1">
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
                  <ItemIcon className="w-3.5 h-3.5 flex-shrink-0 text-[#787774] dark:text-[#9B9B9B]" />
                  <span className={`w-1.5 h-1.5 rounded-full ${item.dotClass}`} />
                  <span className="flex-1">{item.label}</span>
                  {isSelected && <span className="text-[10px] text-[#9B9A97]">Current</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
