import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChatAttachment, ActiveStatus, ChatChannel, Profile } from '../types';
import { InviteMemberModal } from '../components/InviteMemberModal';
import { EditMemberModal } from '../components/EditMemberModal';
import {
  Hash,
  MessageSquare,
  Users,
  Send,
  Paperclip,
  CheckSquare,
  DollarSign,
  AlertOctagon,
  FolderLock,
  Plus,
  Search,
  X,
  Sparkles,
  UserPlus,
  Briefcase,
  ArrowLeft,
  ChevronDown,
  PanelLeft,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
} from 'lucide-react';

export const Comms: React.FC = () => {
  const {
    startups,
    currentStartupId,
    setCurrentStartupId,
    currentStartup,
    profiles,
    channels,
    messages,
    sendMessage,
    createSubgroup,
    updateChannel,
    deleteChannel,
    updateMember,
    currentUser,
    toggleUserActiveStatus,
    clearUnreadForUser,
    tasks,
    finances,
    blockers,
    interactions,
    assets,
    calendarEvents,
  } = useApp();

  const permissions = currentUser.permissions;
  const canManageStartup = Boolean(permissions?.canManageStartupSettings);
  const canCreateSubgroups = Boolean(permissions?.canCreateSubgroups);
  const canDirectMessage = Boolean(permissions?.canDirectMessage);

  const activeStartup = currentStartup || startups[0];
  const startupChannels = channels.filter(
    c => c.startup_id === (activeStartup?.id || 'startup-trackaa')
  );
  const defaultCommonRoom =
    startupChannels.find(c => c.is_common_room) || startupChannels[0];

  const [activeChannelId, setActiveChannelId] = useState<string>(
    defaultCommonRoom?.id || 'common-room-trackaa'
  );
  const [activeDmUserId, setActiveDmUserId] = useState<string | null>(null);

  useEffect(() => {
    if (activeStartup && !activeDmUserId) {
      const room = startupChannels.find(c => c.is_common_room) || startupChannels[0];
      if (room) setActiveChannelId(room.id);
    }
  }, [activeStartup?.id]);

  const [inputText, setInputText] = useState('');
  const [selectedAttachment, setSelectedAttachment] = useState<ChatAttachment | null>(null);
  const [isAttachDrawerOpen, setIsAttachDrawerOpen] = useState(false);
  const [attachCategory, setAttachCategory] = useState<
    'task' | 'finance' | 'blocker' | 'interaction' | 'asset'
  >('task');

  const [isNewSubgroupOpen, setIsNewSubgroupOpen] = useState(false);
  const [newSubgroupName, setNewSubgroupName] = useState('');
  const [newSubgroupDesc, setNewSubgroupDesc] = useState('');
  const [newSubgroupMembers, setNewSubgroupMembers] = useState<string[]>([]);
  const [editingChannel, setEditingChannel] = useState<ChatChannel | null>(null);
  const [isEditChannelOpen, setIsEditChannelOpen] = useState(false);
  const [editChannelName, setEditChannelName] = useState('');
  const [editChannelDesc, setEditChannelDesc] = useState('');
  const [editChannelMembers, setEditChannelMembers] = useState<string[]>([]);
  const [openChannelMenuId, setOpenChannelMenuId] = useState<string | null>(null);
  const [openMemberMenuId, setOpenMemberMenuId] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<Profile | null>(null);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [searchMember, setSearchMember] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const navigate = useNavigate();
  const [isDmListOpen, setIsDmListOpen] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentMessages = messages.filter(m => {
    if (activeDmUserId) {
      return (
        (m.sender_id === currentUser.id && m.dm_user_id === activeDmUserId) ||
        (m.sender_id === activeDmUserId && (m.dm_user_id === currentUser.id || !m.channel_id))
      );
    }
    return (
      m.startup_id === (activeStartup?.id || 'startup-trackaa') &&
      m.channel_id === activeChannelId
    );
  });

  const activeChannel = startupChannels.find(c => c.id === activeChannelId);
  const activeDmUser = profiles.find(p => p.id === activeDmUserId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  const handleSelectDm = (user: (typeof profiles)[0]) => {
    setActiveDmUserId(user.id);
    setActiveChannelId('');
    clearUnreadForUser(user.id);
  };

  const handleSelectChannel = (channelId: string) => {
    setActiveChannelId(channelId);
    setActiveDmUserId(null);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedAttachment) return;

    sendMessage({
      startup_id: activeStartup?.id || 'startup-trackaa',
      channel_id: activeDmUserId ? undefined : activeChannelId,
      dm_user_id: activeDmUserId || undefined,
      sender_id: currentUser.id,
      sender_name: currentUser.full_name,
      sender_avatar: currentUser.avatar_url,
      sender_hierarchy:
        currentUser.hierarchy_path ||
        `${currentUser.full_name} > ${activeStartup?.name || 'Trackaa'} > Founder`,
      text: inputText.trim(),
      attachment: selectedAttachment || undefined,
      event_id: selectedEventId || undefined,
    });

    setInputText('');
    setSelectedAttachment(null);
    setIsAttachDrawerOpen(false);
  };

  const handleCreateSubgroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubgroupName.trim()) return;

    const created = createSubgroup(
      newSubgroupName.trim(),
      newSubgroupDesc.trim(),
      newSubgroupMembers
    );
    setNewSubgroupName('');
    setNewSubgroupDesc('');
    setNewSubgroupMembers([]);
    setIsNewSubgroupOpen(false);
    handleSelectChannel(created.id);
  };

  const filteredProfiles = profiles.filter(
    p =>
      p.id !== currentUser.id &&
      (!p.startup_ids || p.startup_ids.includes(activeStartup?.id || '')) &&
      (p.full_name.toLowerCase().includes(searchMember.toLowerCase()) ||
        p.role.toLowerCase().includes(searchMember.toLowerCase()) ||
        (p.department && p.department.toLowerCase().includes(searchMember.toLowerCase())))
  );

  const startupTasks = tasks.filter(t => t.project_id === activeStartup?.id);
  const startupFinances = finances.filter(f => f.project_id === activeStartup?.id);
  const startupBlockers = blockers.filter(b => b.project_id === activeStartup?.id);
  const startupAssets = assets.filter(a => a.project_id === activeStartup?.id);
  const startupInteractions = interactions.filter(ci => ci.project_id === activeStartup?.id);

  const presenceDot = (status?: ActiveStatus) =>
    status === 'online'
      ? 'bg-[#047857]'
      : status === 'away'
      ? 'bg-[#D97706]'
      : 'bg-[#9B9B99]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 h-[calc(100vh-4rem)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E7E7E4] dark:border-[#303030] gap-3">
        <div>
          <button
            type="button"
            onClick={() => {
              if (!activeStartup) return;
              setCurrentStartupId(activeStartup.id);
              navigate(`/startups/${activeStartup.id}`);
            }}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {activeStartup?.name || 'startup'}
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-[#191919] dark:text-white">
              Comms
            </h1>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg navy-soft border border-[#CBD6E6] dark:border-[#2B4368]">
              <Briefcase className="w-3.5 h-3.5 text-[#2F4D7A] dark:text-[#A8C0E0]" />
              <select
                value={activeStartup?.id}
                onChange={e => setCurrentStartupId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#0F1E36] dark:text-[#A8C0E0] focus:outline-none cursor-pointer"
              >
                {startups.map(s => (
                  <option key={s.id} value={s.id} className="text-[#191919] dark:text-white bg-white dark:bg-[#202020]">
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
            Isolated town hall, team DMs, and startup artifact tagging for {activeStartup?.name}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="segmented flex items-center gap-0.5 text-xs">
            <span className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] pl-2 font-medium">
              My presence
            </span>
            {(['online', 'away', 'offline'] as ActiveStatus[]).map(st => (
              <button
                key={st}
                type="button"
                onClick={() => toggleUserActiveStatus(st)}
                className={`segment px-2.5 py-1.5 capitalize flex items-center gap-1.5 ${
                  currentUser.active_status === st
                    ? 'segment-active'
                    : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${presenceDot(st)}`} />
                <span>{st}</span>
              </button>
            ))}
          </div>

          {canManageStartup && (
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(true)}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
            >
              <UserPlus className="w-3.5 h-3.5 stroke-[2.25]" />
              <span>Invite member</span>
            </button>
          )}
        </div>
      </div>

      {/* Workspace */}
      <div className="mt-4 flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 min-h-0">
        {/* Sidebar */}
        <div className={`${isSidebarOpen ? 'md:col-span-4 lg:col-span-4' : 'hidden'} glass-panel p-3.5 flex flex-col justify-between overflow-hidden`}>
          <div className="flex-1 overflow-y-auto space-y-5 pr-1">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search teammates or channels..."
                value={searchMember}
                onChange={e => setSearchMember(e.target.value)}
                className="field w-full pl-8 pr-3 py-2 text-xs"
              />
            </div>

            <div>
              {canCreateSubgroups && (
                <div className="flex items-center justify-end mb-2">
                  <button
                    type="button"
                    onClick={() => setIsNewSubgroupOpen(true)}
                    className="text-[11px] font-semibold text-[#047857] dark:text-[#34D399] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Sub room</span>
                  </button>
                </div>
              )}

              <div className="space-y-0.5">
                {startupChannels.map(chan => {
                  const isActive = !activeDmUserId && activeChannelId === chan.id;
                  return (
                    <div key={chan.id} className="relative">
                      <button
                        type="button"
                        onClick={() => handleSelectChannel(chan.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-all ${
                          isActive
                            ? 'segment-active font-semibold'
                            : 'text-[#37352F] dark:text-[#C4C4C2] hover:bg-white/70 dark:hover:bg-white/5'
                        }`}
                      >
                        {chan.is_common_room ? (
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center ${isActive ? 'bg-white/15 dark:bg-[#0F1E36]/10' : 'bg-[#EAF0F8] dark:bg-[#1B2B45]'}`}>
                            <Users className={`w-3.5 h-3.5 ${isActive ? 'text-white dark:text-[#0F1E36]' : 'text-[#2F4D7A] dark:text-[#A8C0E0]'}`} />
                          </div>
                        ) : (
                          <Hash className={`w-4 h-4 ${isActive ? 'text-white dark:text-[#0F1E36]' : 'text-[#5F5E5B] dark:text-[#9B9B99]'}`} />
                        )}
                        <span className="flex-1 truncate">
                          {chan.is_common_room ? 'Common Room' : chan.name}
                        </span>
                      </button>
                      {canCreateSubgroups && !chan.is_common_room && (
                        <>
                          <button
                            type="button"
                            aria-label={`More options for ${chan.name}`}
                            onClick={() =>
                              setOpenChannelMenuId(openChannelMenuId === chan.id ? null : chan.id)
                            }
                            className="absolute right-1.5 top-1.5 p-1 rounded-md text-[#7A7976] hover:text-[#191919] dark:hover:text-white hover:bg-[#EDEDEB] dark:hover:bg-[#2A2A2A]"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                          {openChannelMenuId === chan.id && (
                            <div className="absolute right-1.5 top-8 w-40 glass-dropdown p-1 z-40">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingChannel(chan);
                                  setEditChannelName(chan.name);
                                  setEditChannelDesc(chan.description);
                                  setEditChannelMembers(chan.member_ids);
                                  setOpenChannelMenuId(null);
                                  setIsEditChannelOpen(true);
                                }}
                                className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]"
                              >
                                Edit & manage members
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteChannel(chan.id);
                                  setOpenChannelMenuId(null);
                                  if (activeChannelId === chan.id) setActiveChannelId('');
                                }}
                                className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1D1D]"
                              >
                                Delete sub room
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {canDirectMessage && (
            <div className="inset overflow-hidden">
              <button
                type="button"
                onClick={() => setIsDmListOpen(prev => !prev)}
                aria-expanded={isDmListOpen}
                className="w-full flex items-center justify-between px-3 py-2 hover:bg-white/60 dark:hover:bg-white/5 transition-colors"
              >
                <span className="eyebrow">Direct messages</span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                    {profiles.filter(p => p.active_status === 'online').length} online
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#B8B8B6] transition-transform duration-200 ${
                      isDmListOpen ? '' : '-rotate-90'
                    }`}
                  />
                </span>
              </button>

              {isDmListOpen && (
              <div className="space-y-0.5 px-1 pb-1">
                {filteredProfiles.map(member => {
                  const isActive = activeDmUserId === member.id;
                  const unreadCount = member.unread_count || 0;

                  return (
                    <div key={member.id} className="relative">
                    <button
                      type="button"
                      onClick={() => handleSelectDm(member)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all ${
                        isActive
                          ? 'navy-soft border border-[#CBD6E6] dark:border-[#2B4368]'
                          : 'hover:bg-white/70 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <img
                          src={
                            member.avatar_url ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'
                          }
                          alt={member.full_name}
                          className="w-8 h-8 rounded-lg object-cover ring-1 ring-[#E7E7E4] dark:ring-white/10"
                        />
                        <div
                          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#202020] ${presenceDot(member.active_status)}`}
                        />
                        {unreadCount > 0 && (
                          <div className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B91C1C] text-white text-[9px] font-bold flex items-center justify-center">
                            {unreadCount}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-xs truncate ${isActive ? 'font-semibold text-[#0F1E36] dark:text-[#A8C0E0]' : 'font-medium text-[#191919] dark:text-[#EDEDEC]'}`}>
                            {member.full_name}
                          </span>
                          <span className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] truncate">{member.role}</span>
                        </div>
                        <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] truncate font-mono">
                          {member.hierarchy_path || `${member.full_name} > Trackaa > ${member.role}`}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`More options for ${member.full_name}`}
                      onClick={() =>
                        setOpenMemberMenuId(openMemberMenuId === member.id ? null : member.id)
                      }
                      className="absolute right-1.5 top-1.5 p-1 rounded-md text-[#7A7976] hover:text-[#191919] dark:hover:text-white hover:bg-[#EDEDEB] dark:hover:bg-[#2A2A2A]"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>
                    {openMemberMenuId === member.id && (
                      <div className="absolute right-1.5 top-8 w-36 glass-dropdown p-1 z-40">
                        {canManageStartup && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMember(member);
                              setIsEditMemberOpen(true);
                              setOpenMemberMenuId(null);
                            }}
                            className="w-full text-left px-2 py-1.5 rounded-md text-[11px] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]"
                          >
                            Edit member
                          </button>
                        )}
                      </div>
                    )}
                    </div>
                  );
                })}
              </div>
              )}
            </div>
            )}
          </div>

          <div className="pt-3 mt-2 border-t border-[#E7E7E4] dark:border-[#303030] flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={
                  currentUser.avatar_url ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'
                }
                alt={currentUser.full_name}
                className="w-7 h-7 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#191919] dark:text-white truncate">
                  {currentUser.full_name}
                </div>
                <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] truncate">{currentUser.role}</div>
              </div>
            </div>

            <span className="text-[10px] font-semibold text-[#047857] dark:text-[#6EE7B7] uppercase px-1.5 py-0.5 rounded bg-[#EAF4F0] dark:bg-[#123B31]">
              Founder
            </span>
          </div>
        </div>

        {/* Chat area */}
        <div className={`${isSidebarOpen ? 'md:col-span-8 lg:col-span-8' : 'md:col-span-12'} glass-panel flex flex-col justify-between overflow-hidden`}>
          <div className="py-2.5 px-3 border-b border-[#E7E7E4] dark:border-[#303030] flex items-center inset rounded-none border-x-0 border-t-0">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(prev => !prev)}
                aria-label={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
                aria-expanded={isSidebarOpen}
                title={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
                className="btn-press w-8 h-8 flex items-center justify-center rounded-lg text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-white/70 dark:hover:bg-white/10 shrink-0"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
              {activeDmUser ? (
                <>
                  <div className="relative">
                    <img
                      src={
                        activeDmUser.avatar_url ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'
                      }
                      alt={activeDmUser.full_name}
                      className="w-8 h-8 rounded-lg object-cover ring-1 ring-[#E7E7E4] dark:ring-white/10"
                    />
                    <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#202020] ${presenceDot(activeDmUser.active_status)}`} />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-semibold text-[#191919] dark:text-white flex items-center gap-2">
                      <span>{activeDmUser.full_name}</span>
                      <span className="text-[10px] font-normal text-[#5F5E5B] dark:text-[#9B9B99]">({activeDmUser.email})</span>
                    </h2>
                    <div className="text-[11px] text-[#2F4D7A] dark:text-[#A8C0E0] font-mono">
                      {activeDmUser.hierarchy_path || `${activeDmUser.full_name} > Trackaa > ${activeDmUser.role}`}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 rounded-lg navy-soft flex items-center justify-center">
                    {activeChannel?.is_common_room ? (
                      <Users className="w-4 h-4 text-[#2F4D7A] dark:text-[#A8C0E0]" />
                    ) : (
                      <Hash className="w-4 h-4 text-[#2F4D7A] dark:text-[#A8C0E0]" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-[13px] font-semibold text-[#191919] dark:text-white">
                      {activeChannel?.is_common_room ? 'Common Room' : activeChannel?.name || 'Common Room'}
                    </h2>
                    <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                      {activeChannel?.description || 'All startup members have automated access.'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {currentMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-12 h-12 rounded-xl inset text-[#5F5E5B] dark:text-[#B8B8B6] flex items-center justify-center mb-4">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#191919] dark:text-white">
                  No messages in this thread yet
                </h3>
                <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] max-w-sm mt-1.5 leading-relaxed">
                  Tag tasks, blockers, receipts, or legal SAFE docs to align your team without meeting fatigue.
                </p>
              </div>
            ) : (
              currentMessages.map(msg => {
                const isMe = msg.sender_id === currentUser.id;

                return (
                  <div key={msg.id} className={`flex items-start gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <img
                      src={
                        msg.sender_avatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'
                      }
                      alt={msg.sender_name}
                      className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                    />

                    <div className={`max-w-md space-y-1.5 ${isMe ? 'items-end' : ''}`}>
                      <div className={`flex items-center gap-2 text-[10px] ${isMe ? 'flex-row-reverse justify-end' : ''}`}>
                        <span className="font-semibold text-[#191919] dark:text-white">
                          {isMe ? 'You' : msg.sender_name}
                        </span>
                        <span className="text-[#5F5E5B] dark:text-[#9B9B99]">{msg.timestamp}</span>
                      </div>

                      <div
                        className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-[#0F1E36] text-white rounded-tr-none border border-[#0F1E36]'
                            : 'inset text-[#37352F] dark:text-[#EDEDEC] rounded-tl-none'
                        }`}
                      >
                        <p>{msg.text}</p>
                        {msg.event_id && (
                          <p className="mt-1.5 text-[10px] font-semibold text-[#6EE7B7]">
                            Calendar · {calendarEvents.find(e => e.id === msg.event_id)?.title || 'Event'}
                          </p>
                        )}

                        {msg.attachment && (
                          <div className="mt-2.5 p-2.5 rounded-lg bg-[#0F1E36] border border-[#2B4368] flex items-start gap-2.5">
                            <div className="w-7 h-7 rounded-md bg-[#047857]/30 text-white flex items-center justify-center flex-shrink-0">
                              {msg.attachment.type === 'task' && <CheckSquare className="w-3.5 h-3.5" />}
                              {msg.attachment.type === 'finance' && <DollarSign className="w-3.5 h-3.5" />}
                              {msg.attachment.type === 'blocker' && <AlertOctagon className="w-3.5 h-3.5" />}
                              {msg.attachment.type === 'asset' && <FolderLock className="w-3.5 h-3.5" />}
                              {msg.attachment.type === 'interaction' && <MessageSquare className="w-3.5 h-3.5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="text-[9px] font-semibold uppercase tracking-wider text-[#6EE7B7] block">
                                Attached {msg.attachment.type}
                              </span>
                              <div className="font-semibold truncate text-white">
                                {msg.attachment.title}
                              </div>
                              {msg.attachment.subtitle && (
                                <div className="text-[10px] text-white/70 truncate">
                                  {msg.attachment.subtitle}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <div className="p-3 sm:p-4 border-t border-[#E7E7E4] dark:border-[#303030] bg-[#F7F7F5] dark:bg-[#1C1C1C] space-y-2 rounded-b-xl">
            {selectedAttachment && (
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] border border-[#C9E5DA] dark:border-[#1D5A49] text-xs animate-fade-in">
                <div className="flex items-center gap-2 truncate">
                  <Paperclip className="w-3.5 h-3.5 text-[#047857] dark:text-[#6EE7B7] flex-shrink-0" />
                  <span className="font-semibold text-[#047857] dark:text-[#6EE7B7] truncate">
                    Attached [{selectedAttachment.type}]: {selectedAttachment.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAttachment(null)}
                  className="text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {isAttachDrawerOpen && (
              <div className="glass-dropdown p-3 space-y-3 animate-slide-up">
                <div className="flex items-center justify-between pb-2 border-b border-[#E7E7E4] dark:border-[#303030]">
                  <span className="text-xs font-semibold text-[#191919] dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" />
                    <span>Tag from {activeStartup?.name} OS</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAttachDrawerOpen(false)}
                    className="text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
                  {[
                    { id: 'task', label: 'Tasks', count: startupTasks.length },
                    { id: 'finance', label: 'Receipts', count: startupFinances.length },
                    { id: 'blocker', label: 'Blockers', count: startupBlockers.length },
                    { id: 'asset', label: 'Vault', count: startupAssets.length },
                    { id: 'interaction', label: 'Feedback', count: startupInteractions.length },
                  ].map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setAttachCategory(cat.id as any)}
                      className={`segment px-2.5 py-1 font-medium whitespace-nowrap ${
                        attachCategory === cat.id
                          ? 'segment-active'
                          : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-white/60 dark:hover:bg-white/5'
                      }`}
                    >
                      {cat.label} ({cat.count})
                    </button>
                  ))}
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                  {attachCategory === 'task' &&
                    startupTasks.map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedAttachment({
                            type: 'task',
                            id: t.id,
                            title: t.title,
                            subtitle: `Due ${t.due_date} • Priority: ${t.priority}`,
                          });
                          setIsAttachDrawerOpen(false);
                        }}
                        className="w-full p-2 rounded-lg text-left text-xs inset hover:border-[#047857]/40 truncate"
                      >
                        <div className="font-semibold truncate">{t.title}</div>
                        <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Due {t.due_date}</div>
                      </button>
                    ))}

                  {attachCategory === 'finance' &&
                    startupFinances.map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setSelectedAttachment({
                            type: 'finance',
                            id: f.id,
                            title: f.description,
                            subtitle: `${f.transaction_type === 'income' ? '+' : '-'}$${f.amount.toLocaleString()} (${f.category})`,
                          });
                          setIsAttachDrawerOpen(false);
                        }}
                        className="w-full p-2 rounded-lg text-left text-xs inset hover:border-[#047857]/40 truncate"
                      >
                        <div className="font-semibold truncate">{f.description}</div>
                        <div className="metric text-[10px] text-[#047857] dark:text-[#34D399]">${f.amount.toLocaleString()}</div>
                      </button>
                    ))}

                  {attachCategory === 'blocker' &&
                    startupBlockers.map(b => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedAttachment({
                            type: 'blocker',
                            id: b.id,
                            title: b.description,
                            subtitle: `Severity: ${b.severity} • ${b.resolved ? 'Resolved' : 'Active Roadblock'}`,
                          });
                          setIsAttachDrawerOpen(false);
                        }}
                        className="w-full p-2 rounded-lg text-left text-xs inset hover:border-[#047857]/40 truncate"
                      >
                        <div className="font-semibold truncate">{b.description}</div>
                        <div className="text-[10px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5] uppercase">{b.severity} severity</div>
                      </button>
                    ))}

                  {attachCategory === 'asset' &&
                    startupAssets.map(a => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setSelectedAttachment({
                            type: 'asset',
                            id: a.id,
                            title: a.title,
                            subtitle: `Category: ${a.category} • ${a.asset_type}`,
                          });
                          setIsAttachDrawerOpen(false);
                        }}
                        className="w-full p-2 rounded-lg text-left text-xs inset hover:border-[#047857]/40 truncate"
                      >
                        <div className="font-semibold truncate">{a.title}</div>
                        <div className="text-[10px] text-[#2F4D7A] dark:text-[#A8C0E0] capitalize">{a.category}</div>
                      </button>
                    ))}

                  {attachCategory === 'interaction' &&
                    startupInteractions.map(ci => (
                      <button
                        key={ci.id}
                        type="button"
                        onClick={() => {
                          setSelectedAttachment({
                            type: 'interaction',
                            id: ci.id,
                            title: `Feedback: ${ci.customer_name} (${ci.customer_role})`,
                            subtitle: ci.client_notes || ci.handler_report,
                          });
                          setIsAttachDrawerOpen(false);
                        }}
                        className="w-full p-2 rounded-lg text-left text-xs inset hover:border-[#047857]/40 truncate"
                      >
                        <div className="font-semibold truncate">{ci.customer_name}</div>
                        <div className="text-[10px] text-[#5F5E5B] dark:text-[#B8B8B6]">{ci.interaction_type}</div>
                      </button>
                    ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAttachDrawerOpen(prev => !prev)}
                title="Tag stuff from startup environment (Task, Receipt, Blocker, Vault item)"
                className="btn-press p-2.5 rounded-lg glass-pill text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#047857] dark:hover:text-[#34D399] hover:bg-white/70 dark:hover:bg-white/5"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                placeholder={
                  activeDmUser
                    ? `Message ${activeDmUser.full_name}...`
                    : `Message ${activeChannel?.name || 'channel'}...`
                }
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                className="field flex-1 px-4 py-2.5 text-xs"
              />

              {calendarEvents.filter(e => e.project_id === activeStartup?.id).length > 0 && (
                <select
                  value={selectedEventId}
                  onChange={e => setSelectedEventId(e.target.value)}
                  aria-label="Reference a calendar event"
                  className="field max-w-[160px] px-2 py-2.5 text-xs"
                >
                  <option value="">No event</option>
                  {calendarEvents
                    .filter(e => e.project_id === activeStartup?.id)
                    .map(e => (
                      <option key={e.id} value={e.id}>
                        {e.title}
                      </option>
                    ))}
                </select>
              )}

              <button
                type="submit"
                className="btn-press p-2.5 rounded-lg bg-[#047857] text-white hover:bg-[#065F46]"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {isNewSubgroupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
          <div className="relative w-full max-w-md glass-dropdown p-6 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E4] dark:border-[#303030]">
              <h2 className="text-sm font-semibold text-[#191919] dark:text-white">
                Create {activeStartup?.name} sub room
              </h2>
              <button
                type="button"
                onClick={() => setIsNewSubgroupOpen(false)}
                className="text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubgroupSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                  Channel name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g., growth-sprint, dev-sync"
                    value={newSubgroupName}
                    onChange={e => setNewSubgroupName(e.target.value)}
                    className="field w-full pl-8 pr-3 py-2 text-xs"
                  />
                  <Hash className="w-3.5 h-3.5 text-[#5F5E5B] dark:text-[#9B9B99] absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="What is this sub room focused on?"
                  value={newSubgroupDesc}
                  onChange={e => setNewSubgroupDesc(e.target.value)}
                  className="field w-full px-3 py-2 text-xs resize-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">
                  Members in this room
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {filteredProfiles.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setNewSubgroupMembers(prev =>
                          prev.includes(m.id) ? prev.filter(id => id !== m.id) : [...prev, m.id]
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border ${
                        newSubgroupMembers.includes(m.id)
                          ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                          : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B] dark:text-[#B8B8B6]'
                      }`}
                    >
                      @{m.full_name.split(' ')[0]}
                      {newSubgroupMembers.includes(m.id) && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
                <button
                  type="button"
                  onClick={() => setIsNewSubgroupOpen(false)}
                  className="px-3.5 py-1.5 text-xs text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-press px-4 py-1.5 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46]"
                >
                  Create sub room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditChannelOpen && editingChannel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
          <div className="relative w-full max-w-md glass-dropdown p-6 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E4] dark:border-[#303030]">
              <h2 className="text-sm font-semibold text-[#191919] dark:text-white">
                Manage sub room
              </h2>
              <button type="button" onClick={() => setIsEditChannelOpen(false)} aria-label="Close" className="text-[#5F5E5B] hover:text-[#191919]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Room name</label>
                <input value={editChannelName} onChange={e => setEditChannelName(e.target.value)} className="field w-full px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Description</label>
                <textarea rows={2} value={editChannelDesc} onChange={e => setEditChannelDesc(e.target.value)} className="field w-full px-3 py-2 text-xs resize-none" />
              </div>
              <div>
                <span className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Members</span>
                <div className="flex flex-wrap gap-1.5">
                  {filteredProfiles.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setEditChannelMembers(prev =>
                          prev.includes(m.id) ? prev.filter(id => id !== m.id) : [...prev, m.id]
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border ${
                        editChannelMembers.includes(m.id)
                          ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                          : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                      }`}
                    >
                      @{m.full_name.split(' ')[0]}
                      {editChannelMembers.includes(m.id) && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
                <button type="button" onClick={() => setIsEditChannelOpen(false)} className="px-3.5 py-1.5 text-xs text-[#5F5E5B] hover:text-[#191919]">Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    updateChannel(editingChannel.id, {
                      name: editChannelName.trim(),
                      description: editChannelDesc.trim(),
                      member_ids: editChannelMembers,
                    });
                    setIsEditChannelOpen(false);
                  }}
                  className="btn-press px-4 py-1.5 rounded-lg bg-[#047857] text-white text-xs font-semibold"
                >
                  Save room
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <EditMemberModal
        member={editingMember}
        isOpen={isEditMemberOpen}
        onClose={() => setIsEditMemberOpen(false)}
      />

      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        startupId={activeStartup?.id || ''}
      />
    </div>
  );
};
