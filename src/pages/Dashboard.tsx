import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { StartupStage } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { StageBadge } from '../components/StageBadge';
import { NewStartupModal } from '../components/NewStartupModal';
import {
  Plus,
  Search,
  AlertOctagon,
  Calendar,
  Flame,
  ArrowUpRight,
  TrendingUp,
  Layers,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    startups,
    setCurrentStartupId,
    getStartupProgress,
    getActiveBlockerCount,
    getEstimatedRunwayMonths,
    profiles,
  } = useApp();

  const navigate = useNavigate();
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewStartupOpen, setIsNewStartupOpen] = useState(false);

  const filteredStartups = startups.filter(s => {
    const matchesStage = stageFilter === 'all' || s.stage === stageFilter;
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStage && matchesSearch;
  });

  const handleCardClick = (id: string) => {
    setCurrentStartupId(id);
    navigate(`/startups/${id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in relative">
      {/* Page Title & Action Bar with Abstract Pop Art Accents */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              My startups
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F1F1EF] dark:bg-[#2A2A2A] text-[#787774] dark:text-[#9B9B9B]">
              {startups.length} ventures
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsNewStartupOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Launch new startup</span>
          </button>
        </div>
      </div>

      {/* Filter Ribbon: Search + Apple Segmented Stage Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-6">
        {/* Apple Segmented Stage Pills */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-black/5 dark:bg-white/5 border border-[#E9E9E7] dark:border-[#2F2F2F] overflow-x-auto">
          {[
            { id: 'all', label: 'All Stages' },
            { id: 'idea', label: 'Idea' },
            { id: 'validation', label: 'Validation' },
            { id: 'building', label: 'Building MVP' },
            { id: 'beta', label: 'Beta' },
            { id: 'series_a', label: 'Series A' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStageFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                stageFilter === tab.id
                  ? 'bg-[#191919] text-white dark:bg-white dark:text-[#191919]'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <input
            type="text"
            placeholder="Search startups..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-trackaa-green/40"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
        </div>
      </div>

      {/* Startup Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStartups.map(startup => {
          const progress = getStartupProgress(startup.id);
          const activeBlockers = getActiveBlockerCount(startup.id);
          const runway = getEstimatedRunwayMonths(startup.id);

          return (
            <div
              key={startup.id}
              onClick={() => handleCardClick(startup.id)}
              className="group relative rounded-xl glass-panel p-6 hover:border-[#D4D4D2] dark:hover:border-[#3A3A3A] transition-colors cursor-pointer flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Top: Logo + Dynamic Gradient Status Ladder Badge */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    {startup.logo_url ? (
                      <img
                        src={startup.logo_url}
                        alt={startup.name}
                        className="w-11 h-11 rounded-2xl object-cover ring-1 ring-black/5 dark:ring-white/10 shadow-sm"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] font-semibold text-base flex items-center justify-center border border-[#C9E5DA] dark:border-[#1D5A49]">
                        {startup.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-trackaa-green transition-colors flex items-center gap-1.5">
                        <span>{startup.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <StageBadge startupId={startup.id} stage={startup.stage} size="sm" />
                      </div>
                    </div>
                  </div>

                  {/* Interactive Status Ladder Badge dropdown directly on card */}
                  <div onClick={e => e.stopPropagation()}>
                    <StatusBadge startupId={startup.id} status={startup.status} size="sm" />
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-5">
                  {startup.description}
                </p>

                {/* Task Execution Progress Bar */}
                <div className="mb-5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Execution Velocity</span>
                    <span className="font-mono font-bold text-trackaa-green">{progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                    <div
                      style={{ width: `${progress}%` }}
                      className="h-full rounded-full bg-[#047857] transition-all duration-500"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Quick Metric Chips */}
              <div className="pt-4 border-t border-black/5 dark:border-white/10 grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <AlertOctagon className="w-3.5 h-3.5" />
                    <span>Blockers</span>
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      activeBlockers > 0 ? 'text-rose-500' : 'text-emerald-500'
                    }`}
                  >
                    {activeBlockers}
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>Runway</span>
                  </span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {runway} mo
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for Creating New Startup */}
      <NewStartupModal isOpen={isNewStartupOpen} onClose={() => setIsNewStartupOpen(false)} />
    </div>
  );
};
