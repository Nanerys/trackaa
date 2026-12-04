import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { StageBadge } from '../components/StageBadge';
import { NewStartupModal } from '../components/NewStartupModal';
import { Plus, Search, Filter, Check, AlertOctagon, Flame, ArrowUpRight } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    startups,
    setCurrentStartupId,
    getStartupProgress,
    getActiveBlockerCount,
    getEstimatedRunwayMonths,
    currentUser,
  } = useApp();

  const navigate = useNavigate();
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isNewStartupOpen, setIsNewStartupOpen] = useState(false);

  const memberStartups = startups.filter(
    s => !currentUser.startup_ids || currentUser.startup_ids.includes(s.id)
  );
  const filteredStartups = memberStartups.filter(s => {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 animate-fade-in">
      {/* Page title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#191919] dark:text-white">
            My startups
          </h1>
          <p className="mt-1 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">All your startups live here</p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewStartupOpen(true)}
          className="btn-press inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
        >
          <Plus className="w-4 h-4 stroke-[2.25]" />
          <span>Launch new startup</span>
        </button>
      </div>

      {/* Search + stage filter */}
      <div className="flex items-center justify-end gap-2 mb-6">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsFilterOpen(prev => !prev)}
            aria-label="Filter by stage"
            aria-expanded={isFilterOpen}
            className={`btn-press w-9 h-9 inline-flex items-center justify-center rounded-lg border transition-colors ${
              stageFilter !== 'all'
                ? 'bg-[#0F1E36] text-white border-[#0F1E36] dark:bg-[#A8C0E0] dark:text-[#0F1E36] dark:border-[#A8C0E0]'
                : 'glass-pill text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
            }`}
          >
            <Filter className="w-4 h-4" />
          </button>

          {isFilterOpen && (
            <div className="absolute right-0 mt-2 w-48 glass-dropdown p-1.5 z-30 animate-slide-up">
              <div className="eyebrow px-2.5 py-1.5 border-b border-[#E7E7E4] dark:border-[#303030] mb-1">
                Filter by stage
              </div>
              {[
                { id: 'all', label: 'All stages' },
                { id: 'idea', label: 'Idea' },
                { id: 'validation', label: 'Validation' },
                { id: 'building', label: 'Building MVP' },
                { id: 'beta', label: 'Beta' },
                { id: 'series_a', label: 'Series A' },
              ].map(option => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setStageFilter(option.id);
                    setIsFilterOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left text-xs transition-colors ${
                    stageFilter === option.id
                      ? 'bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#0F1E36] dark:text-[#A8C0E0] font-semibold'
                      : 'text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
                  }`}
                >
                  <span>{option.label}</span>
                  {stageFilter === option.id && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search startups..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="field w-full pl-8 pr-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* Startup cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredStartups.map(startup => {
          const progress = getStartupProgress(startup.id);
          const activeBlockers = getActiveBlockerCount(startup.id);
          const runway = getEstimatedRunwayMonths(startup.id);

          return (
            <div
              key={startup.id}
              onClick={() => handleCardClick(startup.id)}
              className="glass-panel lift group p-5 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {startup.logo_url ? (
                      <img
                        src={startup.logo_url}
                        alt={startup.name}
                        className="w-11 h-11 rounded-xl object-cover ring-1 ring-[#E7E7E4] dark:ring-white/10"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] font-semibold text-base flex items-center justify-center border border-[#C9E5DA] dark:border-[#1D5A49]">
                        {startup.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-[#191919] dark:text-white flex items-center gap-1.5 group-hover:text-[#047857] dark:group-hover:text-[#6EE7B7]">
                        <span className="truncate">{startup.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#047857] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </h3>
                    </div>
                  </div>

                  <div onClick={e => e.stopPropagation()} className="flex-shrink-0">
                    <StageBadge startupId={startup.id} stage={startup.stage} size="sm" alignRight />
                  </div>
                </div>

                <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] line-clamp-2 leading-relaxed mb-5 min-h-[34px]">
                  {startup.description}
                </p>

                <div className="mb-5">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-medium text-[#37352F] dark:text-[#D4D4D2]">Execution velocity</span>
                    <span className="metric font-semibold text-[#047857] dark:text-[#34D399]">{progress}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#EDEDEB] dark:bg-[#333333] overflow-hidden">
                    <div
                      style={{ width: `${progress}%` }}
                      className="h-full rounded-full bg-[#047857] transition-[width] duration-500 ease-apple"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7E7E4] dark:border-[#303030] grid grid-cols-2 gap-2">
                <div className="inset px-2.5 py-2 flex items-center justify-between">
                  <span className="text-[#5F5E5B] dark:text-[#B8B8B6] flex items-center gap-1.5 text-[11px]">
                    <AlertOctagon className="w-3.5 h-3.5" />
                    <span>Blockers</span>
                  </span>
                  <span
                    className={`metric text-xs font-semibold ${
                      activeBlockers > 0 ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : 'text-[#047857] dark:text-[#34D399]'
                    }`}
                  >
                    {activeBlockers}
                  </span>
                </div>

                <div className="inset px-2.5 py-2 flex items-center justify-between">
                  <span className="text-[#5F5E5B] dark:text-[#B8B8B6] flex items-center gap-1.5 text-[11px]">
                    <Flame className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FCD34D]" />
                    <span>Runway</span>
                  </span>
                  <span className="metric text-xs font-semibold text-[#0F1E36] dark:text-[#A8C0E0]">
                    {runway} mo
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <NewStartupModal isOpen={isNewStartupOpen} onClose={() => setIsNewStartupOpen(false)} />
    </div>
  );
};
