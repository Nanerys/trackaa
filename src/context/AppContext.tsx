import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  EAGLE_KEYS,
  emptySnapshot,
  ensureProfile,
  loadEntities,
  syncEntities,
  type EagleSnapshot,
} from '../lib/eagle';
import {
  Startup,
  Task,
  TaskColumn,
  Blocker,
  RoadmapMilestone,
  RoadmapItem,
  CalendarEvent,
  CustomerInteraction,
  StartupAsset,
  StartupFinance,
  Profile,
  StartupStatus,
  StartupStage,
  StatusLadderRung,
  ChatChannel,
  ChatMessage,
  StatusReport,
  UserPermissions,
  ActiveStatus,
} from '../types';
import {
  initialStartups,
  initialTasks,
  initialBlockers,
  initialMilestones,
  initialInteractions,
  initialAssets,
  initialFinances,
  initialProfiles,
  initialChannels,
  initialMessages,
  initialStatusReports,
  defaultAdminPermissions,
  defaultMemberPermissions,
} from '../data/mockData';

export interface PendingInvitation {
  id: string;
  email: string;
  full_name: string | null;
  startup_id: string;
  token: string;
  role: string | null;
  permissions: UserPermissions;
  invited_by: string | null;
  expires_at: string;
  accepted_at: string | null;
}

interface AppContextType {
  // Data
  startups: Startup[];
  tasks: Task[];
  blockers: Blocker[];
  milestones: RoadmapMilestone[];
  interactions: CustomerInteraction[];
  assets: StartupAsset[];
  finances: StartupFinance[];
  profiles: Profile[];
  channels: ChatChannel[];
  messages: ChatMessage[];
  statusReports: StatusReport[];
  roadmapItems: RoadmapItem[];
  calendarEvents: CalendarEvent[];
  integrations: Record<string, boolean>;
  taskColumns: TaskColumn[];
  invitations: PendingInvitation[];

  // Active selection
  currentStartupId: string;
  setCurrentStartupId: (id: string) => void;
  currentStartup: Startup | undefined;

  // Theme & Auth
  theme: 'dark' | 'light';
  themeMode: 'system' | 'dark' | 'light';
  toggleTheme: () => void;
  isAuthenticated: boolean;
  authReady: boolean;
  currentUser: Profile;
  login: (email: string, name?: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name?: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  logout: () => void;
  updateProfile: (updates: Partial<Profile>) => void;
  resetAdminPassword: (newPass: string) => void;

  // Startup Actions
  addStartup: (startup: Omit<Startup, 'id' | 'created_at'>) => string;
  updateStartup: (id: string, updates: Partial<Startup>) => void;
  quickUpdateStatus: (id: string, status: StartupStatus) => void;
  updateStartupStage: (id: string, stage: StartupStage) => void;
  deleteStartup: (id: string) => void;
  updateStartupSettings: (
    id: string,
    updates: {
      name?: string;
      description?: string;
      logo_url?: string;
      website_url?: string;
      settings_access_user_ids?: string[];
    }
  ) => void;

  // Task Actions
  addTask: (task: Omit<Task, 'id' | 'created_at'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, columnId: string) => void;
  addTaskColumn: (name: string) => void;
  renameTaskColumn: (id: string, name: string) => void;
  deleteTaskColumn: (id: string) => void;

  // Blocker Actions
  addBlocker: (blocker: Omit<Blocker, 'id' | 'created_at'>) => void;
  resolveBlocker: (id: string, resolution: string) => void;
  deleteBlocker: (id: string) => void;

  // Milestone Actions
  addMilestone: (milestone: Omit<RoadmapMilestone, 'id'>) => void;
  updateMilestone: (id: string, updates: Partial<RoadmapMilestone>) => void;
  updateMilestoneStatus: (id: string, status: RoadmapMilestone['status']) => void;
  toggleMilestoneCondition: (milestoneId: string, conditionId: string) => void;
  addMilestoneCondition: (milestoneId: string, text: string) => void;
  deleteMilestone: (id: string) => void;

  // Gantt roadmap items
  addRoadmapItem: (
    data: Omit<RoadmapItem, 'id' | 'created_at'>,
    milestones: Array<{ title: string; start_date: string; end_date: string }>
  ) => string;
  updateRoadmapItem: (id: string, updates: Partial<RoadmapItem>) => void;
  deleteRoadmapItem: (id: string) => void;

  // Calendar
  addCalendarEvent: (data: Omit<CalendarEvent, 'id' | 'created_at'>) => void;
  deleteCalendarEvent: (id: string) => void;
  toggleIntegration: (key: string) => void;

  // Status Bulletin Reports (Post-it notes)
  addStatusReport: (content: string, color?: StatusReport['color'], startupId?: string, customColor?: string) => void;
  updateStatusReport: (id: string, updates: Partial<StatusReport>) => void;
  deleteStatusReport: (id: string) => void;

  // Interaction Actions
  addInteraction: (interaction: Omit<CustomerInteraction, 'id' | 'created_at'>) => void;
  updateInteraction: (id: string, updates: Partial<CustomerInteraction>) => void;
  deleteInteraction: (id: string) => void;

  // Asset Actions
  addAsset: (asset: Omit<StartupAsset, 'id' | 'created_at'>) => void;
  updateAsset: (id: string, updates: Partial<StartupAsset>) => void;
  deleteAsset: (id: string) => void;

  // Finance Actions
  addFinance: (finance: Omit<StartupFinance, 'id' | 'created_at'>) => void;
  deleteFinance: (id: string) => void;

  // Comms Actions
  sendMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  createSubgroup: (name: string, description: string, memberIds?: string[]) => ChatChannel;
  updateChannel: (id: string, updates: Partial<ChatChannel>) => void;
  deleteChannel: (id: string) => void;
  toggleUserActiveStatus: (status: ActiveStatus) => void;
  clearUnreadForUser: (userId: string) => void;

  // Team & RBAC
  updateMember: (id: string, updates: Partial<Profile>) => void;
  getInvitation: (token: string) => Promise<Record<string, any> | null>;
  acceptInvitation: (token: string) => Promise<{ error?: string; startup_id?: string }>;
  inviteMember: (data: {
    email: string;
    full_name: string;
    role: string;
    department?: string;
    temporary_password?: string;
    permissions: UserPermissions;
    startup_id: string;
  }) => Profile;

  // Financial Metrics
  getTotalCapitalIn: (projectId: string) => number;
  getTotalExpenses: (projectId: string) => number;
  getNetCash: (projectId: string) => number;
  getMonthlyBurnRate: (projectId: string) => number;
  getEstimatedRunwayMonths: (projectId: string) => number;

  // Computed Metrics
  getStartupProgress: (projectId: string) => number;
  getActiveBlockerCount: (projectId: string) => number;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [startups, setStartups] = useState<Startup[]>(() => {
    const saved = localStorage.getItem('trackaa_startups_v3');
    return saved ? JSON.parse(saved) : initialStartups;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('trackaa_tasks_v3');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [blockers, setBlockers] = useState<Blocker[]>(() => {
    const saved = localStorage.getItem('trackaa_blockers_v3');
    return saved ? JSON.parse(saved) : initialBlockers;
  });

  const [milestones, setMilestones] = useState<RoadmapMilestone[]>(() => {
    const saved = localStorage.getItem('trackaa_milestones_v3');
    return saved ? JSON.parse(saved) : initialMilestones;
  });

  const [statusReports, setStatusReports] = useState<StatusReport[]>(() => {
    const saved = localStorage.getItem('trackaa_status_reports_v3');
    return saved ? JSON.parse(saved) : initialStatusReports;
  });

  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>(() => {
    const saved = localStorage.getItem('trackaa_roadmap_items_v3');
    return saved ? JSON.parse(saved) : [];
  });

  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('trackaa_calendar_events_v3');
    return saved ? JSON.parse(saved) : [];
  });

  const [integrations, setIntegrations] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('trackaa_integrations_v3');
    return saved ? JSON.parse(saved) : {};
  });

  const [taskColumns, setTaskColumns] = useState<TaskColumn[]>(() => {
    const saved = localStorage.getItem('trackaa_task_columns_v3');
    return saved
      ? JSON.parse(saved)
      : [
          { id: 'now', name: 'Now', order: 0 },
          { id: 'next', name: 'Next', order: 1 },
          { id: 'later', name: 'Later', order: 2 },
        ];
  });

  const [interactions, setInteractions] = useState<CustomerInteraction[]>(() => {
    const saved = localStorage.getItem('trackaa_interactions_v3');
    return saved ? JSON.parse(saved) : initialInteractions;
  });

  const [assets, setAssets] = useState<StartupAsset[]>(() => {
    const saved = localStorage.getItem('trackaa_assets_v3');
    return saved ? JSON.parse(saved) : initialAssets;
  });

  const [finances, setFinances] = useState<StartupFinance[]>(() => {
    const saved = localStorage.getItem('trackaa_finances_v3');
    return saved ? JSON.parse(saved) : initialFinances;
  });

  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem('trackaa_profiles_v3');
    const list: Profile[] = saved ? JSON.parse(saved) : initialProfiles;
    return list.map(p => ({
      ...p,
      startup_ids:
        p.startup_ids ||
        (p.is_admin
          ? initialStartups.map(s => s.id)
          : [initialStartups[0]?.id || 'startup-trackaa']),
    }));
  });

  const [channels, setChannels] = useState<ChatChannel[]>(() => {
    const saved = localStorage.getItem('trackaa_channels_v3');
    return saved ? JSON.parse(saved) : initialChannels;
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('trackaa_messages_v3');
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);

  const [currentStartupId, setCurrentStartupId] = useState<string>(() => {
    return initialStartups[0]?.id || '';
  });

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('trackaa_auth') === 'true';
  });
  const [authReady, setAuthReady] = useState(false);
  const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);
  const loadedUserRef = useRef<string | null>(null);

  const [currentUser, setCurrentUser] = useState<Profile>(() => {
    const saved = localStorage.getItem('trackaa_current_user_v3');
    return saved ? JSON.parse(saved) : initialProfiles[0];
  });

  // Theme follows the operating system until the user overrides it with the header toggle
  const prefersDark = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;

  const [themeMode, setThemeMode] = useState<'system' | 'dark' | 'light'>(() => {
    const saved = localStorage.getItem('trackaa_theme_mode');
    return saved === 'dark' || saved === 'light' ? saved : 'system';
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const savedMode = localStorage.getItem('trackaa_theme_mode');
    if (savedMode === 'dark' || savedMode === 'light') return savedMode;
    return prefersDark() ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem('trackaa_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('trackaa_theme_mode', themeMode);
    if (themeMode !== 'system') return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => setTheme(mq.matches ? 'dark' : 'light');
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem('trackaa_current_user_v3', JSON.stringify(currentUser));
  }, [currentUser]);

  // The blob now holds UI preferences only. Product data lives in EAGLE tables.
  const preferencesRef = useRef<Record<string, unknown>>({});
  preferencesRef.current = { currentUser, currentStartupId, themeMode, integrations };

  // Latest entities plus the last snapshot successfully written to Supabase.
  const entityRef = useRef<EagleSnapshot>(emptySnapshot());
  entityRef.current = {
    startups, tasks, blockers, milestones, interactions, assets, finances,
    channels, messages, statusReports, roadmapItems, taskColumns, calendarEvents,
  } as EagleSnapshot;
  const persistedRef = useRef<EagleSnapshot>(emptySnapshot());

  const refreshEntities = useCallback(async (uid: string) => {
    const { entities, profiles: storedProfiles, invitations: inviteRows } = await loadEntities();
    setStartups(entities.startups as Startup[]);
    setTasks(entities.tasks as Task[]);
    setBlockers(entities.blockers as Blocker[]);
    setMilestones(entities.milestones as RoadmapMilestone[]);
    setInteractions(entities.interactions as CustomerInteraction[]);
    setAssets(entities.assets as StartupAsset[]);
    setFinances(entities.finances as StartupFinance[]);
    setChannels(entities.channels as ChatChannel[]);
    setMessages(entities.messages as ChatMessage[]);
    setStatusReports(entities.statusReports as StatusReport[]);
    setRoadmapItems(entities.roadmapItems as RoadmapItem[]);
    setTaskColumns(entities.taskColumns as TaskColumn[]);
    setCalendarEvents(entities.calendarEvents as CalendarEvent[]);

    const pending = (inviteRows || []).filter(
      (row: PendingInvitation) => !row.accepted_at
    ) as PendingInvitation[];
    setInvitations(pending);
    const pendingProfiles = pending.map(row => ({
      id: `invite-${row.id}`,
      full_name: row.full_name || row.email.split('@')[0],
      email: row.email,
      role: row.role || 'Member',
      department: 'Team',
      hierarchy_path: `${row.full_name || row.email} > Trackaa > ${row.role || 'Member'}`,
      active_status: 'offline' as ActiveStatus,
      unread_count: 0,
      is_admin: false,
      permissions: row.permissions,
      startup_ids: [row.startup_id],
    })) as Profile[];
    setProfiles([...(storedProfiles as Profile[]), ...pendingProfiles]);

    const ownProfile = storedProfiles.find((p: any) => p.user_id === uid);
    if (ownProfile) setCurrentUser({ ...ownProfile, id: uid } as Profile);

    persistedRef.current = entities;
  }, []);

  const applySession = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setIsAuthenticated(false);
      setSupabaseUserId(null);
      setAuthReady(true);
      return;
    }

    const uid = session.user.id;
    const email = session.user.email || '';
    const name =
      (session.user.user_metadata?.full_name as string | undefined) ||
      email.split('@')[0] ||
      'Founder';

    setSupabaseUserId(uid);
    setIsAuthenticated(true);
    localStorage.setItem('trackaa_auth', 'true');
    setCurrentUser(prev => ({ ...prev, id: uid, email: email || prev.email, full_name: name }));

    if (loadedUserRef.current === uid) return;
    loadedUserRef.current = uid;
    setAuthReady(false);

    await ensureProfile(session.user);

    await refreshEntities(uid);

    // UI preferences stay in the blob while EAGLE rolls out.
    const { data: pref } = await supabase
      .from('trackaa_workspaces')
      .select('state')
      .eq('user_id', uid)
      .maybeSingle();
    const saved = pref?.state as Record<string, any> | null;
    if (saved && typeof saved === 'object') {
      if (saved.integrations && typeof saved.integrations === 'object') setIntegrations(saved.integrations);
      if (typeof saved.currentStartupId === 'string') setCurrentStartupId(saved.currentStartupId);
      if (saved.themeMode === 'light' || saved.themeMode === 'dark' || saved.themeMode === 'system') {
        setThemeMode(saved.themeMode);
      }
    } else {
      await supabase.from('trackaa_workspaces').upsert({ user_id: uid, state: preferencesRef.current });
    }
    setAuthReady(true);
  }, [refreshEntities]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) void applySession(data.session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [applySession]);

  // Realtime: teammate changes appear without a manual refresh.
  useEffect(() => {
    if (!supabaseUserId || !authReady) return;
    let timer: number | undefined;
    const scheduleRefresh = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => void refreshEntities(supabaseUserId), 250);
    };

    const channel = supabase
      .channel(`trackaa-workspace-${supabaseUserId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'channels' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'blockers' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assets' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'status_reports' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'startup_memberships' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invitations' }, scheduleRefresh)
      .subscribe();

    const onFocus = () => scheduleRefresh();
    window.addEventListener('focus', onFocus);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('focus', onFocus);
      void supabase.removeChannel(channel);
    };
  }, [supabaseUserId, authReady, refreshEntities]);

  useEffect(() => {
    if (!supabaseUserId || !authReady) return;
    const timer = window.setTimeout(() => {
      void (async () => {
        await syncEntities(persistedRef.current, entityRef.current);
        persistedRef.current = JSON.parse(JSON.stringify(entityRef.current)) as EagleSnapshot;

        // The blob now holds UI preferences only. Product data lives in EAGLE.
        const { error } = await supabase.from('trackaa_workspaces').upsert({
          user_id: supabaseUserId,
          state: preferencesRef.current,
        });
        if (error) console.error('Preference sync failed:', error.message);
      })();
    }, 500);
    return () => window.clearTimeout(timer);
  }, [
    startups, tasks, blockers, milestones, interactions, assets, finances,
    channels, messages, statusReports, roadmapItems, taskColumns,
    calendarEvents, integrations, currentUser, currentStartupId, themeMode, supabaseUserId, authReady,
  ]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('trackaa_startups_v3', JSON.stringify(startups));
  }, [startups]);

  useEffect(() => {
    localStorage.setItem('trackaa_tasks_v3', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('trackaa_blockers_v3', JSON.stringify(blockers));
  }, [blockers]);

  useEffect(() => {
    localStorage.setItem('trackaa_milestones_v3', JSON.stringify(milestones));
  }, [milestones]);

  useEffect(() => {
    localStorage.setItem('trackaa_status_reports_v3', JSON.stringify(statusReports));
  }, [statusReports]);

  useEffect(() => {
    localStorage.setItem('trackaa_roadmap_items_v3', JSON.stringify(roadmapItems));
  }, [roadmapItems]);

  useEffect(() => {
    localStorage.setItem('trackaa_calendar_events_v3', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  useEffect(() => {
    localStorage.setItem('trackaa_integrations_v3', JSON.stringify(integrations));
  }, [integrations]);

  useEffect(() => {
    localStorage.setItem('trackaa_task_columns_v3', JSON.stringify(taskColumns));
  }, [taskColumns]);

  useEffect(() => {
    localStorage.setItem('trackaa_profiles_v3', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('trackaa_channels_v3', JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    localStorage.setItem('trackaa_messages_v3', JSON.stringify(messages));
  }, [messages]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    setTheme(next);
  };

  const updateProfile = (updates: Partial<Profile>) => {
    setCurrentUser(prev => {
      const next = { ...prev, ...updates };
      if (supabaseUserId) {
        void supabase.from('profiles').update({
          email: next.email,
          full_name: next.full_name,
          role: next.role,
          department: next.department,
          hierarchy_path: next.hierarchy_path,
          avatar_url: next.avatar_url,
          active_status: next.active_status,
          unread_count: next.unread_count,
          permissions: next.permissions,
        }).eq('user_id', supabaseUserId).then(({ error }) => {
          if (error) console.error('Profile sync failed:', error.message);
        });
      }
      return next;
    });
    setProfiles(prev =>
      prev.map(p => (p.id === currentUser.id ? { ...p, ...updates } : p))
    );
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message || null };
  };

  const signUp = async (email: string, password: string, name?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name || email.split('@')[0] } },
    });
    return { error: error?.message || null, needsConfirmation: !data.session };
  };

  // One-click demo: signs into the seeded Supabase demo account
  const login = async (email: string, name?: string) => {
    const { error } = await signIn('demo@trackaa.app', 'TrackaaDemo2026!');
    if (!error && email) {
      setCurrentUser(prev => ({
        ...prev,
        full_name: name || prev.full_name,
      }));
    }
    return { error };
  };

  const logout = () => {
    loadedUserRef.current = null;
    setSupabaseUserId(null);
    setIsAuthenticated(false);
    localStorage.removeItem('trackaa_auth');
    void supabase.auth.signOut();
  };

  const resetAdminPassword = (newPass: string) => {
    setCurrentUser(prev => ({
      ...prev,
      temporary_password: newPass,
    }));
    setProfiles(prev =>
      prev.map(p => (p.id === currentUser.id ? { ...p, temporary_password: newPass } : p))
    );
  };

  // Startup actions
  const addStartup = (data: Omit<Startup, 'id' | 'created_at'>): string => {
    const id = `startup-${Date.now()}`;
    const newStartup: Startup = {
      ...data,
      id,
      settings_access_user_ids: [currentUser.id],
      created_at: new Date().toISOString(),
    };

    // Auto-create isolated Common Room for this startup
    const defaultCommonRoom: ChatChannel = {
      id: `common-room-${id}`,
      startup_id: id,
      name: `Common Room (${data.name})`,
      description: `The general town hall for ${data.name} members.`,
      is_common_room: true,
      is_subgroup: false,
      created_by: currentUser.id,
      member_ids: profiles.map(p => p.id),
    };

    setStartups(prev => [newStartup, ...prev]);
    setChannels(prev => [...prev, defaultCommonRoom]);
    setCurrentStartupId(id);
    return id;
  };

  const updateStartup = (id: string, updates: Partial<Startup>) => {
    setStartups(prev =>
      prev.map(s => (s.id === id ? { ...s, ...updates, updated_at: new Date().toISOString() } : s))
    );
  };

  const updateStartupSettings = (
    id: string,
    updates: {
      name?: string;
      description?: string;
      logo_url?: string;
      website_url?: string;
      settings_access_user_ids?: string[];
    }
  ) => {
    setStartups(prev =>
      prev.map(s => (s.id === id ? { ...s, ...updates, updated_at: new Date().toISOString() } : s))
    );
  };

  const quickUpdateStatus = (id: string, status: StartupStatus) => {
    setStartups(prev =>
      prev.map(s => (s.id === id ? { ...s, status, updated_at: new Date().toISOString() } : s))
    );
  };

  const updateStartupStage = (id: string, stage: StartupStage) => {
    setStartups(prev =>
      prev.map(s => (s.id === id ? { ...s, stage, updated_at: new Date().toISOString() } : s))
    );
  };

  const deleteStartup = (id: string) => {
    setStartups(prev => prev.filter(s => s.id !== id));
    if (currentStartupId === id) {
      const remaining = startups.filter(s => s.id !== id);
      if (remaining.length > 0) {
        setCurrentStartupId(remaining[0].id);
      }
    }
  };

  // Task actions
  const addTask = (data: Omit<Task, 'id' | 'created_at'>) => {
    const newTask: Task = {
      ...data,
      id: `task-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const toggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const moveTask = (id: string, columnId: string) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, column_id: columnId } : t)));
  };

  const addTaskColumn = (name: string) => {
    if (!name.trim()) return;
    setTaskColumns(prev => [
      ...prev,
      { id: `column-${Date.now()}`, name: name.trim(), order: prev.length },
    ]);
  };

  const renameTaskColumn = (id: string, name: string) => {
    if (!name.trim()) return;
    setTaskColumns(prev => prev.map(c => (c.id === id ? { ...c, name: name.trim() } : c)));
  };

  const deleteTaskColumn = (id: string) => {
    const fallback = taskColumns.find(c => c.id !== id);
    setTaskColumns(prev => prev.filter(c => c.id !== id));
    setTasks(prev =>
      prev.map(t => (t.column_id === id && fallback ? { ...t, column_id: fallback.id } : t))
    );
  };

  // Blocker actions
  const addBlocker = (data: Omit<Blocker, 'id' | 'created_at'>) => {
    const newBlocker: Blocker = {
      ...data,
      id: `blocker-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setBlockers(prev => [newBlocker, ...prev]);
  };

  const resolveBlocker = (id: string, resolution: string) => {
    setBlockers(prev =>
      prev.map(b =>
        b.id === id
          ? {
              ...b,
              resolved: true,
              resolution,
              resolved_at: new Date().toISOString(),
              resolved_by: currentUser.id,
            }
          : b
      )
    );
  };

  const deleteBlocker = (id: string) => {
    setBlockers(prev => prev.filter(b => b.id !== id));
  };

  // Milestone actions
  const addMilestone = (data: Omit<RoadmapMilestone, 'id'>) => {
    const newMilestone: RoadmapMilestone = {
      ...data,
      id: `m-${Date.now()}`,
    };
    setMilestones(prev => [...prev, newMilestone]);
  };

  const updateMilestone = (id: string, updates: Partial<RoadmapMilestone>) => {
    setMilestones(prev => prev.map(m => (m.id === id ? { ...m, ...updates } : m)));
  };

  const updateMilestoneStatus = (id: string, status: RoadmapMilestone['status']) => {
    const isAchieved = status === 'achieved';
    setMilestones(prev =>
      prev.map(m =>
        m.id === id
          ? {
              ...m,
              status,
              completed_date: isAchieved ? new Date().toISOString().split('T')[0] : undefined,
            }
          : m
      )
    );
  };

  const toggleMilestoneCondition = (milestoneId: string, conditionId: string) => {
    setMilestones(prev =>
      prev.map(m => {
        if (m.id !== milestoneId || !m.conditions) return m;
        const updatedConditions = m.conditions.map(c =>
          c.id === conditionId ? { ...c, completed: !c.completed } : c
        );
        const allCompleted = updatedConditions.every(c => c.completed);
        return {
          ...m,
          conditions: updatedConditions,
          status: allCompleted ? 'achieved' : m.status === 'achieved' ? 'in_progress' : m.status,
          completed_date: allCompleted ? new Date().toISOString().split('T')[0] : undefined,
        };
      })
    );
  };

  const addMilestoneCondition = (milestoneId: string, text: string) => {
    if (!text.trim()) return;
    const newCondition = {
      id: `c-${Date.now()}`,
      text: text.trim(),
      completed: false,
    };
    setMilestones(prev =>
      prev.map(m => {
        if (m.id !== milestoneId) return m;
        return {
          ...m,
          conditions: [...(m.conditions || []), newCondition],
        };
      })
    );
  };

  const deleteMilestone = (id: string) => {
    setMilestones(prev => prev.filter(m => m.id !== id));
  };

  const addRoadmapItem = (
    data: Omit<RoadmapItem, 'id' | 'created_at'>,
    newMilestones: Array<{ title: string; start_date: string; end_date: string }>
  ) => {
    const id = `roadmap-${Date.now()}`;
    setRoadmapItems(prev => [
      ...prev,
      { ...data, id, created_at: new Date().toISOString() },
    ]);
    if (newMilestones.length > 0) {
      setMilestones(prev => [
        ...prev,
        ...newMilestones.map((m, index) => ({
          id: `milestone-${Date.now()}-${index}`,
          project_id: data.project_id,
          title: m.title,
          description: '',
          start_date: m.start_date,
          end_date: m.end_date,
          status: 'planned' as const,
          item_id: id,
        })),
      ]);
    }
    return id;
  };

  const updateRoadmapItem = (id: string, updates: Partial<RoadmapItem>) => {
    setRoadmapItems(prev => prev.map(item => (item.id === id ? { ...item, ...updates } : item)));
  };

  const deleteRoadmapItem = (id: string) => {
    setRoadmapItems(prev => prev.filter(item => item.id !== id));
    setMilestones(prev => prev.filter(m => m.item_id !== id));
  };

  // Status Bulletin Reports (Post-it notes)
  const addCalendarEvent = (data: Omit<CalendarEvent, 'id' | 'created_at'>) => {
    setCalendarEvents(prev => [
      ...prev,
      { ...data, id: `event-${Date.now()}`, created_at: new Date().toISOString() },
    ]);
  };

  const deleteCalendarEvent = (id: string) => {
    setCalendarEvents(prev => prev.filter(e => e.id !== id));
  };

  const toggleIntegration = (key: string) => {
    setIntegrations(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const addStatusReport = (
    content: string,
    color: StatusReport['color'] = 'amber',
    startupId?: string,
    customColor?: string
  ) => {
    if (!content.trim()) return;
    const now = new Date();
    const timeStr = `Today at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const newReport: StatusReport = {
      id: `rep-${Date.now()}`,
      startup_id: startupId || currentStartupId,
      content: content.trim(),
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      created_at: timeStr,
      color,
      customColor,
    };
    setStatusReports(prev => [newReport, ...prev]);
  };

  const updateStatusReport = (id: string, updates: Partial<StatusReport>) => {
    setStatusReports(prev => prev.map(r => (r.id === id ? { ...r, ...updates } : r)));
  };

  const deleteStatusReport = (id: string) => {
    setStatusReports(prev => prev.filter(r => r.id !== id));
  };

  // Interaction actions
  const addInteraction = (data: Omit<CustomerInteraction, 'id' | 'created_at'>) => {
    const newInteraction: CustomerInteraction = {
      ...data,
      id: `ci-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setInteractions(prev => [newInteraction, ...prev]);
  };

  const updateInteraction = (id: string, updates: Partial<CustomerInteraction>) => {
    setInteractions(prev => prev.map(i => (i.id === id ? { ...i, ...updates } : i)));
  };

  const deleteInteraction = (id: string) => {
    setInteractions(prev => prev.filter(i => i.id !== id));
  };

  // Asset actions
  const addAsset = (data: Omit<StartupAsset, 'id' | 'created_at'>) => {
    const newAsset: StartupAsset = {
      ...data,
      id: `asset-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setAssets(prev => [newAsset, ...prev]);
  };

  const updateAsset = (id: string, updates: Partial<StartupAsset>) => {
    setAssets(prev => prev.map(a => (a.id === id ? { ...a, ...updates } : a)));
  };

  const deleteAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  // Finance actions
  const addFinance = (data: Omit<StartupFinance, 'id' | 'created_at'>) => {
    const newFinance: StartupFinance = {
      ...data,
      id: `fin-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setFinances(prev => [newFinance, ...prev]);
  };

  const deleteFinance = (id: string) => {
    setFinances(prev => prev.filter(f => f.id !== id));
  };

  // Comms actions
  const sendMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg-${Date.now()}`,
      timestamp: timeStr,
    };
    setMessages(prev => [...prev, newMsg]);
  };

  const createSubgroup = (name: string, description: string, memberIds?: string[]): ChatChannel => {
    const newChan: ChatChannel = {
      id: `sub-${Date.now()}`,
      startup_id: currentStartupId,
      name: name.startsWith('#') ? name.slice(1) : name,
      description,
      is_common_room: false,
      is_subgroup: true,
      created_by: currentUser.id,
      member_ids: memberIds && memberIds.length > 0 ? memberIds : profiles.map(p => p.id),
    };
    setChannels(prev => [...prev, newChan]);
    return newChan;
  };

  const updateChannel = (id: string, updates: Partial<ChatChannel>) => {
    setChannels(prev => prev.map(c => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteChannel = (id: string) => {
    setChannels(prev => prev.filter(c => c.id !== id));
    setMessages(prev => prev.filter(m => m.channel_id !== id));
  };

  const toggleUserActiveStatus = (status: ActiveStatus) => {
    setCurrentUser(prev => ({ ...prev, active_status: status }));
    setProfiles(prev =>
      prev.map(p => (p.id === currentUser.id ? { ...p, active_status: status } : p))
    );
  };

  const clearUnreadForUser = (userId: string) => {
    setProfiles(prev =>
      prev.map(p => (p.id === userId ? { ...p, unread_count: 0 } : p))
    );
  };

  // Team & RBAC
  const updateMember = (id: string, updates: Partial<Profile>) => {
    setProfiles(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
    if (currentUser.id === id) setCurrentUser(prev => ({ ...prev, ...updates }));
  };

  const getInvitation = useCallback(async (token: string): Promise<Record<string, any> | null> => {
    const { data, error } = await supabase.rpc('eagle_get_invitation', { p_token: token });
    if (error) {
      console.error('Invitation lookup failed:', error.message);
      return null;
    }
    return (data || null) as Record<string, any> | null;
  }, []);

  const acceptInvitation = useCallback(async (token: string) => {
    const { data, error } = await supabase.rpc('eagle_accept_invitation', { p_token: token });
    if (error) return { error: error.message };
    const result = (data || {}) as { error?: string; startup_id?: string };
    if (result.error) return { error: result.error };
    return { startup_id: result.startup_id };
  }, []);

  const inviteMember = (data: {
    email: string;
    full_name: string;
    role: string;
    department?: string;
    temporary_password?: string;
    permissions: UserPermissions;
    startup_id: string;
  }): Profile => {
    const hierarchy = `${data.full_name} > Trackaa > ${data.role} > ${data.department || 'Operations'}`;
    const inviteToken = `${crypto.randomUUID().replace(/-/g, '')}${crypto.randomUUID().replace(/-/g, '').slice(0, 8)}`;
    const newMember: Profile = {
      id: `invite-${Date.now()}`,
      invite_token: inviteToken,
      full_name: data.full_name,
      email: data.email,
      role: data.role,
      department: data.department || 'Team',
      hierarchy_path: hierarchy,
      avatar_url: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 1000)}?auto=format&fit=crop&w=256&q=80`,
      active_status: 'online',
      unread_count: 0,
      is_admin: false,
      permissions: data.permissions,
      startup_ids: [data.startup_id],
    };

    if (supabaseUserId) {
      void supabase
        .from('invitations')
        .insert({
          email: data.email,
          full_name: data.full_name,
          startup_id: data.startup_id,
          role: data.role,
          permissions: data.permissions,
          invited_by: supabaseUserId,
          token: inviteToken,
        })
        .select('*')
        .single()
        .then(({ data: row, error }) => {
          if (error) {
            console.error('Invitation failed:', error.message);
            return;
          }
          if (row) setInvitations(prev => [...prev, row as PendingInvitation]);
        });
    }

    setProfiles(prev => [...prev, newMember]);
    return newMember;
  };

  // Financial calculations
  const getTotalCapitalIn = (projectId: string): number => {
    return finances
      .filter(f => f.project_id === projectId && f.transaction_type === 'income')
      .reduce((sum, f) => sum + f.amount, 0);
  };

  const getTotalExpenses = (projectId: string): number => {
    return finances
      .filter(f => f.project_id === projectId && f.transaction_type === 'expense')
      .reduce((sum, f) => sum + f.amount, 0);
  };

  const getNetCash = (projectId: string): number => {
    return getTotalCapitalIn(projectId) - getTotalExpenses(projectId);
  };

  const getMonthlyBurnRate = (projectId: string): number => {
    const expenses = finances.filter(
      f => f.project_id === projectId && f.transaction_type === 'expense'
    );
    if (expenses.length === 0) return 0;
    const totalExp = expenses.reduce((sum, f) => sum + f.amount, 0);
    return Math.round(totalExp / 2);
  };

  const getEstimatedRunwayMonths = (projectId: string): number => {
    const netCash = getNetCash(projectId);
    const burn = getMonthlyBurnRate(projectId);
    if (burn <= 0) return 24;
    if (netCash <= 0) return 0;
    const months = netCash / burn;
    return Math.min(Math.round(months * 10) / 10, 48);
  };

  const getStartupProgress = (projectId: string): number => {
    const startupTasks = tasks.filter(t => t.project_id === projectId);
    if (startupTasks.length === 0) return 0;
    const completed = startupTasks.filter(t => t.completed).length;
    return Math.round((completed / startupTasks.length) * 100);
  };

  const getActiveBlockerCount = (projectId: string): number => {
    return blockers.filter(b => b.project_id === projectId && !b.resolved).length;
  };

  const resetAllData = () => {
    setStartups(initialStartups);
    setTasks(initialTasks);
    setBlockers(initialBlockers);
    setMilestones(initialMilestones);
    setStatusReports(initialStatusReports);
    setInteractions(initialInteractions);
    setAssets(initialAssets);
    setFinances(initialFinances);
    setProfiles(initialProfiles);
    setChannels(initialChannels);
    setMessages(initialMessages);
    localStorage.clear();
  };

  const currentStartup = startups.find(s => s.id === currentStartupId) || startups[0];

  return (
    <AppContext.Provider
      value={{
        startups,
        tasks,
        blockers,
        milestones,
        interactions,
        assets,
        finances,
        profiles,
        channels,
        messages,
        statusReports,
        roadmapItems,
        taskColumns,
        calendarEvents,
        invitations,
        addCalendarEvent,
        deleteCalendarEvent,
        integrations,
        toggleIntegration,
        currentStartupId,
        setCurrentStartupId,
        currentStartup,
        theme,
        themeMode,
        toggleTheme,
        isAuthenticated,
        authReady,
        currentUser,
        login,
        signIn,
        signUp,
        logout,
        updateProfile,
        resetAdminPassword,
        addStartup,
        updateStartup,
        updateStartupSettings,
        quickUpdateStatus,
        updateStartupStage,
        deleteStartup,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        moveTask,
        addTaskColumn,
        renameTaskColumn,
        deleteTaskColumn,
        addBlocker,
        resolveBlocker,
        deleteBlocker,
        addMilestone,
        updateMilestone,
        updateMilestoneStatus,
        toggleMilestoneCondition,
        addMilestoneCondition,
        deleteMilestone,
        addRoadmapItem,
        updateRoadmapItem,
        deleteRoadmapItem,
        addStatusReport,
        updateStatusReport,
        deleteStatusReport,
        addInteraction,
        updateInteraction,
        deleteInteraction,
        addAsset,
        updateAsset,
        deleteAsset,
        addFinance,
        deleteFinance,
        sendMessage,
        createSubgroup,
        updateChannel,
        deleteChannel,
        toggleUserActiveStatus,
        clearUnreadForUser,
        inviteMember,
        updateMember,
        getInvitation,
        acceptInvitation,
        getTotalCapitalIn,
        getTotalExpenses,
        getNetCash,
        getMonthlyBurnRate,
        getEstimatedRunwayMonths,
        getStartupProgress,
        getActiveBlockerCount,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
