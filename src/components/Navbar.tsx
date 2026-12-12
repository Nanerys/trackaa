import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TrackaaLogo } from './TrackaaLogo';
import { SupportModal } from './SupportModal';
import { supabase } from '../lib/supabase';
import {
  Plus,
  Check,
  Bell,
  HelpCircle,
  Sun,
  Moon,
  ChevronDown,
  Layers,
  MessageSquare,
  Settings as SettingsIcon,
  LogOut,
} from 'lucide-react';

interface NavbarProps {
  onOpenNewStartup?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenNewStartup }) => {
  const {
    startups,
    tasks,
    calendarEvents,
    currentStartupId,
    setCurrentStartupId,
    currentStartup,
    theme,
    toggleTheme,
    isAuthenticated,
    currentUser,
    profiles,
    logout,
  } = useApp();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportTab, setSupportTab] = useState<'faq' | 'message'>('faq');
  const [supportTicketId, setSupportTicketId] = useState<string | null>(null);
  const [supportTickets, setSupportTickets] = useState<
    Array<{ id: string; subject: string; reply: string | null; conversation: Array<{ sender: string }> }>
  >([]);
  const [viewedNotifications, setViewedNotifications] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('trackaa_viewed_notifications') || '[]');
    } catch {
      return [];
    }
  });
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const switcherRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const memberStartups = startups.filter(
    s => !currentUser.startup_ids || currentUser.startup_ids.includes(s.id)
  );
  const totalUnread = profiles.reduce((sum, p) => sum + (p.unread_count || 0), 0);
  const assignedTasks = tasks.filter(
    t =>
      !t.completed &&
      (t.assigned_to === currentUser.id ||
        (t.visibility === 'personal' && t.project_id === currentStartupId))
  ).length;
  useEffect(() => {
    localStorage.setItem('trackaa_viewed_notifications', JSON.stringify(viewedNotifications));
  }, [viewedNotifications]);

  const upcomingEvents = calendarEvents.filter(
    e => e.event_date >= new Date().toISOString().split('T')[0]
  ).length;
  useEffect(() => {
    if (!isAuthenticated) return;
    void supabase
      .from('support_tickets')
      .select('id,subject,reply,conversation')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setSupportTickets((data || []) as typeof supportTickets));
  }, [isAuthenticated, currentUser.id]);

  const supportReplies = supportTickets.filter(
    ticket =>
      Boolean(ticket.reply) ||
      (ticket.conversation || []).some(entry => entry.sender === 'admin')
  );
  const notifications: Array<{ id: string; label: string; path: string; ticketId?: string }> = [
    ...profiles
      .filter(p => (p.unread_count || 0) > 0)
      .map(p => ({
        id: `msg-${p.id}`,
        label: `${p.unread_count} unread message${p.unread_count === 1 ? '' : 's'} from ${p.full_name}`,
        path: '/comms',
      })),
    ...tasks
      .filter(t => !t.completed && t.assigned_to === currentUser.id)
      .map(t => ({
        id: `task-${t.id}`,
        label: `Assigned: ${t.title}`,
        path: `/startups/${t.project_id}`,
      })),
    ...calendarEvents
      .filter(e => e.event_date >= new Date().toISOString().split('T')[0])
      .map(e => ({
        id: `event-${e.id}`,
        label: `Upcoming: ${e.title} · ${e.event_date}`,
        path: `/startups/${e.project_id}`,
      })),
    ...supportReplies.map(ticket => ({
      id: `support-${ticket.id}`,
      label: `Support reply: ${ticket.subject}`,
      path: '__support__',
      ticketId: ticket.id,
    })),
  ];

  const unviewedNotifications = notifications.filter(
    notification => !viewedNotifications.includes(notification.id)
  );
  const hasNotifications = unviewedNotifications.length > 0;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isCurrent = (path: string) => {
    if (path === '/dashboard' && (location.pathname === '/dashboard' || location.pathname === '/')) {
      return true;
    }
    return location.pathname.startsWith(path);
  };

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#0F1E36] dark:text-[#A8C0E0]'
        : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-[#F7F7F5] dark:hover:bg-[#252525] hover:text-[#191919] dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#191919]/90 backdrop-blur border-b border-[#E9E9E7] dark:border-[#2F2F2F] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand & Venture Switcher */}
        <div className="flex items-center gap-4">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center">
            <TrackaaLogo size="sm" />
          </Link>

          {isAuthenticated && memberStartups.length > 0 && (
            <div className="relative" ref={switcherRef}>
              <button
                type="button"
                onClick={() => setSwitcherOpen(prev => !prev)}
                className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#E9E9E7] dark:border-[#2F2F2F] hover:bg-[#F7F7F5] dark:hover:bg-[#252525] transition-colors text-xs font-medium text-[#37352F] dark:text-[#D4D4D2]"
              >
                {currentStartup?.logo_url ? (
                  <img
                    src={currentStartup.logo_url}
                    alt={currentStartup.name}
                    className="w-4 h-4 rounded object-cover"
                  />
                ) : (
                  <span className="w-4 h-4 rounded bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] flex items-center justify-center font-semibold text-[9px]">
                    {currentStartup?.name.charAt(0)}
                  </span>
                )}
                <span className="max-w-[130px] truncate">{currentStartup?.name || 'Select startup'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-50 transition-transform ${switcherOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {switcherOpen && (
                <div className="absolute left-0 mt-2 w-64 glass-dropdown rounded-lg p-1.5 z-50 animate-slide-up">
                  <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#5F5E5B] dark:text-[#B8B8B6]">
                    Your startups
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-0.5">
                    {memberStartups.map(s => {
                      const isActive = s.id === currentStartupId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setCurrentStartupId(s.id);
                            setSwitcherOpen(false);
                            navigate(`/startups/${s.id}`);
                          }}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#0F1E36] dark:text-[#A8C0E0]'
                              : 'text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#2A2A2A]'
                          }`}
                        >
                          {s.logo_url ? (
                            <img src={s.logo_url} alt={s.name} className="w-6 h-6 rounded object-cover" />
                          ) : (
                            <div className="w-6 h-6 rounded bg-[#F1F1EF] dark:bg-[#2A2A2A] flex items-center justify-center text-xs font-semibold">
                              {s.name.charAt(0)}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="truncate">{s.name}</div>
                            <div className="text-[10px] capitalize text-[#5F5E5B] dark:text-[#B8B8B6]">
                              {s.stage.replace('_', ' ')}
                            </div>
                          </div>
                          {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-[#6EE7B7]" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="pt-1.5 mt-1.5 border-t border-[#E9E9E7] dark:border-[#2F2F2F]">
                    <button
                      type="button"
                      onClick={() => {
                        setSwitcherOpen(false);
                        onOpenNewStartup?.();
                      }}
                      className="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-[#047857] dark:text-[#6EE7B7] hover:bg-[#EAF4F0] dark:hover:bg-[#123B31] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Launch new startup</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Center: Primary Navigation */}
        {isAuthenticated ? (
          <nav className="flex items-center gap-1">
            <Link to="/dashboard" className={navLinkClass(isCurrent('/dashboard'))}>
              <Layers className="w-4 h-4" />
              <span>Startups</span>
            </Link>

            <Link to="/comms" className={`${navLinkClass(isCurrent('/comms'))} relative`}>
              <MessageSquare className="w-4 h-4" />
              <span>Comms</span>
              {totalUnread > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#B91C1C] text-white font-semibold text-[9px] flex items-center justify-center">
                  {totalUnread}
                </span>
              )}
            </Link>

            <Link to="/settings" className={navLinkClass(isCurrent('/settings'))}>
              <SettingsIcon className="w-4 h-4" />
              <span>Settings</span>
            </Link>
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5F5E5B] dark:text-[#B8B8B6]">
            <a href="#how-it-works" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#vision" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Vision
            </a>
          </div>
        )}

        {/* Right: Actions, Theme, & User Profile */}
        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <>
              <button
                type="button"
                aria-label="Help and FAQs"
                onClick={() => {
                  setSupportTab('faq');
                  setSupportTicketId(null);
                  setSupportOpen(true);
                }}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-[#F1F1EF] dark:hover:bg-[#2A2A2A] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </>
          )}
          {isAuthenticated && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(prev => !prev)}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                title={`${totalUnread} unread message(s) · ${assignedTasks} open assigned task(s) · ${upcomingEvents} upcoming event(s) · ${supportReplies.length} support repl${supportReplies.length === 1 ? 'y' : 'ies'}`}
                className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-[#F1F1EF] dark:hover:bg-[#2A2A2A] hover:text-[#191919] dark:hover:text-white transition-colors"
              >
                <Bell className={`w-4 h-4 ${hasNotifications ? 'text-[#047857] dark:text-[#34D399]' : ''}`} />
                {hasNotifications && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B91C1C] ring-2 ring-white dark:ring-[#191919]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 glass-dropdown p-1.5 z-50 animate-slide-up">
                  <div className="eyebrow px-2.5 py-1.5 border-b border-[#E7E7E4] dark:border-[#303030] mb-1">
                    Notifications
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] px-2.5 py-3 text-center">
                      You're all caught up.
                    </p>
                  ) : (
                    notifications.map(item => {
                      const isViewed = viewedNotifications.includes(item.id);
                      return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setViewedNotifications(prev =>
                            prev.includes(item.id) ? prev : [...prev, item.id]
                          );
                          setNotificationsOpen(false);
                          if (item.path === '__support__') {
                            setSupportTab('message');
                            setSupportTicketId(item.ticketId || null);
                            setSupportOpen(true);
                            return;
                          }
                          navigate(item.path);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-md text-[11px] flex items-center gap-2 hover:bg-[#F7F7F5] dark:hover:bg-[#252525] ${
                          isViewed
                            ? 'text-[#9B9B99] dark:text-[#7A7A7A]'
                            : 'font-semibold text-[#37352F] dark:text-[#D4D4D2]'
                        }`}
                      >
                        {!isViewed && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#047857] flex-shrink-0" />
                        )}
                        <span className="flex-1">{item.label}</span>
                        {isViewed && <Check className="w-3 h-3 flex-shrink-0" />}
                      </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5F5E5B] dark:text-[#B8B8B6] hover:bg-[#F1F1EF] dark:hover:bg-[#2A2A2A] hover:text-[#191919] dark:hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAuthenticated ? (
            <>
              {onOpenNewStartup && (
                <button
                  type="button"
                  onClick={onOpenNewStartup}
                  className="btn-press hidden sm:inline-flex h-9 items-center justify-center gap-2 px-3.5 ml-1 shrink-0 whitespace-nowrap rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]"
                >
                  <Plus className="w-4 h-4 stroke-[2.25]" />
                  <span>New startup</span>
                </button>
              )}

              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(prev => !prev)}
                  className="flex items-center gap-2 p-0.5 rounded-full hover:ring-2 hover:ring-[#047857]/30 transition-all"
                >
                  <img
                    src={
                      currentUser.avatar_url ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'
                    }
                    alt={currentUser.full_name}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 glass-dropdown rounded-lg p-1.5 z-50 animate-slide-up">
                    <div className="px-2.5 py-2 border-b border-[#E9E9E7] dark:border-[#2F2F2F] mb-1">
                      <div className="text-xs font-semibold text-[#191919] dark:text-white truncate">
                        {currentUser.full_name}
                      </div>
                      <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] truncate">{currentUser.email}</div>
                    </div>

                    <Link
                      to="/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#2A2A2A] transition-colors"
                    >
                      <SettingsIcon className="w-3.5 h-3.5" />
                      <span>Preferences</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-[#B91C1C] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1D1D] transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F1F1EF] dark:hover:bg-[#2A2A2A] transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] transition-colors"
              >
                <span>Get started</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      <SupportModal
        isOpen={supportOpen}
        initialTab={supportTab}
        initialTicketId={supportTicketId}
        onClose={() => setSupportOpen(false)}
      />
    </header>
  );
};
