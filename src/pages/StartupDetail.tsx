import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PriorityBadge } from '../components/PriorityBadge';
import { StageBadge } from '../components/StageBadge';
import { NewTaskModal } from '../components/NewTaskModal';
import { EditTaskModal } from '../components/EditTaskModal';
import { NewBlockerModal } from '../components/NewBlockerModal';
import { NewMilestoneModal } from '../components/NewMilestoneModal';
import { NewInteractionModal } from '../components/NewInteractionModal';
import { NewAssetModal } from '../components/NewAssetModal';
import { EditAssetModal } from '../components/EditAssetModal';
import { EditMemberModal } from '../components/EditMemberModal';
import { EditInteractionModal } from '../components/EditInteractionModal';
import { CalendarModal } from '../components/CalendarModal';
import { PortalMenu } from '../components/PortalMenu';
import { NewFinanceModal } from '../components/NewFinanceModal';
import { InviteMemberModal } from '../components/InviteMemberModal';
import { StartupSettingsModal } from '../components/StartupSettingsModal';
import { AddStatusReportModal } from '../components/AddStatusReportModal';
import { AssetCategory, Task, RoadmapMilestone, RoadmapItem, StartupAsset, StatusReport, UserPermissions, Profile, CustomerInteraction } from '../types';
import {
  ArrowLeft,
  CheckCircle2,
  AlertOctagon,
  Calendar,
  DollarSign,
  TrendingUp,
  FolderLock,
  MessageSquare,
  Users,
  Flag,
  Globe,
  Plus,
  Trash2,
  Check,
  Download,
  ExternalLink,
  Search,
  Filter,
  FileText,
  Clock,
  Flame,
  BarChart3,
  Tag,
  Paperclip,
  CheckSquare,
  Shield,
  UserPlus,
  Lock,
  Settings,
  StickyNote,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Pencil,
  MoreHorizontal,
  GripVertical,
  X,
  LayoutGrid,
  List as ListIcon,
  CalendarDays,
  Sparkles,
  Edit2,
  Target,
  CheckCheck,
  AlertCircle,
} from 'lucide-react';

export const StartupDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    startups,
    tasks,
    toggleTask,
    deleteTask,
    moveTask,
    taskColumns,
    addTaskColumn,
    renameTaskColumn,
    deleteTaskColumn,
    blockers,
    resolveBlocker,
    deleteBlocker,
    milestones,
    updateMilestoneStatus,
    toggleMilestoneCondition,
    addMilestoneCondition,
    deleteMilestone,
    roadmapItems,
    addRoadmapItem,
    updateRoadmapItem,
    deleteRoadmapItem,
    interactions,
    deleteInteraction,
    assets,
    deleteAsset,
    finances,
    deleteFinance,
    statusReports,
    updateStatusReport,
    deleteStatusReport,
    profiles,
    currentUser,
    setCurrentStartupId,
    getTotalCapitalIn,
    getTotalExpenses,
    getNetCash,
    getEstimatedRunwayMonths,
    getMonthlyBurnRate,
    getStartupProgress,
    getActiveBlockerCount,
    calendarEvents,
    addCalendarEvent,
    deleteCalendarEvent,
  } = useApp();

  const startup = startups.find(s => s.id === id) || startups[0];

  // Active tab state
  const [activeTab, setActiveTab] = useState<
    'overview' | 'tasks' | 'blockers' | 'roadmap' | 'interactions' | 'assets' | 'finances' | 'comms_team'
  >('overview');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEditTaskModalOpen, setIsEditTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isBlockerModalOpen, setIsBlockerModalOpen] = useState(false);
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [isInteractionModalOpen, setIsInteractionModalOpen] = useState(false);
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [isEditAssetOpen, setIsEditAssetOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<StartupAsset | null>(null);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Profile | null>(null);
  const [editingInteraction, setEditingInteraction] = useState<CustomerInteraction | null>(null);
  const [isEditInteractionOpen, setIsEditInteractionOpen] = useState(false);
  const [feedbackMenu, setFeedbackMenu] = useState<{ anchor: HTMLElement; item: CustomerInteraction } | null>(null);
  const [isFinanceModalOpen, setIsFinanceModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isStatusReportModalOpen, setIsStatusReportModalOpen] = useState(false);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [editReportContent, setEditReportContent] = useState('');
  const [editReportColor, setEditReportColor] = useState('#F59E0B');
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarTitle, setCalendarTitle] = useState('');
  const [calendarDate, setCalendarDate] = useState(new Date().toISOString().split('T')[0]);
  const [calendarTime, setCalendarTime] = useState('');
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAddMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setIsAddMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsAddMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isAddMenuOpen]);

  // Tasks: team vs personal Kanban
  const [taskScope, setTaskScope] = useState<'team' | 'personal'>('team');
  const [activeColumnId, setActiveColumnId] = useState('now');
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const [renamingColumnId, setRenamingColumnId] = useState<string | null>(null);
  const [columnNameDraft, setColumnNameDraft] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);

  // Feedback manager
  const [expandedInteractionId, setExpandedInteractionId] = useState<string | null>(null);
  const [feedbackSearch, setFeedbackSearch] = useState('');
  const [feedbackFilter, setFeedbackFilter] = useState('all');
  const [isFeedbackFilterOpen, setIsFeedbackFilterOpen] = useState(false);

  // Roadmap
  const [roadmapView, setRoadmapView] = useState<'calendar' | 'list'>('calendar');
  const [selectedRoadmapItemId, setSelectedRoadmapItemId] = useState<string | null>(null);
  const [roadmapMenu, setRoadmapMenu] = useState<{ anchor: HTMLElement; item: RoadmapItem } | null>(null);
  const [editingRoadmapItemId, setEditingRoadmapItemId] = useState<string | null>(null);
  const [isRoadmapItemModalOpen, setIsRoadmapItemModalOpen] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');
  const [newItemColor, setNewItemColor] = useState('#047857');
  const [newItemStart, setNewItemStart] = useState(new Date().toISOString().split('T')[0]);
  const [newItemEnd, setNewItemEnd] = useState('');
  const [newItemMilestones, setNewItemMilestones] = useState<
    Array<{ title: string; start_date: string; end_date: string }>
  >([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  // Milestone view options
  const [milestoneViewMode, setMilestoneViewMode] = useState<'visual' | 'list' | 'calendar'>('visual');
  const [expandedMilestones, setExpandedMilestones] = useState<Record<string, boolean>>({});
  const [newConditionInputs, setNewConditionInputs] = useState<Record<string, string>>({});

  // Blocker resolution input state
  const [resolvingBlockerId, setResolvingBlockerId] = useState<string | null>(null);
  const [resolutionText, setResolutionText] = useState('');
  const [blockerSearch, setBlockerSearch] = useState('');
  const [blockerFilter, setBlockerFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [blockerView, setBlockerView] = useState<'cards' | 'list'>('cards');
  const [expandedBlockers, setExpandedBlockers] = useState<Record<string, boolean>>({});

  // Asset filtering
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<string>('all');
  const [assetSearch, setAssetSearch] = useState('');

  if (!startup) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold">Startup not found</h2>
        <Link to="/dashboard" className="text-[#047857] dark:text-[#34D399] text-xs font-semibold mt-2 inline-block">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // Permissions check for current user
  const permissions: UserPermissions = currentUser.permissions || {
    canViewRoadmap: true,
    canEditRoadmap: true,
    canViewFeedback: true,
    canEditFeedback: true,
    canViewFinances: true,
    canEditFinances: true,
    canViewVault: true,
    canEditVault: true,
    canManageTasks: true,
    canManageBlockers: true,
    canCreateSubgroups: true,
    canDirectMessage: true,
  };

  const canManageSettings =
    currentUser.is_admin ||
    (startup.settings_access_user_ids && startup.settings_access_user_ids.includes(currentUser.id)) ||
    currentUser.permissions?.canManageStartupSettings;

  // Filtered entity sets for this startup
  const startupTasks = tasks.filter(t => t.project_id === startup.id);
  const startupBlockers = blockers.filter(b => b.project_id === startup.id);
  const filteredBlockers = startupBlockers.filter(b => {
    const matchesSearch = b.description.toLowerCase().includes(blockerSearch.toLowerCase());
    const matchesFilter =
      blockerFilter === 'all' ||
      (blockerFilter === 'open' && !b.resolved) ||
      (blockerFilter === 'resolved' && b.resolved);
    return matchesSearch && matchesFilter;
  });
  const startupMilestones = milestones.filter(m => m.project_id === startup.id);
  const startupInteractions = interactions.filter(i => i.project_id === startup.id);
  const startupAssets = assets.filter(a => a.project_id === startup.id);
  const startupFinances = finances.filter(f => f.project_id === startup.id);
  const startupEvents = calendarEvents
    .filter(e => e.project_id === startup.id)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
  const startupProfiles = profiles.filter(
    p => !p.startup_ids || p.startup_ids.includes(startup.id)
  );
  const startupStatusReports = statusReports.filter(r => r.startup_id === startup.id);

  // Date Grouping for Tasks
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = startupTasks.filter(t => t.due_date === todayStr);
  const overdueTasks = startupTasks.filter(t => t.due_date < todayStr && !t.completed);
  const upcomingTasks = startupTasks.filter(t => t.due_date > todayStr || (t.due_date < todayStr && t.completed));

  // Kanban: shared team board vs the signed-in founder's personal to-dos
  const visibleTasks = startupTasks.filter(t => (t.visibility || 'team') === taskScope);
  const sortedColumns = [...taskColumns].sort((a, b) => a.order - b.order);
  const columnForTask = (t: Task) =>
    t.column_id && taskColumns.some(c => c.id === t.column_id)
      ? t.column_id
      : t.due_date <= todayStr
      ? 'now'
      : t.due_date <= new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
      ? 'next'
      : 'later';

  // Feedback manager filtering
  const feedbackTypes = [...new Set(startupInteractions.map(i => i.interaction_type))];
  const filteredInteractions = startupInteractions.filter(i => {
    const matchesSearch = [i.customer_name, i.customer_role, i.client_notes, i.handler_report]
      .join(' ')
      .toLowerCase()
      .includes(feedbackSearch.toLowerCase());
    const matchesType = feedbackFilter === 'all' || i.interaction_type === feedbackFilter;
    return matchesSearch && matchesType;
  });

  // Gantt roadmap
  const startupRoadmapItems = roadmapItems.filter(i => i.project_id === startup.id);
  const selectedRoadmapItem =
    startupRoadmapItems.find(i => i.id === selectedRoadmapItemId) || startupRoadmapItems[0];
  const selectedItemMilestones = milestones.filter(m => m.item_id === selectedRoadmapItem?.id);
  // Calendar timeline derives its range from the actual items
  const sortedRoadmapItems = [...startupRoadmapItems].sort((a, b) =>
    a.start_date.localeCompare(b.start_date)
  );
  const earliest = sortedRoadmapItems.length
    ? Math.min(...sortedRoadmapItems.map(i => new Date(i.start_date).getTime()))
    : Date.now() - 14 * 86400000;
  const latest = sortedRoadmapItems.length
    ? Math.max(...sortedRoadmapItems.map(i => new Date(i.end_date).getTime()))
    : Date.now() + 45 * 86400000;
  const timelineStart = earliest - 7 * 86400000;
  const timelineEnd = latest + 7 * 86400000;
  const dayWidth = 28;
  const timelineWidth = Math.max(
    760,
    (Math.ceil((timelineEnd - timelineStart) / 86400000) + 1) * dayWidth
  );
  const dayOffset = (date: string) =>
    Math.max(0, ((new Date(date).getTime() - timelineStart) / 86400000) * dayWidth);
  const barWidth = (start: string, end: string) =>
    Math.max(dayWidth, ((new Date(end).getTime() - new Date(start).getTime()) / 86400000 + 1) * dayWidth);
  const monthSegments: Array<{ label: string; left: number; width: number }> = [];
  const monthCursor = new Date(timelineStart);
  monthCursor.setDate(1);
  while (monthCursor.getTime() <= timelineEnd) {
    const next = new Date(monthCursor);
    next.setMonth(next.getMonth() + 1);
    const segStart = Math.max(monthCursor.getTime(), timelineStart);
    const segEnd = Math.min(next.getTime(), timelineEnd);
    monthSegments.push({
      label: monthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      left: ((segStart - timelineStart) / 86400000) * dayWidth,
      width: ((segEnd - segStart) / 86400000) * dayWidth,
    });
    monthCursor.setTime(next.getTime());
  }

  // Next Milestone Target comes from the roadmap workstreams and their milestones.
  // Once every milestone on a workstream is ticked, the next workstream becomes the target.
  const targetRoadmapItem =
    [...startupRoadmapItems]
      .filter(item => {
        const itemMilestones = milestones.filter(m => m.item_id === item.id);
        return itemMilestones.length > 0 && itemMilestones.some(m => m.status !== 'achieved');
      })
      .sort((a, b) => a.end_date.localeCompare(b.end_date))[0] || startupRoadmapItems[0];
  const targetMilestones = milestones.filter(m => m.item_id === targetRoadmapItem?.id);
  const completedTargetMilestones = targetMilestones.filter(m => m.status === 'achieved').length;
  const targetProgress =
    targetMilestones.length > 0
      ? Math.round((completedTargetMilestones / targetMilestones.length) * 100)
      : 0;

  let daysUntilMilestone: number | null = null;
  let isMilestoneOverdue = false;
  if (targetRoadmapItem) {
    const end = new Date(targetRoadmapItem.end_date);
    const diffTime = end.getTime() - new Date().getTime();
    daysUntilMilestone = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    isMilestoneOverdue = daysUntilMilestone < 0 && targetProgress < 100;
  }

  // Financial calculations
  const totalIn = getTotalCapitalIn(startup.id);
  const totalBurn = getTotalExpenses(startup.id);
  const netCash = getNetCash(startup.id);
  const runwayMonths = getEstimatedRunwayMonths(startup.id);
  const monthlyBurn = getMonthlyBurnRate(startup.id);
  const progress = getStartupProgress(startup.id);
  const activeBlockers = getActiveBlockerCount(startup.id);

  // Filtered Assets
  const filteredAssets = startupAssets.filter(asset => {
    const matchesCat = assetCategoryFilter === 'all' || asset.category === assetCategoryFilter;
    const matchesSearch =
      asset.title.toLowerCase().includes(assetSearch.toLowerCase()) ||
      (asset.tags && asset.tags.some(t => t.toLowerCase().includes(assetSearch.toLowerCase())));
    return matchesCat && matchesSearch;
  });

  const visibleAssets = filteredAssets.filter(
    asset =>
      asset.visible_to !== 'selected' ||
      asset.created_by === currentUser.id ||
      Boolean(asset.allowed_member_ids?.includes(currentUser.id))
  );

  const handleDownloadAsset = (asset: StartupAsset) => {
    const url = asset.file_url;
    if (!url) return;
    if (!window.confirm(`Download "${asset.title}"?`)) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = asset.title || 'download';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleInteractionAttachment = (url: string, index: number, name: string) => {
    const isFile = url.startsWith('data:');
    const message = isFile
      ? `Download attachment ${index + 1} from ${name}?`
      : `View attachment ${index + 1} from ${name}?`;
    if (!window.confirm(message)) return;
    if (isFile) {
      const link = document.createElement('a');
      link.href = url;
      link.download = `attachment-${index + 1}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleResolveSubmit = (blockerId: string) => {
    if (!resolutionText.trim()) return;
    resolveBlocker(blockerId, resolutionText.trim());
    setResolvingBlockerId(null);
    setResolutionText('');
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setIsEditTaskModalOpen(true);
  };

  const toggleMilestoneExpand = (milestoneId: string) => {
    setExpandedMilestones(prev => ({
      ...prev,
      [milestoneId]: !prev[milestoneId],
    }));
  };

  const handleAddCondition = (milestoneId: string) => {
    const text = newConditionInputs[milestoneId];
    if (!text || !text.trim()) return;
    addMilestoneCondition(milestoneId, text.trim());
    setNewConditionInputs(prev => ({ ...prev, [milestoneId]: '' }));
  };

  const handleNavigateToComms = () => {
    setCurrentStartupId(startup.id);
    navigate('/comms');
  };

  const handleEditRoadmapItem = (item: RoadmapItem) => {
    setEditingRoadmapItemId(item.id);
    setNewItemTitle(item.title);
    setNewItemDescription(item.description || '');
    setNewItemColor(item.color);
    setNewItemStart(item.start_date);
    setNewItemEnd(item.end_date);
    setNewItemMilestones([]);
    setRoadmapMenu(null);
    setIsRoadmapItemModalOpen(true);
  };

  const renderMilestonePanel = (item: RoadmapItem) => {
    const itemMilestones = milestones.filter(m => m.item_id === item.id);
    return (
      <div className="inset p-3 space-y-2 mt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#191919] dark:text-white">
            Milestones · {item.title}
          </span>
          <button
            type="button"
            onClick={() => {
              deleteRoadmapItem(item.id);
              setSelectedRoadmapItemId(null);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5] hover:underline"
          >
            <Trash2 className="w-3 h-3" />
            Delete item
          </button>
        </div>

        {item.description && (
          <p className="text-xs leading-relaxed text-[#5F5E5B] dark:text-[#B8B8B6] border-l-2 border-[#047857]/50 pl-2.5">
            {item.description}
          </p>
        )}

        {itemMilestones.length === 0 && (
          <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
            No milestones yet — add one below.
          </p>
        )}

        {itemMilestones.map(m => (
          <div
            key={m.id}
            className={`flex items-center justify-between gap-3 text-xs px-2 py-1.5 rounded-md border transition-colors ${
              m.status === 'achieved'
                ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#C9E5DA] dark:border-[#1D5A49]'
                : 'bg-white dark:bg-[#202020] border-[#047857]/30 dark:border-[#6EE7B7]/25'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              {m.status === 'achieved' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-[#6EE7B7] flex-shrink-0" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F1E36] dark:bg-[#A8C0E0] flex-shrink-0" />
              )}
              <span
                className={`truncate ${
                  m.status === 'achieved'
                    ? 'font-medium text-[#047857] dark:text-[#6EE7B7]'
                    : 'text-[#37352F] dark:text-[#D4D4D2]'
                }`}
              >
                {m.title}
              </span>
            </span>
            <span className="text-[10px] text-[#7A7976] whitespace-nowrap">{m.end_date}</span>
            <button
              type="button"
              onClick={() =>
                updateMilestoneStatus(m.id, m.status === 'achieved' ? 'planned' : 'achieved')
              }
              className="text-[10px] font-semibold text-[#047857] dark:text-[#34D399] hover:underline"
            >
              {m.status === 'achieved' ? 'Reopen' : 'Complete'}
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => setIsMilestoneModalOpen(true)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#047857] dark:text-[#34D399] hover:underline"
        >
          <Plus className="w-3 h-3" />
          Add milestone
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-fade-in">
      {/* Back button */}
      <div className="mb-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to My startups</span>
        </Link>
      </div>

      {/* Header card */}
      <div className="glass-panel p-6 sm:p-8 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Brand Identity */}
          <div className="flex items-start gap-4 sm:gap-5">
            {startup.logo_url ? (
              <img
                src={startup.logo_url}
                alt={startup.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#E7E7E4] dark:ring-white/10 shadow-md flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] font-semibold text-2xl flex items-center justify-center border border-[#C9E5DA] dark:border-[#1D5A49] flex-shrink-0">
                {startup.name.charAt(0)}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[28px] sm:text-[32px] font-semibold text-[#191919] dark:text-white tracking-[-0.03em]">
                  {startup.name}
                </h1>
              </div>

              {/* Sub-meta: target launch date & website */}
              <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                {startup.due_date && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99]" />
                    <span>Target Launch: {startup.due_date}</span>
                  </span>
                )}
                {startup.website_url && (
                  <a
                    href={startup.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[#047857] dark:text-[#34D399] hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{startup.website_url.replace('https://', '')}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right: calendar, add menu, settings, lifecycle stage */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsCalendarOpen(prev => !prev)}
                aria-label="Open venture calendar"
                aria-expanded={isCalendarOpen}
                className="btn-press w-9 h-9 inline-flex items-center justify-center rounded-lg navy-soft text-[#2F4D7A] dark:text-[#A8C0E0] border border-[#CBD6E6] dark:border-[#2B4368] relative"
                title="Events and appointments"
              >
                <CalendarDays className="w-4 h-4" />
                {startupEvents.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-0.5 rounded-full bg-[#B91C1C] text-white text-[9px] flex items-center justify-center">
                    {startupEvents.length}
                  </span>
                )}
              </button>

              {isCalendarOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-dropdown p-3 z-40 animate-slide-up">
                  <div className="flex items-center justify-between pb-2 border-b border-[#047857]/30 dark:border-[#6EE7B7]/25">
                    <div>
                      <span className="text-xs font-semibold text-[#191919] dark:text-white">
                        Calendar · {startup.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCalendarOpen(false);
                          setIsCalendarModalOpen(true);
                        }}
                        className="block mt-0.5 text-[10px] font-semibold text-[#047857] dark:text-[#34D399] hover:underline"
                      >
                        Open full calendar
                      </button>
                    </div>
                    <button type="button" onClick={() => setIsCalendarOpen(false)} aria-label="Close calendar" className="text-[#5F5E5B] hover:text-[#191919]">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="max-h-36 overflow-y-auto my-2 space-y-1.5">
                    {startupEvents.length === 0 && (
                      <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] py-2 text-center">
                        No events yet. Add one below.
                      </p>
                    )}
                    {startupEvents.map(event => (
                      <div key={event.id} className="flex items-center gap-2 text-[11px] px-2 py-1.5 rounded-md inset">
                        <span className="font-medium text-[#191919] dark:text-white truncate flex-1">{event.title}</span>
                        <span className="text-[#5F5E5B] dark:text-[#B8B8B6] whitespace-nowrap">
                          {event.event_date}{event.event_time ? ` · ${event.event_time}` : ''}
                        </span>
                        <button type="button" onClick={() => deleteCalendarEvent(event.id)} aria-label={`Delete ${event.title}`} className="text-[#7A7976] hover:text-[#B91C1C]">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25">
                    <input value={calendarTitle} onChange={e => setCalendarTitle(e.target.value)} placeholder="Event or appointment" className="field w-full px-2.5 py-1.5 text-[11px]" />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input type="date" value={calendarDate} onChange={e => setCalendarDate(e.target.value)} className="field px-2 py-1.5 text-[11px]" />
                      <input type="time" value={calendarTime} onChange={e => setCalendarTime(e.target.value)} className="field px-2 py-1.5 text-[11px]" />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!calendarTitle.trim()) return;
                        addCalendarEvent({
                          project_id: startup.id,
                          title: calendarTitle.trim(),
                          event_date: calendarDate,
                          event_time: calendarTime || undefined,
                        });
                        setCalendarTitle('');
                      }}
                      className="w-full py-1.5 rounded-md bg-[#047857] text-white text-[11px] font-semibold hover:bg-[#065F46]"
                    >
                      Add event
                    </button>
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setCalendarConnected(prev => !prev)}
                        className={`flex-1 py-1.5 rounded-md text-[10px] font-semibold border ${
                          calendarConnected
                            ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border-[#C9E5DA]'
                            : 'border-[#047857]/30 dark:border-[#6EE7B7]/25 text-[#5F5E5B] dark:text-[#B8B8B6]'
                        }`}
                      >
                        {calendarConnected ? 'Google Calendar connected' : 'Connect Google Calendar'}
                      </button>
                      <button type="button" className="px-2 py-1.5 rounded-md border border-[#047857]/30 dark:border-[#6EE7B7]/25 text-[10px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                        Other calendars
                      </button>
                    </div>
                    <p className="text-[10px] text-[#7A7976] leading-snug">
                      Events trigger the notification bell and can be referenced in tasks, blockers and messages.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div
              ref={addMenuRef}
              className="relative"
              onMouseEnter={() => setIsAddMenuOpen(true)}
            >
              <button
                type="button"
                onClick={() => setIsAddMenuOpen(true)}
                aria-label="Add task, blocker, asset or transaction"
                aria-expanded={isAddMenuOpen}
                className="btn-press w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#047857] text-white hover:bg-[#065F46]"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" />
              </button>

              {isAddMenuOpen && (
                <div className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-56 glass-dropdown p-1.5 z-30 animate-slide-up before:absolute before:-top-2 before:left-0 before:right-0 before:h-2 before:content-['']">
                  <div className="eyebrow px-2.5 py-1.5 border-b border-[#047857]/30 dark:border-[#6EE7B7]/25 mb-1">
                    Add to this venture
                  </div>
                  {[
                    {
                      label: 'Task',
                      icon: CheckSquare,
                      action: () => setIsTaskModalOpen(true),
                      allowed: permissions.canManageTasks,
                    },
                    {
                      label: 'Blocker',
                      icon: AlertOctagon,
                      action: () => setIsBlockerModalOpen(true),
                      allowed: permissions.canManageBlockers,
                    },
                    {
                      label: 'Asset',
                      icon: FolderLock,
                      action: () => setIsAssetModalOpen(true),
                      allowed: permissions.canEditVault,
                    },
                    {
                      label: 'Transaction',
                      icon: DollarSign,
                      action: () => setIsFinanceModalOpen(true),
                      allowed: permissions.canEditFinances,
                    },
                  ].filter(item => item.allowed).map(({ label, icon: Icon, action }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setIsAddMenuOpen(false);
                        action();
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#2A2A2A] transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#B8B8B6]" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {canManageSettings && (
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(true)}
                className="btn-press w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#F1F1EF] dark:bg-[#2A2A2A] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#E7E7E4] dark:hover:bg-[#333333] border border-[#047857]/30 dark:border-[#6EE7B7]/25"
                title="Startup Settings & Access Delegation"
                aria-label="Startup settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}

            <StageBadge startupId={startup.id} stage={startup.stage} size="md" alignRight />
          </div>
        </div>

        {/* Dynamic Metric Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25 text-center sm:text-left">
          <div className="p-3 rounded-2xl bg-[#F1F1EF] dark:bg-[#262626]">
            <div className="eyebrow">
              Execution Progress
            </div>
            <div className="metric text-xl font-semibold text-[#0F1E36] dark:text-[#A8C0E0] mt-0.5">
              {progress}%
            </div>
            <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
              {startupTasks.filter(t => t.completed).length}/{startupTasks.length} tasks completed
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#F1F1EF] dark:bg-[#262626]">
            <div className="eyebrow">
              Active Blockers
            </div>
            <div
              className={`metric text-xl font-semibold mt-0.5 ${
                activeBlockers > 0 ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : 'text-[#047857] dark:text-[#34D399]'
              }`}
            >
              {activeBlockers}
            </div>
            <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
              {startupBlockers.filter(b => b.resolved).length} cleared resolutions
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#F1F1EF] dark:bg-[#262626]">
            <div className="eyebrow">
              Estimated Runway
            </div>
            <div className="metric text-xl font-semibold text-[#0F1E36] dark:text-[#A8C0E0] mt-0.5">
              {runwayMonths} <span className="text-xs font-sans font-normal text-[#5F5E5B] dark:text-[#9B9B99]">Months</span>
            </div>
            <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
              Net balance: ${netCash.toLocaleString()}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#F1F1EF] dark:bg-[#262626]">
            <div className="eyebrow">
              Customer Feedback
            </div>
            <div className="metric text-xl font-semibold text-[#2F4D7A] dark:text-[#A8C0E0] mt-0.5">
              {startupInteractions.length}
            </div>
            <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">Interviews & Demos</div>
          </div>
        </div>
      </div>

      {/* Apple-style Translucent Tab Navigation */}
      <div className="segmented mx-auto w-fit max-w-full flex items-center gap-0.5 mb-6 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'tasks', label: `Tasks (${startupTasks.length})`, icon: CheckSquare },
          { id: 'blockers', label: `Blockers (${startupBlockers.length})`, icon: AlertOctagon },
          { id: 'roadmap', label: 'Roadmap', icon: Flag, restricted: !permissions.canViewRoadmap },
          { id: 'interactions', label: `Feedback (${startupInteractions.length})`, icon: MessageSquare, restricted: !permissions.canViewFeedback },
          { id: 'assets', label: `Assets Vault (${startupAssets.length})`, icon: FolderLock, restricted: !permissions.canViewVault },
          { id: 'finances', label: 'Finance', icon: DollarSign, restricted: !permissions.canViewFinances },
          { id: 'comms_team', label: 'Team', icon: MessageSquare },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`segment flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${
                isActive
                  ? 'segment-active'
                  : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : ''}`} />
              <span>{tab.label}</span>
              {tab.restricted && <Lock className="w-2.5 h-2.5 opacity-60" />}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="lg:col-span-2 space-y-6">
            {/* Startup Overview Card */}
            <div className="rounded-3xl glass-panel p-6 border border-[#047857]/30 dark:border-[#6EE7B7]/25">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-[#191919] dark:text-white uppercase tracking-wider">
                  Startup Overview
                </h3>
                {canManageSettings && (
                  <button
                    type="button"
                    onClick={() => setIsSettingsModalOpen(true)}
                    className="text-xs font-semibold text-[#047857] dark:text-[#34D399] hover:underline flex items-center gap-1"
                  >
                    <Settings className="w-3 h-3" />
                    <span>Edit in Settings</span>
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#37352F] dark:text-[#C4C4C2] leading-relaxed">
                {startup.description}
              </p>
            </div>

            {/* Next Milestone Target, driven by the roadmap */}
            {targetRoadmapItem && (
              <div className="rounded-3xl glass-panel p-6 relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#34D399] flex items-center justify-center">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F5E5B] dark:text-[#9B9B99] block">
                        Next Milestone Target
                      </span>
                      <h4 className="text-sm font-bold text-[#191919] dark:text-white">
                        {targetRoadmapItem.title}
                      </h4>
                      <span className="inline-flex items-center gap-1.5 mt-1 text-[10px] font-medium text-[#5F5E5B] dark:text-[#B8B8B6]">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: targetRoadmapItem.color }}
                        />
                        {targetRoadmapItem.start_date} to {targetRoadmapItem.end_date}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isMilestoneOverdue ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#B91C1C] text-white flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Overdue
                      </span>
                    ) : daysUntilMilestone !== null && daysUntilMilestone >= 0 ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold navy-soft text-[#0F1E36] dark:text-[#A8C0E0] border border-[#CBD6E6] dark:border-[#2B4368]">
                        {daysUntilMilestone === 0 ? 'Due Today' : `${daysUntilMilestone} days left`}
                      </span>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => setActiveTab('roadmap')}
                      className="text-xs font-semibold text-[#047857] dark:text-[#34D399] hover:underline ml-1"
                    >
                      Roadmap &rarr;
                    </button>
                  </div>
                </div>

                {targetRoadmapItem.description && (
                  <p className="text-xs text-[#37352F] dark:text-[#C4C4C2] mb-3 leading-relaxed">
                    {targetRoadmapItem.description}
                  </p>
                )}

                <div className="p-4 rounded-2xl bg-[#F1F1EF] dark:bg-[#262626] border border-[#047857]/30 dark:border-[#6EE7B7]/25 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#37352F] dark:text-[#C4C4C2]">
                      Milestone readiness ({targetProgress}%)
                    </span>
                    <span className="text-[#5F5E5B] dark:text-[#9B9B99] font-mono text-[11px]">
                      {completedTargetMilestones}/{targetMilestones.length} milestones done
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#E7E7E4] dark:bg-[#333333] overflow-hidden">
                    <div
                      className="h-full bg-[#047857] rounded-full transition-all duration-500"
                      style={{ width: `${targetProgress}%` }}
                    />
                  </div>

                  {targetMilestones.length > 0 ? (
                    <div className="pt-2 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F5E5B] dark:text-[#9B9B99] block">
                        Milestones
                      </span>
                      {targetMilestones.map(milestone => {
                        const done = milestone.status === 'achieved';
                        return (
                          <button
                            key={milestone.id}
                            type="button"
                            onClick={() =>
                              updateMilestoneStatus(milestone.id, done ? 'planned' : 'achieved')
                            }
                            className="w-full flex items-center gap-2.5 text-left group"
                          >
                            <span
                              className={`w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0 transition-all ${
                                done
                                  ? 'bg-[#047857] border-[#047857] text-white'
                                  : 'border-[#A8A29E] group-hover:border-[#047857]'
                              }`}
                            >
                              {done && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <span
                              className={`text-xs ${
                                done
                                  ? 'line-through text-[#5F5E5B] dark:text-[#9B9B99]'
                                  : 'text-[#37352F] dark:text-[#D4D4D2]'
                              }`}
                            >
                              {milestone.title}
                            </span>
                            <span className="ml-auto text-[10px] text-[#7A7976]">{milestone.end_date}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#5F5E5B] dark:text-[#9B9B99]">
                      No milestones on this workstream yet. Add them in the Roadmap tab.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Pinned Status Bulletin (Post-it note corkboard) */}
            <div className="rounded-3xl glass-panel p-6 border border-[#047857]/30 dark:border-[#6EE7B7]/25">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                    <StickyNote className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#191919] dark:text-white">
                        Latest Status Bulletin
                      </h3>
                    </div>
                    <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                      Tacked memos, standup headlines, and immediate updates
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsStatusReportModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white font-semibold text-xs shadow-sm transition-all"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>+ Tack Note</span>
                </button>
              </div>

              {startupStatusReports.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-black/10 dark:border-white/10 text-center">
                  <StickyNote className="w-8 h-8 text-[#5F5E5B] dark:text-[#9B9B99] mx-auto mb-1.5 opacity-60" />
                  <p className="text-xs text-[#5F5E5B] dark:text-[#9B9B99]">
                    No status memos pinned yet. Tack on critical updates like "Meeting tomorrow 10am" or "Pushed v2.1 commit".
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {startupStatusReports.map((report, idx) => {
                    const isAuthorOrAdmin =
                      report.author_id === currentUser.id || currentUser.is_admin;
                    const rotateClass =
                      idx % 3 === 0
                        ? 'rotate-[-1deg] hover:rotate-0'
                        : idx % 3 === 1
                        ? 'rotate-[1deg] hover:rotate-0'
                        : 'rotate-[-0.5deg] hover:rotate-0';

                    const colorStyles =
                      report.color === 'emerald'
                        ? 'bg-emerald-100/95 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700/60 text-emerald-950 dark:text-emerald-100'
                        : report.color === 'blue'
                        ? 'bg-sky-100/95 dark:bg-sky-950/60 border-sky-300 dark:border-sky-700/60 text-sky-950 dark:text-sky-100'
                        : report.color === 'rose'
                        ? 'bg-rose-100/95 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700/60 text-rose-950 dark:text-rose-100'
                        : report.color === 'purple'
                        ? 'bg-purple-100/95 dark:bg-purple-950/60 border-purple-300 dark:border-purple-700/60 text-purple-950 dark:text-purple-100'
                        : 'bg-amber-100/95 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700/60 text-amber-950 dark:text-amber-100';

                    return (
                      <div
                        key={report.id}
                        style={
                          report.customColor
                            ? {
                                backgroundColor: `${report.customColor}22`,
                                borderColor: report.customColor,
                              }
                            : undefined
                        }
                        className={`p-4 rounded-2xl border shadow-md transition-all duration-200 relative group flex flex-col justify-between ${rotateClass} ${colorStyles}`}
                      >
                        {/* Pin Head Icon */}
                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-rose-500 shadow-sm border border-rose-600 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        </div>

                        <div>
                          {editingReportId === report.id ? (
                            <div className="space-y-2 mt-1 mb-3">
                              <textarea
                                rows={2}
                                value={editReportContent}
                                onChange={e => setEditReportContent(e.target.value)}
                                className="w-full text-xs rounded-lg border border-black/10 dark:border-white/10 bg-white/70 dark:bg-black/20 p-2 resize-none focus:outline-none"
                              />
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  value={editReportColor}
                                  onChange={e => setEditReportColor(e.target.value)}
                                  className="w-7 h-7 rounded border border-black/10 dark:border-white/10 bg-transparent cursor-pointer"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!editReportContent.trim()) return;
                                    updateStatusReport(report.id, {
                                      content: editReportContent.trim(),
                                      customColor: editReportColor,
                                    });
                                    setEditingReportId(null);
                                  }}
                                  className="px-2 py-1 rounded-md text-[10px] font-semibold bg-[#047857] text-white"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReportId(null)}
                                  className="text-[10px] font-medium opacity-70 hover:opacity-100"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs font-medium leading-relaxed mb-3 mt-1 font-sans">
                              "{report.content}"
                            </p>
                          )}
                        </div>

                        <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px] opacity-80">
                          <div className="flex items-center gap-1.5 truncate">
                            {report.author_avatar && (
                              <img
                                src={report.author_avatar}
                                alt={report.author_name}
                                className="w-4 h-4 rounded-full object-cover"
                              />
                            )}
                            <span className="font-semibold truncate">{report.author_name}</span>
                            <span>•</span>
                            <span className="truncate">{report.created_at}</span>
                          </div>

                          {isAuthorOrAdmin && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingReportId(report.id);
                                  setEditReportContent(report.content);
                                  setEditReportColor(report.customColor || '#F59E0B');
                                }}
                                className="text-black/50 hover:text-[#047857] dark:text-white/50 dark:hover:text-[#6EE7B7] p-1"
                                title="Edit bulletin"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteStatusReport(report.id)}
                                className="text-black/50 hover:text-rose-600 dark:text-white/50 dark:hover:text-rose-400 p-1"
                                title="Remove bulletin"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Next Urgent Tasks */}
            <div className="rounded-3xl glass-panel p-6 border border-[#047857]/30 dark:border-[#6EE7B7]/25">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#191919] dark:text-white">Next Focus Priorities</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('tasks')}
                  className="text-xs font-semibold text-[#047857] dark:text-[#34D399] hover:underline"
                >
                  View all tasks &rarr;
                </button>
              </div>

              <div className="space-y-2.5">
                {startupTasks.slice(0, 4).map(t => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    onToggle={toggleTask}
                    onEdit={handleOpenEditTask}
                    onDelete={deleteTask}
                    profiles={profiles}
                    milestones={startupMilestones}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Runway Snapshot & Assets Quick Links */}
          <div className="space-y-6">
            <div className="rounded-3xl glass-panel p-6 border border-[#047857]/30 dark:border-[#6EE7B7]/25">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5F5E5B] dark:text-[#9B9B99]">
                  Runway Health
                </span>
                <Flame className="w-4 h-4 text-amber-500" />
              </div>
              <div className="metric text-3xl font-semibold text-[#0F1E36] dark:text-[#A8C0E0]">
                {runwayMonths} <span className="text-xs text-[#5F5E5B] dark:text-[#9B9B99] font-sans font-normal">Months</span>
              </div>
              <div className="mt-3 text-xs text-[#5F5E5B] dark:text-[#B8B8B6] space-y-1">
                <div className="flex justify-between">
                  <span>Cash on Hand:</span>
                  <span className="font-mono font-semibold text-[#191919] dark:text-[#D4D4D2]">
                    ${netCash.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Monthly Burn:</span>
                  <span className="font-mono font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                    ${monthlyBurn.toLocaleString()}/mo
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('finances')}
                className="mt-4 w-full py-2 rounded-xl text-xs font-semibold bg-black/5 dark:bg-white/10 text-[#37352F] dark:text-[#C4C4C2] hover:bg-black/10 transition-colors"
              >
                Open Full Ledger
              </button>
            </div>

            {/* Quick Comms Action */}
            <div className="rounded-3xl glass-panel p-6 border border-[#047857]/30 dark:border-[#6EE7B7]/25">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5F5E5B] dark:text-[#9B9B99]">
                  {startup.name} Comms
                </span>
                <span className="w-2 h-2 rounded-full bg-[#047857]" />
              </div>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mb-3">
                Collaborate in the Common Room or direct message teammates with attached startup artifacts.
              </p>
              <button
                type="button"
                onClick={handleNavigateToComms}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#047857] text-white hover:bg-[#065F46] transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Open {startup.name} Common Room</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Tasks */}
      {activeTab === 'tasks' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#191919] dark:text-white">Tasks</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                Shared team board and your private to-dos
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="segmented flex items-center gap-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setTaskScope('team')}
                  className={`segment px-3 py-1.5 font-semibold ${
                    taskScope === 'team'
                      ? 'segment-active'
                      : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                  }`}
                >
                  Team tasks
                </button>
                <button
                  type="button"
                  onClick={() => setTaskScope('personal')}
                  className={`segment px-3 py-1.5 font-semibold ${
                    taskScope === 'personal'
                      ? 'segment-active'
                      : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                  }`}
                >
                  Personal
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveColumnId(sortedColumns[0]?.id || 'now');
                  setIsTaskModalOpen(true);
                }}
                className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
                <span>Add task</span>
              </button>
            </div>
          </div>

          <div className="flex items-start gap-4 overflow-x-auto pb-3">
            {sortedColumns.map(col => {
              const colTasks = visibleTasks.filter(t => columnForTask(t) === col.id);
              return (
                <div
                  key={col.id}
                  onDragOver={e => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    setDragOverColumnId(col.id);
                  }}
                  onDragLeave={e => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDragOverColumnId(null);
                    }
                  }}
                  onDrop={e => {
                    e.preventDefault();
                    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                    if (taskId) moveTask(taskId, col.id);
                    setDraggedTaskId(null);
                    setDragOverColumnId(null);
                  }}
                  className={`w-72 flex-shrink-0 rounded-xl p-3 -m-3 min-h-[140px] transition-colors ${
                    dragOverColumnId === col.id
                      ? 'bg-[#EAF4F0] dark:bg-[#123B31] ring-2 ring-[#047857]/40'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {renamingColumnId === col.id ? (
                      <input
                        autoFocus
                        value={columnNameDraft}
                        onChange={e => setColumnNameDraft(e.target.value)}
                        onBlur={() => {
                          renameTaskColumn(col.id, columnNameDraft);
                          setRenamingColumnId(null);
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            renameTaskColumn(col.id, columnNameDraft);
                            setRenamingColumnId(null);
                          }
                        }}
                        className="field flex-1 px-2 py-1 text-xs"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingColumnId(col.id);
                          setColumnNameDraft(col.name);
                        }}
                        className="flex items-center gap-2 text-xs font-semibold text-[#191919] dark:text-white hover:text-[#047857] dark:hover:text-[#34D399]"
                        title="Rename column"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#0F1E36] dark:bg-[#A8C0E0]" />
                        <span>{col.name}</span>
                        <span className="text-[#7A7976] font-normal">({colTasks.length})</span>
                        <Pencil className="w-3 h-3 text-[#7A7976]" />
                      </button>
                    )}
                    {sortedColumns.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteTaskColumn(col.id)}
                        aria-label={`Delete ${col.name} column`}
                        className="text-[#7A7976] hover:text-[#B91C1C] p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {colTasks.map(t => (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={e => {
                          setDraggedTaskId(t.id);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', t.id);
                        }}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverColumnId(null);
                        }}
                        title="Drag to move this task"
                        className={`cursor-grab active:cursor-grab select-none ${
                          draggedTaskId === t.id ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-center justify-end px-1.5 pt-0.5 text-[#9B9B99]">
                          <GripVertical className="w-3 h-3" />
                        </div>
                        <TaskRow
                          task={t}
                          onToggle={toggleTask}
                          onEdit={handleOpenEditTask}
                          onDelete={deleteTask}
                          profiles={profiles}
                          milestones={startupMilestones}
                        />
                      </div>
                    ))}
                    {colTasks.length === 0 && (
                      <p className="text-[11px] text-[#7A7976] text-center py-4">Drop tasks here</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveColumnId(col.id);
                      setIsTaskModalOpen(true);
                    }}
                    className="w-full mt-2 text-[11px] font-medium text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#047857] dark:hover:text-[#34D399] py-1.5 rounded-md hover:bg-white/70 dark:hover:bg-white/5"
                  >
                    + Add task
                  </button>
                </div>
              );
            })}

            <div className="w-48 flex-shrink-0">
              {isAddingColumn ? (
                <input
                  autoFocus
                  value={newColumnName}
                  onChange={e => setNewColumnName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      addTaskColumn(newColumnName);
                      setNewColumnName('');
                      setIsAddingColumn(false);
                    }
                  }}
                  onBlur={() => {
                    if (newColumnName.trim()) addTaskColumn(newColumnName);
                    setNewColumnName('');
                    setIsAddingColumn(false);
                  }}
                  placeholder="Column name"
                  className="field w-full px-3 py-2 text-xs"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingColumn(true)}
                  className="w-full py-2 rounded-lg border border-dashed border-[#D6D5D1] dark:border-[#3D3D3D] text-xs font-medium text-[#5F5E5B] dark:text-[#B8B8B6] hover:border-[#047857]/50 hover:text-[#047857] dark:hover:text-[#34D399]"
                >
                  + Add column
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Blockers */}
      {activeTab === 'blockers' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#191919] dark:text-white">Blockers</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                document and resolve everything holding you back
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsBlockerModalOpen(true)}
              className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B91C1C] text-white font-semibold text-xs hover:bg-[#991B1B]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
              <span>Log blocker</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#5F5E5B] dark:text-[#9B9B99]" />
              <input
                type="text"
                placeholder="Search blockers..."
                value={blockerSearch}
                onChange={e => setBlockerSearch(e.target.value)}
                className="field w-full pl-8 pr-3 py-2 text-xs"
              />
            </div>
            <select
              value={blockerFilter}
              onChange={e => setBlockerFilter(e.target.value as any)}
              aria-label="Filter blockers"
              className="field px-3 py-2 text-xs"
            >
              <option value="all">All blockers</option>
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
            </select>
            <div className="segmented flex items-center gap-0.5 text-xs">
              <button
                type="button"
                onClick={() => setBlockerView('cards')}
                className={`segment px-2.5 py-1.5 font-semibold ${
                  blockerView === 'cards'
                    ? 'segment-active'
                    : 'text-[#5F5E5B] dark:text-[#B8B8B6]'
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setBlockerView('list')}
                className={`segment px-2.5 py-1.5 font-semibold ${
                  blockerView === 'list'
                    ? 'segment-active'
                    : 'text-[#5F5E5B] dark:text-[#B8B8B6]'
                }`}
              >
                List
              </button>
            </div>
          </div>

          {filteredBlockers.length === 0 ? (
            <div className="glass-panel p-10 text-center text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
              No blockers match this view.
            </div>
          ) : (
            <div className={blockerView === 'cards' ? 'max-w-2xl space-y-2' : 'max-w-2xl glass-panel divide-y divide-[#E7E7E4] dark:divide-[#303030]'}>
              {filteredBlockers.map(b => {
                const isLong = b.description.length > 110;
                const isExpanded = !!expandedBlockers[b.id];
                const dateText = new Date(b.created_at).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                });
                const meta = (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                    <span>Logged {dateText}</span>
                    {b.resolved && (
                      <>
                        <span>
                          Resolved{' '}
                          {b.resolved_at
                            ? new Date(b.resolved_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                            : '—'}
                        </span>
                        <span>
                          By {b.resolved_by ? profiles.find(p => p.id === b.resolved_by)?.full_name || b.resolved_by : 'Unrecorded'}
                        </span>
                      </>
                    )}
                  </div>
                );
                const attachments = b.attachments || [];

                return blockerView === 'cards' ? (
                  <div
                    key={b.id}
                    className={`rounded-lg p-3 border ${
                      b.resolved
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : 'bg-rose-500/5 border-rose-500/20'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`mt-0.5 w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 ${
                          b.resolved
                            ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7]'
                            : 'bg-[#FEF2F2] dark:bg-[#3A1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
                        }`}
                      >
                        {b.resolved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertOctagon className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-xs font-semibold text-[#191919] dark:text-white ${isLong && !isExpanded ? 'line-clamp-2' : ''}`}>
                                {b.description}
                              </span>
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold uppercase bg-rose-600 text-white">
                                {b.severity}
                              </span>
                            </div>
                            {isLong && (
                              <button
                                type="button"
                                onClick={() => setExpandedBlockers(prev => ({ ...prev, [b.id]: !prev[b.id] }))}
                                className="mt-0.5 text-[10px] font-semibold text-[#047857] dark:text-[#34D399] hover:underline"
                              >
                                {isExpanded ? 'View less' : 'View more'}
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {!b.resolved && resolvingBlockerId !== b.id && (
                              <button
                                type="button"
                                onClick={() => { setResolvingBlockerId(b.id); setResolutionText(''); }}
                                className="px-2 py-1 rounded-md text-[10px] font-semibold bg-[#047857] text-white hover:bg-[#065F46]"
                              >
                                Resolve
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteBlocker(b.id)}
                              className="p-1 text-[#7A7976] hover:text-[#B91C1C]"
                              aria-label="Delete blocker"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-1.5">{meta}</div>

                        {attachments.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {attachments.map((url, i) => (
                              <a
                                key={i}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-[#202020] border border-[#047857]/30 dark:border-[#6EE7B7]/25 text-[10px] font-medium text-[#2F4D7A] dark:text-[#A8C0E0]"
                              >
                                <Paperclip className="w-3 h-3" />
                                {url.startsWith('data:image') ? `Image ${i + 1}` : `Attachment ${i + 1}`}
                              </a>
                            ))}
                          </div>
                        )}

                        {b.resolved && b.resolution && (
                          <p className="mt-2 text-[11px] text-[#37352F] dark:text-[#C4C4C2]">
                            <span className="font-semibold text-[#047857] dark:text-[#34D399]">Resolution: </span>
                            {b.resolution}
                          </p>
                        )}

                        {!b.resolved && resolvingBlockerId === b.id && (
                          <div className="mt-2 p-2 rounded-md inset space-y-1.5">
                            <label className="block text-[11px] font-semibold text-[#37352F] dark:text-[#D4D4D2]">
                              How was this blocker resolved?
                            </label>
                            <input
                              type="text"
                              placeholder="How did you clear it?"
                              value={resolutionText}
                              onChange={e => setResolutionText(e.target.value)}
                              className="field w-full px-2 py-1.5 text-xs"
                            />
                            <div className="flex justify-end gap-2">
                              <button type="button" onClick={() => setResolvingBlockerId(null)} className="px-2 py-1 text-[10px] text-[#5F5E5B] hover:text-[#191919]">
                                Cancel
                              </button>
                              <button type="button" onClick={() => handleResolveSubmit(b.id)} className="px-2.5 py-1 rounded-md bg-[#047857] text-white text-[10px] font-semibold">
                                Save
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={b.id} className="px-3 py-2 flex items-center gap-3">
                    {b.resolved ? <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] flex-shrink-0" /> : <AlertOctagon className="w-3.5 h-3.5 text-[#B91C1C] flex-shrink-0" />}
                    <span className={`text-xs flex-1 min-w-0 truncate ${isLong && !isExpanded ? '' : ''} ${b.description.length > 110 && !isExpanded ? 'truncate' : ''}`}>
                      {b.description}
                    </span>
                    {isLong && (
                      <button type="button" onClick={() => setExpandedBlockers(prev => ({ ...prev, [b.id]: !prev[b.id] }))} className="text-[10px] font-semibold text-[#047857] dark:text-[#34D399]">
                        {isExpanded ? 'Less' : 'More'}
                      </button>
                    )}
                    <span className="text-[10px] text-[#7A7976]">{dateText}</span>
                    <button type="button" onClick={() => deleteBlocker(b.id)} className="p-1 text-[#7A7976] hover:text-[#B91C1C]">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {/* Tab 4: Roadmap & Milestones */}
      {activeTab === 'roadmap' && (
        <div className="space-y-5 animate-fade-in">
          {!permissions.canViewRoadmap ? (
            <div className="glass-panel p-8 text-center">
              <Lock className="w-8 h-8 text-[#B45309] mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-[#191919] dark:text-white">Roadmap view restricted</h3>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
                Your role does not have permission to view the strategic roadmap. Contact an admin.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#191919] dark:text-white">
                    Roadmap & Milestones
                  </h2>
                  <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                    Colour-coded items on a calendar timeline — click an item to manage its milestones
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="segmented flex items-center gap-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setRoadmapView('calendar')}
                      className={`segment flex items-center gap-1.5 px-3 py-1.5 font-semibold ${
                        roadmapView === 'calendar'
                          ? 'segment-active'
                          : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                      }`}
                    >
                      <CalendarDays className="w-3.5 h-3.5" />
                      Calendar
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoadmapView('list')}
                      className={`segment flex items-center gap-1.5 px-3 py-1.5 font-semibold ${
                        roadmapView === 'list'
                          ? 'segment-active'
                          : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                      }`}
                    >
                      <ListIcon className="w-3.5 h-3.5" />
                      List
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRoadmapItemId(null);
                      setNewItemTitle('');
                      setNewItemDescription('');
                      setNewItemMilestones([]);
                      setIsRoadmapItemModalOpen(true);
                    }}
                    className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
                    <span>Add roadmap item</span>
                  </button>
                </div>
              </div>

              {sortedRoadmapItems.length === 0 ? (
                <div className="glass-panel p-12 text-center">
                  <p className="text-sm font-medium text-[#37352F] dark:text-[#D4D4D2]">
                    Your roadmap is empty
                  </p>
                  <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
                    Add a colour-coded item and its milestones to begin.
                  </p>
                </div>
              ) : roadmapView === 'calendar' ? (
                <div className="glass-panel overflow-hidden">
                  <div className="max-h-[560px] overflow-auto">
                    <div style={{ width: timelineWidth + 192 }}>
                      {/* Month ruler */}
                      <div className="flex sticky top-0 z-20 bg-white dark:bg-[#202020] border-b border-[#047857]/30 dark:border-[#6EE7B7]/25">
                        <div className="w-48 flex-shrink-0 sticky left-0 z-30 bg-white dark:bg-[#202020] border-r border-[#047857]/30 dark:border-[#6EE7B7]/25 px-3 py-2 eyebrow">
                          Workstream
                        </div>
                        <div className="relative h-10" style={{ width: timelineWidth }}>
                          {monthSegments.map(segment => (
                            <div
                              key={segment.label}
                              className="absolute top-0 h-10 border-l border-[#047857]/30 dark:border-[#6EE7B7]/25 px-2 flex items-center"
                              style={{ left: segment.left, width: segment.width }}
                            >
                              <span className="text-[11px] font-semibold text-[#5F5E5B] dark:text-[#B8B8B6] truncate">
                                {segment.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {sortedRoadmapItems.map(item => {
                        const itemMilestones = milestones.filter(m => m.item_id === item.id);
                        const isSelected = selectedRoadmapItem?.id === item.id;
                        return (
                          <div
                            key={item.id}
                            className="flex border-b border-[#047857]/30 dark:border-[#6EE7B7]/25 last:border-0"
                          >
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => setSelectedRoadmapItemId(item.id)}
                              onKeyDown={e => {
                                if (e.key === 'Enter') setSelectedRoadmapItemId(item.id);
                              }}
                              className={`relative w-48 flex-shrink-0 sticky left-0 z-10 text-left px-3 py-3 border-r border-[#047857]/30 dark:border-[#6EE7B7]/25 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#F7F7F5] dark:bg-[#252525]'
                                  : 'bg-white dark:bg-[#202020] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
                              }`}
                            >
                              <div className="flex items-center gap-2 pr-5">
                                <span
                                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                  style={{ background: item.color }}
                                />
                                <span className="text-xs font-semibold text-[#191919] dark:text-white truncate">
                                  {item.title}
                                </span>
                              </div>
                              <div className="text-[10px] text-[#7A7976] mt-1 pl-4.5">
                                {item.start_date} → {item.end_date}
                              </div>
                              {isSelected && item.description && (
                                <p className="mt-1.5 text-[10px] leading-snug text-[#5F5E5B] dark:text-[#B8B8B6] pl-4.5">
                                  {item.description}
                                </p>
                              )}
                              <button
                                type="button"
                                aria-label={`More options for ${item.title}`}
                                onClick={e => {
                                  e.stopPropagation();
                                  const anchor = e.currentTarget;
                                  setRoadmapMenu(prev =>
                                    prev?.item.id === item.id && prev.anchor === anchor
                                      ? null
                                      : { anchor, item }
                                  );
                                }}
                                className="absolute top-2.5 right-2 p-1 rounded-md text-[#7A7976] hover:bg-[#EDEDEB] dark:hover:bg-[#2A2A2A] hover:text-[#191919] dark:hover:text-white"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>
                              {roadmapMenu?.item.id === item.id && (
                                <PortalMenu anchor={roadmapMenu.anchor} onClose={() => setRoadmapMenu(null)}>
                                  <button
                                    type="button"
                                    onClick={() => handleEditRoadmapItem(item)}
                                    className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]"
                                  >
                                    Edit item
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      deleteRoadmapItem(item.id);
                                      setRoadmapMenu(null);
                                      if (selectedRoadmapItem?.id === item.id) setSelectedRoadmapItemId(null);
                                    }}
                                    className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1D1D]"
                                  >
                                    Delete item
                                  </button>
                                </PortalMenu>
                              )}
                            </div>

                            <div
                              className="relative h-14"
                              style={{
                                width: timelineWidth,
                                backgroundImage:
                                  'repeating-linear-gradient(to right, transparent 0, transparent 27px, var(--border-subtle) 27px, var(--border-subtle) 28px)',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedRoadmapItemId(item.id)}
                                title={`${item.title}: ${item.start_date} → ${item.end_date}`}
                                className="absolute top-3 h-8 rounded-lg flex items-center px-2.5 text-[11px] font-semibold text-white shadow-sm overflow-hidden whitespace-nowrap"
                                style={{
                                  left: dayOffset(item.start_date),
                                  width: barWidth(item.start_date, item.end_date),
                                  background: item.color,
                                }}
                              >
                                {item.title}
                              </button>
                              {itemMilestones.map(m => (
                                <span
                                  key={m.id}
                                  title={m.title}
                                  className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white ring-1 ring-black/30"
                                  style={{ left: dayOffset(m.end_date) }}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}

                    </div>
                  </div>

                  {selectedRoadmapItem && (
                    <div className="px-4 py-3 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25">
                      {renderMilestonePanel(selectedRoadmapItem)}
                    </div>
                  )}
                </div>
              ) : (
                <div className="glass-panel divide-y divide-[#E7E7E4] dark:divide-[#303030]">
                  {sortedRoadmapItems.map(item => {
                    const isSelected = selectedRoadmapItem?.id === item.id;
                    const count = milestones.filter(m => m.item_id === item.id).length;
                    return (
                      <div key={item.id}>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedRoadmapItemId(item.id)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') setSelectedRoadmapItemId(item.id);
                          }}
                          className="relative w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#F7F7F5] dark:hover:bg-[#252525] cursor-pointer"
                        >
                          <span
                            className="w-3 h-3 rounded-full flex-shrink-0"
                            style={{ background: item.color }}
                          />
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm font-semibold text-[#191919] dark:text-white truncate">
                              {item.title}
                            </span>
                            <span className="block text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-0.5">
                              {item.start_date} → {item.end_date} · {count} milestone
                              {count === 1 ? '' : 's'}
                            </span>
                            {isSelected && item.description && (
                              <span className="block text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
                                {item.description}
                              </span>
                            )}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 text-[#5F5E5B] dark:text-[#B8B8B6] transition-transform ${
                              isSelected ? 'rotate-90' : ''
                            }`}
                          />
                          <button
                            type="button"
                            aria-label={`More options for ${item.title}`}
                            onClick={e => {
                              e.stopPropagation();
                              setRoadmapMenu(prev =>
                                prev?.item.id === item.id && prev.anchor === e.currentTarget
                                  ? null
                                  : { anchor: e.currentTarget, item }
                              );
                            }}
                            className="p-1 rounded-md text-[#7A7976] hover:bg-[#EDEDEB] dark:hover:bg-[#2A2A2A]"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                          {roadmapMenu?.item.id === item.id && (
                            <PortalMenu anchor={roadmapMenu.anchor} onClose={() => setRoadmapMenu(null)}>
                              <button
                                type="button"
                                onClick={() => handleEditRoadmapItem(item)}
                                className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]"
                              >
                                Edit item
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteRoadmapItem(item.id);
                                  setRoadmapMenu(null);
                                  if (selectedRoadmapItem?.id === item.id) setSelectedRoadmapItemId(null);
                                }}
                                className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1D1D]"
                              >
                                Delete item
                              </button>
                            </PortalMenu>
                          )}
                        </div>
                        {isSelected && (
                          <div className="px-4 pb-3">{renderMilestonePanel(item)}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Add roadmap item with milestones */}
      {isRoadmapItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
          <div className="relative w-full max-w-lg glass-dropdown p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#047857]/30 dark:border-[#6EE7B7]/25">
              <div>
                <h2 className="text-sm font-semibold text-[#191919] dark:text-white">
                  {editingRoadmapItemId ? 'Edit roadmap item' : 'New roadmap item'}
                </h2>
                <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-0.5">
                  what is the plan my gee?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRoadmapItemModalOpen(false)}
                aria-label="Close"
                className="text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 mt-4">
              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                  Item name
                </label>
                <input
                  value={newItemTitle}
                  onChange={e => setNewItemTitle(e.target.value)}
                  placeholder="e.g., Public launch"
                  className="field w-full px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newItemDescription}
                  onChange={e => setNewItemDescription(e.target.value)}
                  placeholder="What is this workstream about?"
                  className="field w-full px-3 py-2 text-xs resize-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                  Colour
                </span>
                <div className="flex items-center gap-2">
                  {['#047857', '#0F1E36', '#B45309', '#B91C1C', '#6D28D9'].map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewItemColor(color)}
                      aria-label={`Use colour ${color}`}
                      className={`w-7 h-7 rounded-lg border-2 ${
                        newItemColor === color ? 'border-[#191919] dark:border-white' : 'border-transparent'
                      }`}
                      style={{ background: color }}
                    />
                  ))}
                  <label className="ml-1 flex items-center gap-1.5 text-[11px] font-medium text-[#5F5E5B] dark:text-[#B8B8B6] cursor-pointer">
                    Custom
                    <input
                      type="color"
                      value={newItemColor}
                      onChange={e => setNewItemColor(e.target.value)}
                      className="w-8 h-8 rounded-lg border border-[#047857]/30 dark:border-[#6EE7B7]/25 bg-transparent cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                    Start
                  </label>
                  <input
                    type="date"
                    value={newItemStart}
                    onChange={e => setNewItemStart(e.target.value)}
                    className="field w-full px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                    End
                  </label>
                  <input
                    type="date"
                    value={newItemEnd}
                    onChange={e => setNewItemEnd(e.target.value)}
                    className="field w-full px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25">
                <span className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-2">
                  Milestones ({newItemMilestones.length})
                </span>
                {newItemMilestones.map((m, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-md inset mb-1.5"
                  >
                    <span className="truncate">{m.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewItemMilestones(prev => prev.filter((_, i) => i !== index))
                      }
                      className="text-[#7A7976] hover:text-[#B91C1C]"
                      aria-label={`Remove ${m.title}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    value={newMilestoneTitle}
                    onChange={e => setNewMilestoneTitle(e.target.value)}
                    placeholder="Milestone name"
                    className="field px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMilestoneTitle.trim()) return;
                      setNewItemMilestones(prev => [
                        ...prev,
                        {
                          title: newMilestoneTitle.trim(),
                          start_date: newItemStart,
                          end_date: newItemEnd || newItemStart,
                        },
                      ]);
                      setNewMilestoneTitle('');
                    }}
                    className="btn-press px-3 py-2 rounded-lg bg-[#F1F1EF] dark:bg-[#2A2A2A] text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] border border-[#047857]/30 dark:border-[#6EE7B7]/25"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25">
              <button
                type="button"
                onClick={() => setIsRoadmapItemModalOpen(false)}
                className="px-3.5 py-2 text-xs text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newItemTitle.trim() || !newItemEnd) return;
                  if (editingRoadmapItemId) {
                    updateRoadmapItem(editingRoadmapItemId, {
                      title: newItemTitle.trim(),
                      description: newItemDescription.trim(),
                      color: newItemColor,
                      start_date: newItemStart,
                      end_date: newItemEnd,
                    });
                  } else {
                    addRoadmapItem(
                      {
                        project_id: startup.id,
                        title: newItemTitle.trim(),
                        description: newItemDescription.trim(),
                        color: newItemColor,
                        start_date: newItemStart,
                        end_date: newItemEnd,
                      },
                      newItemMilestones
                    );
                  }
                  setEditingRoadmapItemId(null);
                  setNewItemTitle('');
                  setNewItemDescription('');
                  setNewItemEnd('');
                  setNewItemMilestones([]);
                  setNewMilestoneTitle('');
                  setIsRoadmapItemModalOpen(false);
                }}
                className="btn-press px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]"
              >
                Create item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Customer Feedback */}
      {activeTab === 'interactions' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#191919] dark:text-white">Feedback Manager</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                Compact sessions — click any row to read quotes, notes and evidence
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsInteractionModalOpen(true)}
              className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
              <span>Log session</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search customers, quotes or notes..."
                value={feedbackSearch}
                onChange={e => setFeedbackSearch(e.target.value)}
                className="field w-full pl-8 pr-3 py-2 text-xs"
              />
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsFeedbackFilterOpen(prev => !prev)}
                aria-label="Filter feedback"
                aria-expanded={isFeedbackFilterOpen}
                className={`btn-press w-9 h-9 inline-flex items-center justify-center rounded-lg border ${
                  feedbackFilter !== 'all'
                    ? 'bg-[#0F1E36] text-white border-[#0F1E36] dark:bg-[#A8C0E0] dark:text-[#0F1E36]'
                    : 'glass-pill text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
                }`}
              >
                <Filter className="w-4 h-4" />
              </button>
              {isFeedbackFilterOpen && (
                <div className="absolute right-0 mt-2 w-52 glass-dropdown p-1.5 z-30 animate-slide-up">
                  <div className="eyebrow px-2.5 py-1.5 border-b border-[#047857]/30 dark:border-[#6EE7B7]/25 mb-1">
                    Filter by type
                  </div>
                  {['all', ...feedbackTypes].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setFeedbackFilter(type);
                        setIsFeedbackFilterOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left text-xs ${
                        feedbackFilter === type
                          ? 'bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#0F1E36] dark:text-[#A8C0E0] font-semibold'
                          : 'text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
                      }`}
                    >
                      <span className="capitalize">{type === 'all' ? 'All feedback' : type}</span>
                      {feedbackFilter === type && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {filteredInteractions.map(ci => {
              const isExpanded = expandedInteractionId === ci.id;
              return (
                <div key={ci.id} className="glass-panel overflow-hidden">
                  <div className="flex items-start">
                    <button
                      type="button"
                      onClick={() => setExpandedInteractionId(isExpanded ? null : ci.id)}
                      aria-expanded={isExpanded}
                      className="flex-1 min-w-0 flex items-center gap-3 px-4 py-3 text-left hover:bg-[#F7F7F5] dark:hover:bg-[#252525] transition-colors"
                    >
                      <ChevronRight
                        className={`w-4 h-4 text-[#5F5E5B] dark:text-[#B8B8B6] flex-shrink-0 transition-transform ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-[#191919] dark:text-white">
                            {ci.customer_name}
                          </span>
                          <span className="text-[11px] text-[#5F5E5B] dark:text-[#9B9B99]">
                            ({ci.customer_role})
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold navy-soft text-[#2F4D7A] dark:text-[#A8C0E0]">
                            {ci.interaction_type}
                          </span>
                        </div>
                        <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] truncate mt-0.5">
                          {ci.client_notes || ci.handler_report}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#7A7976] flex-shrink-0">{ci.date}</span>
                    </button>
                    <div className="relative m-3 ml-0 flex-shrink-0">
                      <button
                        type="button"
                        aria-label={`More options for ${ci.customer_name} feedback`}
                        onClick={e => {
                          const anchor = e.currentTarget;
                          setFeedbackMenu(prev =>
                            prev?.item.id === ci.id && prev.anchor === anchor
                              ? null
                              : { anchor, item: ci }
                          );
                        }}
                        className="p-1.5 text-[#5F5E5B] dark:text-[#9B9B99] hover:text-[#191919] dark:hover:text-white"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                      {feedbackMenu?.item.id === ci.id && (
                        <PortalMenu anchor={feedbackMenu.anchor} onClose={() => setFeedbackMenu(null)}>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingInteraction(ci);
                              setIsEditInteractionOpen(true);
                              setFeedbackMenu(null);
                            }}
                            className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]"
                          >
                            Edit feedback
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteInteraction(ci.id);
                              setFeedbackMenu(null);
                            }}
                            className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1D1D]"
                          >
                            Delete feedback
                          </button>
                        </PortalMenu>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-1 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25 space-y-3">
                      <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                        Handled by {ci.handler_name}
                      </div>
                      {ci.event_id && (
                        <button
                          type="button"
                          onClick={() => {
                            const event = calendarEvents.find(e => e.id === ci.event_id);
                            if (event) {
                              setCurrentStartupId(event.project_id);
                              navigate(`/startups/${event.project_id}`);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md navy-soft text-[11px] font-semibold text-[#2F4D7A] dark:text-[#A8C0E0]"
                        >
                          <CalendarDays className="w-3.5 h-3.5" />
                          Calendar · {calendarEvents.find(e => e.id === ci.event_id)?.title || 'Event'}
                        </button>
                      )}
                      <div className="inset p-3 text-xs leading-relaxed">
                        <span className="eyebrow block mb-1.5">Internal insights</span>
                        <p className="text-[#37352F] dark:text-[#D4D4D2]">{ci.handler_report}</p>
                      </div>
                      {ci.client_notes && (
                        <blockquote className="p-3 rounded-lg bg-[#EAF0F8] dark:bg-[#1B2B45] border-l-2 border-[#0F1E36] dark:border-[#A8C0E0] text-sm italic text-black dark:text-[#EDEDEC] leading-relaxed">
                          “{ci.client_notes}”
                        </blockquote>
                      )}
                      {ci.attachment_urls && ci.attachment_urls.length > 0 && (
                        <div>
                          <div className="eyebrow mb-2 flex items-center gap-1.5">
                            <Paperclip className="w-3 h-3" />
                            <span>Attached artifacts ({ci.attachment_urls.length})</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {ci.attachment_urls.map((url, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleInteractionAttachment(url, idx, ci.customer_name)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg inset text-xs font-medium text-[#37352F] dark:text-[#C4C4C2] hover:border-[#047857]/40"
                              >
                                {url.startsWith('data:') ? (
                                  <Download className="w-3 h-3 text-[#2F4D7A] dark:text-[#A8C0E0]" />
                                ) : (
                                  <ExternalLink className="w-3 h-3 text-[#2F4D7A] dark:text-[#A8C0E0]" />
                                )}
                                <span>{url.startsWith('data:') ? 'Download' : 'View'} attachment {idx + 1}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {filteredInteractions.length === 0 && (
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] text-center py-8">
                No feedback matches your search.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 6: Assets Vault */}
      {activeTab === 'assets' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#191919] dark:text-white">Founder Assets Vault</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">Centralized storage for pitch decks, SAFE notes, incorporation docs, and brand marks</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAssetModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-600 text-white font-bold text-xs hover:bg-cyan-700 shadow-md"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Upload Asset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleAssets.map(asset => (
              <div
                key={asset.id}
                className="rounded-3xl glass-panel p-5 border border-[#047857]/30 dark:border-[#6EE7B7]/25 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider navy-soft text-[#2F4D7A] dark:text-[#A8C0E0]">
                      {asset.category.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAsset(asset);
                          setIsEditAssetOpen(true);
                        }}
                        aria-label={`Edit ${asset.title}`}
                        className="text-[#5F5E5B] dark:text-[#9B9B99] hover:text-[#047857]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAsset(asset.id)}
                        aria-label={`Delete ${asset.title}`}
                        className="text-[#5F5E5B] dark:text-[#9B9B99] hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-xs font-bold text-[#191919] dark:text-white line-clamp-2 mb-2">
                    {asset.title}
                  </h3>
                  {asset.tags && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {asset.tags.map((tag, i) => (
                        <span key={i} className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] bg-[#F1F1EF] dark:bg-[#262626] px-1.5 py-0.2 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] uppercase font-mono">
                    {asset.file_extension || 'LINK'}
                  </span>
                  {asset.asset_type === 'link' ? (
                    <a
                      href={asset.external_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#047857] dark:text-[#34D399] hover:underline flex items-center gap-1"
                    >
                      <span>Open link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDownloadAsset(asset)}
                      className="text-xs font-semibold text-[#047857] dark:text-[#34D399] hover:underline flex items-center gap-1"
                    >
                      <span>Download</span>
                      <Download className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 7: Finances & Runway */}
      {activeTab === 'finances' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#191919] dark:text-white">Finances</h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
                Live running balance, capital in, burn and runway
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFinanceModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Record Transaction</span>
            </button>
          </div>

          <div className="glass-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <div className="eyebrow">Current balance</div>
              <div className="metric text-3xl font-semibold text-[#0F1E36] dark:text-[#A8C0E0] mt-1">
                ${netCash.toLocaleString()}
              </div>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
                Up to date from {startupFinances.length} transactions · {runwayMonths} months runway
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Capital in</div>
                <div className="metric font-semibold text-[#047857] dark:text-[#34D399] mt-0.5">
                  ${totalIn.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Total burn</div>
                <div className="metric font-semibold text-[#B91C1C] dark:text-[#FCA5A5] mt-0.5">
                  ${totalBurn.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#047857]/30 dark:border-[#6EE7B7]/25 text-[#5F5E5B] dark:text-[#9B9B99] uppercase tracking-wider text-[10px]">
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Description</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Type</th>
                  <th className="pb-3 font-semibold text-right">Amount</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {startupFinances.map(f => (
                  <tr key={f.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 font-mono text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">{f.transaction_date}</td>
                    <td className="py-3 font-medium text-[#191919] dark:text-white">{f.description}</td>
                    <td className="py-3 capitalize text-[#5F5E5B] dark:text-[#9B9B99]">{f.category.replace('_', ' ')}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          f.transaction_type === 'income'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {f.transaction_type}
                      </span>
                    </td>
                    <td
                      className={`py-3 text-right font-mono font-bold ${
                        f.transaction_type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {f.transaction_type === 'income' ? '+' : '-'}${f.amount.toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteFinance(f.id)}
                        className="text-[#5F5E5B] dark:text-[#9B9B99] hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 8: Comms & Team */}
      {activeTab === 'comms_team' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#191919] dark:text-white">
                {startup.name} Team & Communications
              </h2>
              <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">Active collaborators, roles, presence, and direct messaging</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleNavigateToComms}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Open {startup.name} Comms Hub</span>
              </button>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 text-[#191919] dark:text-white font-bold text-xs hover:bg-black/10"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Invite Member</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {startupProfiles.map(p => (
              <div
                key={p.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setEditingMember(p);
                  setIsEditMemberOpen(true);
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    setEditingMember(p);
                    setIsEditMemberOpen(true);
                  }
                }}
                className="rounded-3xl glass-panel p-5 border border-[#047857]/30 dark:border-[#6EE7B7]/25 cursor-pointer hover:border-[#047857]/40 transition-colors"
              >
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="relative">
                    <img
                      src={p.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'}
                      alt={p.full_name}
                      className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#E7E7E4] dark:ring-white/10"
                    />
                    <div
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-[#111827] ${
                        p.active_status === 'online'
                          ? 'bg-[#047857]'
                          : p.active_status === 'away'
                          ? 'bg-amber-400'
                          : 'bg-slate-400'
                      }`}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[#191919] dark:text-white truncate">{p.full_name}</h3>
                    <div className="text-xs text-[#047857] dark:text-[#34D399] font-medium">{p.role}</div>
                    <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] truncate">{p.email}</div>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-[#F1F1EF] dark:bg-[#262626] border border-[#047857]/30 dark:border-[#6EE7B7]/25 text-[10px] font-mono text-[#5F5E5B] dark:text-[#9B9B99] truncate mb-3">
                  {p.hierarchy_path || `${p.full_name} > Trackaa > ${p.role}`}
                </div>

                <div className="pt-2 border-t border-[#047857]/30 dark:border-[#6EE7B7]/25 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">{p.is_admin ? 'Admin' : 'Member'}</span>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      handleNavigateToComms();
                    }}
                    className="text-xs font-semibold text-[#047857] dark:text-[#34D399] hover:underline flex items-center gap-1"
                  >
                    <span>Send Message</span>
                    <MessageSquare className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <NewTaskModal
        projectId={startup.id}
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        visibility={taskScope}
        columnId={activeColumnId}
      />
      <EditTaskModal task={editingTask} isOpen={isEditTaskModalOpen} onClose={() => setIsEditTaskModalOpen(false)} />
      <NewBlockerModal projectId={startup.id} isOpen={isBlockerModalOpen} onClose={() => setIsBlockerModalOpen(false)} />
      <NewMilestoneModal projectId={startup.id} isOpen={isMilestoneModalOpen} onClose={() => setIsMilestoneModalOpen(false)} />
      <NewInteractionModal projectId={startup.id} isOpen={isInteractionModalOpen} onClose={() => setIsInteractionModalOpen(false)} />
      <NewAssetModal projectId={startup.id} isOpen={isAssetModalOpen} onClose={() => setIsAssetModalOpen(false)} />
      <EditAssetModal asset={editingAsset} isOpen={isEditAssetOpen} onClose={() => setIsEditAssetOpen(false)} />
      <EditMemberModal member={editingMember} isOpen={isEditMemberOpen} onClose={() => setIsEditMemberOpen(false)} />
      <EditInteractionModal
        interaction={editingInteraction}
        isOpen={isEditInteractionOpen}
        onClose={() => setIsEditInteractionOpen(false)}
      />
      <CalendarModal
        projectId={startup.id}
        startupName={startup.name}
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
      />
      <NewFinanceModal projectId={startup.id} isOpen={isFinanceModalOpen} onClose={() => setIsFinanceModalOpen(false)} />
      <InviteMemberModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} startupId={startup.id} />
      <StartupSettingsModal startup={startup} isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} />
      <AddStatusReportModal startupId={startup.id} isOpen={isStatusReportModalOpen} onClose={() => setIsStatusReportModalOpen(false)} />
    </div>
  );
};

// Sub-component: Upgraded TaskRow with edit trigger, tagged members, milestone tags, and attachments
interface TaskRowProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  profiles: any[];
  milestones: RoadmapMilestone[];
}

const TaskRow: React.FC<TaskRowProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  profiles,
  milestones,
}) => {
  const assignee = profiles.find(p => p.id === task.assigned_to);
  const linkedMilestone = milestones.find(m => m.id === task.milestone_id);
  const taggedMembers = profiles.filter(p => task.tagged_member_ids?.includes(p.id));

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-[#F1F1EF] dark:bg-[#2A2A2A] border border-[#E7E7E4] dark:border-[#3A3A3A] shadow-sm hover:border-[#047857]/40 hover:shadow-md transition-all gap-2.5">
      <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 sm:mt-0 w-5 h-5 rounded-lg border flex items-center justify-center flex-shrink-0 transition-all ${
            task.completed
              ? 'bg-[#047857] border-trackaa-green text-white'
              : 'border-slate-400 hover:border-trackaa-green'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs ${
                task.completed ? 'line-through text-[#5F5E5B] dark:text-[#9B9B99]' : 'text-[#191919] dark:text-[#D4D4D2] font-semibold'
              }`}
            >
              {task.title}
            </span>

            {/* Linked Milestone Tag */}
            {linkedMilestone && (
              <span className="px-2 py-0.2 rounded-md text-[10px] font-medium bg-trackaa-navy/20 dark:bg-white/10 text-[#047857] dark:text-[#34D399] border border-trackaa-green/20 flex items-center gap-1">
                <Flag className="w-2.5 h-2.5" />
                <span className="truncate max-w-[120px]">{linkedMilestone.title}</span>
              </span>
            )}

            {/* Attachments Indicator */}
            {task.attachments && task.attachments.length > 0 && (
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-black/5 dark:bg-white/10 text-[#5F5E5B] dark:text-[#9B9B99] flex items-center gap-1">
                <Paperclip className="w-2.5 h-2.5" />
                <span>{task.attachments.length}</span>
              </span>
            )}
          </div>

          {/* Tagged members preview */}
          {taggedMembers.length > 0 && (
            <div className="flex items-center gap-1 mt-1 text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
              <span className="font-medium">Tagged:</span>
              {taggedMembers.map(m => (
                <span key={m.id} className="text-[#047857] dark:text-[#34D399] font-semibold">
                  @{m.full_name.split(' ')[0]}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 self-end sm:self-center">
        {/* Priority Badge with pure white text */}
        <PriorityBadge priority={task.priority} size="sm" />

        {/* Primary Assignee */}
        {assignee && (
          <img
            src={assignee.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'}
            alt={assignee.full_name}
            title={`Assigned to ${assignee.full_name}`}
            className="w-5 h-5 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/20"
          />
        )}

        {/* Edit Button */}
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="text-[#5F5E5B] dark:text-[#9B9B99] hover:text-[#047857] dark:text-[#34D399] transition-colors p-1"
          title="Edit Task & Attachments"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>

        {/* Delete Button */}
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="text-[#5F5E5B] dark:text-[#9B9B99] hover:text-rose-400 transition-colors p-1"
          title="Delete Task"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};