import { supabase } from './supabase';

// EAGLE persistence layer. RLS on each table is the source of truth for what a
// signed-in user may read or change; the client only sends rows it already has
// in state. The workspace blob is now used for UI preferences only.

export type EagleKey =
  | 'startups'
  | 'tasks'
  | 'blockers'
  | 'milestones'
  | 'interactions'
  | 'assets'
  | 'finances'
  | 'channels'
  | 'messages'
  | 'statusReports'
  | 'roadmapItems'
  | 'taskColumns'
  | 'calendarEvents';

export type EagleSnapshot = Record<EagleKey, any[]>;

export const EAGLE_TABLES: Record<EagleKey, string> = {
  startups: 'startups',
  tasks: 'tasks',
  blockers: 'blockers',
  milestones: 'milestones',
  interactions: 'interactions',
  assets: 'assets',
  finances: 'finances',
  channels: 'channels',
  messages: 'messages',
  statusReports: 'status_reports',
  roadmapItems: 'roadmap_items',
  taskColumns: 'task_columns',
  calendarEvents: 'calendar_events',
};

// Profiles are loaded but not diff-synced: only the signed-in user's own profile
// is writable, and that is handled explicitly by updateProfile().
export const EAGLE_KEYS = Object.keys(EAGLE_TABLES) as EagleKey[];

const JSON_FIELDS: Partial<Record<EagleKey, string[]>> = {
  startups: ['settings_access_user_ids'],
  tasks: ['tagged_member_ids', 'attachments'],
  blockers: ['attachments'],
  milestones: ['conditions'],
  interactions: ['attachment_urls'],
  assets: ['tags', 'allowed_member_ids'],
  channels: ['member_ids'],
};

const toDb = (key: EagleKey, rows: any[]): any[] =>
  rows.map(row => {
    const copy: Record<string, any> = { ...row };
    for (const field of JSON_FIELDS[key] || []) {
      if (copy[field] === undefined || copy[field] === null) copy[field] = [];
    }
    if (key === 'statusReports') {
      copy.custom_color = copy.customColor ?? null;
      delete copy.customColor;
    }
    return copy;
  });

const fromDb = (key: EagleKey, rows: any[]): any[] => {
  if (key === 'statusReports') {
    return rows.map(({ custom_color, ...row }) => ({ ...row, customColor: custom_color ?? null }));
  }
  return rows;
};

/** Read every entity the current user is allowed to see in one RLS-scoped request. */
export async function loadEntities(): Promise<{
  entities: EagleSnapshot;
  profiles: any[];
  invitations: any[];
}> {
  const { data, error } = await supabase.rpc('eagle_load_workspace');
  if (error) {
    console.error('EAGLE load failed:', error.message);
    return { entities: emptySnapshot(), profiles: [], invitations: [] };
  }

  const payload = (data || {}) as Record<string, any[]>;
  const entities = {} as EagleSnapshot;
  for (const key of EAGLE_KEYS) entities[key] = fromDb(key, payload[key] || []);

  return {
    entities,
    profiles: payload.profiles || [],
    invitations: payload.invitations || [],
  };
}

/** Write only rows that changed since the last successful sync, and delete removed rows. */
export async function syncEntities(previous: EagleSnapshot, next: EagleSnapshot): Promise<void> {
  await Promise.all(
    EAGLE_KEYS.map(async key => {
      const before = new Map((previous[key] || []).map(row => [row.id, row]));
      const afterRows = toDb(key, next[key] || []);
      const after = new Map(afterRows.map(row => [row.id, row]));

      const changed = afterRows.filter(row => {
        const prior = before.get(row.id);
        return !prior || JSON.stringify(prior) !== JSON.stringify(row);
      });
      const removed = [...before.keys()].filter(id => !after.has(id));

      if (changed.length) {
        const { error } = await supabase.from(EAGLE_TABLES[key]).upsert(changed);
        if (error) console.error(`EAGLE sync ${key} failed:`, error.message);
      }
      if (removed.length) {
        const { error } = await supabase.from(EAGLE_TABLES[key]).delete().in('id', removed);
        if (error) console.error(`EAGLE delete ${key} failed:`, error.message);
      }
    }),
  );
}

export const emptySnapshot = (): EagleSnapshot =>
  EAGLE_KEYS.reduce((acc, key) => {
    acc[key] = [];
    return acc;
  }, {} as EagleSnapshot);

/** Make sure a signed-in user has a real profile row in EAGLE. */
export async function ensureProfile(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): Promise<void> {
  const { data: existing, error: readError } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (readError) return;
  if (existing) return;

  await supabase.from('profiles').upsert({
    id: user.id,
    user_id: user.id,
    email: user.email || '',
    full_name: (user.user_metadata?.full_name as string) || user.email?.split('@')[0] || 'Founder',
    role: 'Founder',
    permissions: {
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
      canManageStartupSettings: true,
    },
  });
}
