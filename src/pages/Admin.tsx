import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  LogOut,
  Search,
  ShieldCheck,
  Users,
  Layers,
  CheckCircle2,
  AlertOctagon,
  MessageSquare,
  CalendarDays,
  Trash2,
  X,
} from 'lucide-react';

type WorkspaceRow = {
  user_id: string;
  state: Record<string, any>;
  updated_at: string;
};

type Ticket = {
  id: string;
  user_id: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  reply: string | null;
  conversation: Array<{ sender: string; message: string; created_at: string }>;
  created_at: string;
};

const countArray = (value: unknown) => (Array.isArray(value) ? value.length : 0);
const asArray = (value: unknown): any[] => (Array.isArray(value) ? value : []);

export const Admin: React.FC = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [workspaces, setWorkspaces] = useState<WorkspaceRow[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<WorkspaceRow | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [chatTicket, setChatTicket] = useState<Ticket | null>(null);
  const [chatReply, setChatReply] = useState('');

  const loadWorkspaces = async () => {
    const { data, error: fetchError } = await supabase
      .from('trackaa_workspaces')
      .select('user_id,state,updated_at');
    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setWorkspaces((data || []) as WorkspaceRow[]);
  };

  const loadTickets = async () => {
    const { data, error: fetchError } = await supabase
      .from('support_tickets')
      .select('id,user_id,email,subject,message,status,reply,conversation,created_at')
      .order('created_at', { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setTickets((data || []) as Ticket[]);
  };

  const handleTicketUpdate = async (ticket: Ticket, status: string, reply: string) => {
    const { error: updateError } = await supabase
      .from('support_tickets')
      .update({ status, reply: reply || null, updated_at: new Date().toISOString() })
      .eq('id', ticket.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await loadTickets();
  };

  const handleChatReply = async (ticket: Ticket) => {
    if (!chatReply.trim()) return;
    const entry = {
      sender: 'admin',
      message: chatReply.trim(),
      created_at: new Date().toISOString(),
    };
    const conversation = [...(ticket.conversation || []), entry];
    const { error: updateError } = await supabase
      .from('support_tickets')
      .update({
        conversation,
        reply: chatReply.trim(),
        status: ticket.status === 'open' ? 'in_progress' : ticket.status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setChatReply('');
    await loadTickets();
  };

  const userNameForTicket = (ticket: Ticket) => {
    const match = workspaces.find(row => row.user_id === ticket.user_id);
    return match?.state?.currentUser?.full_name || 'Trackaa user';
  };

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      const user = data.user;
      if (user && user.app_metadata?.role === 'admin') {
        setIsAdmin(true);
        await Promise.all([loadWorkspaces(), loadTickets()]);
      } else if (user) {
        await supabase.auth.signOut();
      }
      setChecking(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }
    const { data } = await supabase.auth.getUser();
    if (data.user?.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut();
      setError('This account does not have admin access.');
      setLoading(false);
      return;
    }
    setIsAdmin(true);
    await Promise.all([loadWorkspaces(), loadTickets()]);
    setLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setWorkspaces([]);
    setSelected(null);
  };

  const handleRemove = async (row: WorkspaceRow) => {
    if (!window.confirm(`Remove the workspace of ${row.state?.currentUser?.email || row.user_id}?`)) {
      return;
    }
    const { error: deleteError } = await supabase
      .from('trackaa_workspaces')
      .delete()
      .eq('user_id', row.user_id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setSelected(null);
    await loadWorkspaces();
  };

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-[#5F5E5B]">Checking admin access...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#191919] flex items-center justify-center p-4">
        <div className="w-full max-w-md glass-panel p-7">
          <div className="mb-6 text-xs font-semibold text-[#5F5E5B] dark:text-[#9B9B99] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" />
            Separate admin access
          </div>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-lg bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#2F4D7A] dark:text-[#A8C0E0] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#191919] dark:text-white">Admin login</h1>
              <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Trackaa workspace administration</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@trackaa.app"
                className="field w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="field w-full px-3 py-2 text-xs"
              />
            </div>
            {error && <p className="text-[11px] font-medium text-[#B91C1C]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46] disabled:opacity-60"
            >
              {loading ? 'Checking access...' : 'Sign in to admin'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#047857]/25 text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] space-y-0.5">
            <p>Admin demo: admin@trackaa.app / TrackaaAdmin2026!</p>
          </div>
        </div>
      </div>
    );
  }

  const completedTasks = workspaces.reduce(
    (sum, row) => sum + asArray(row.state?.tasks).filter(t => t.completed).length,
    0
  );
  const resolvedBlockers = workspaces.reduce(
    (sum, row) => sum + asArray(row.state?.blockers).filter(b => b.resolved).length,
    0
  );
  const totalFeedback = workspaces.reduce((sum, row) => sum + countArray(row.state?.interactions), 0);
  const totalEvents = workspaces.reduce((sum, row) => sum + countArray(row.state?.calendarEvents), 0);
  const totalVentures = workspaces.reduce((sum, row) => sum + countArray(row.state?.startups), 0);

  const filtered = workspaces.filter(row => {
    const user = row.state?.currentUser || {};
    return `${user.full_name || ''} ${user.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const stats = [
    ['Users', workspaces.length, Users],
    ['Ventures', totalVentures, Layers],
    ['Tasks completed', completedTasks, CheckCircle2],
    ['Blockers resolved', resolvedBlockers, AlertOctagon],
    ['Feedback logged', totalFeedback, MessageSquare],
    ['Calendar events', totalEvents, CalendarDays],
  ] as const;

  return (
    <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#191919] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#191919] dark:text-white">
              Admin dashboard
            </h1>
            <p className="mt-1 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
              Users and product insights across all Trackaa workspaces
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#047857]/25 text-xs font-semibold text-[#5F5E5B] hover:text-[#191919]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] dark:bg-[#3A1D1D] border border-[#FECACA] dark:border-[#5A2A2A] rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {stats.map(([label, value, Icon]) => (
            <div key={label} className="glass-panel p-4 border-t-2 border-t-[#047857]">
              <Icon className="w-4 h-4 text-[#047857] dark:text-[#6EE7B7] mb-2" />
              <div className="text-xl font-semibold text-[#0F1E36] dark:text-[#A8C0E0]">{value}</div>
              <div className="text-[10px] text-[#5F5E5B] dark:text-[#9B9B99] uppercase tracking-wider mt-0.5">
                {label}
              </div>
            </div>
          ))}
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#191919] dark:text-white">Users</h2>
            <div className="relative max-w-xs">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#5F5E5B]" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search users..."
                className="field w-full pl-8 pr-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-[#7A7976] border-b border-[#047857]/25">
                  <th className="pb-3 font-semibold">Founder</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">Ventures</th>
                  <th className="pb-3 font-semibold">Tasks</th>
                  <th className="pb-3 font-semibold">Feedback</th>
                  <th className="pb-3 font-semibold">Last active</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#047857]/15">
                {filtered.map(row => {
                  const user = row.state?.currentUser || {};
                  return (
                    <tr key={row.user_id} className="hover:bg-[#F7F7F5] dark:hover:bg-[#252525]">
                      <td className="py-3 font-semibold text-[#191919] dark:text-white">{user.full_name || 'Founder'}</td>
                      <td className="py-3 text-[#5F5E5B] dark:text-[#B8B8B6]">{user.email || 'Unknown'}</td>
                      <td className="py-3">{countArray(row.state?.startups)}</td>
                      <td className="py-3">
                        {asArray(row.state?.tasks).filter(t => t.completed).length}/{countArray(row.state?.tasks)}
                      </td>
                      <td className="py-3">{countArray(row.state?.interactions)}</td>
                      <td className="py-3 text-[#7A7976]">
                        {new Date(row.updated_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(row)}
                          className="text-[11px] font-semibold text-[#047857] dark:text-[#34D399] hover:underline"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-xs text-[#5F5E5B] py-6 text-center">No users match this search.</p>
            )}
          </div>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-4 h-4 text-[#047857] dark:text-[#6EE7B7]" />
            <h2 className="text-sm font-semibold text-[#191919] dark:text-white">Support tickets</h2>
            <span className="text-[11px] text-[#7A7976]">{tickets.length} total</span>
          </div>

          {tickets.length === 0 ? (
            <p className="text-xs text-[#5F5E5B] dark:text-[#9B9B99] py-4 text-center">
              No support messages yet.
            </p>
          ) : (
            <div className="space-y-3">
              {tickets.map(ticket => (
                <div key={ticket.id} className="p-3 rounded-lg inset space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-[#191919] dark:text-white">{ticket.subject}</div>
                      <div className="text-[10px] text-[#7A7976]">
                        {userNameForTicket(ticket)} · {ticket.email} · {new Date(ticket.created_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </div>
                    </div>
                    <select
                      value={ticket.status}
                      onChange={e => {
                        const nextStatus = e.target.value;
                        void handleTicketUpdate(ticket, nextStatus, ticket.reply || '');
                      }}
                      className="field px-3 py-1.5 text-[11px]"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  <p className="text-[11px] text-[#37352F] dark:text-[#D4D4D2] line-clamp-2">{ticket.message}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setChatTicket(ticket);
                      setChatReply('');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#047857]/30 text-[11px] font-semibold text-[#047857] dark:text-[#34D399] hover:bg-[#EAF4F0] dark:hover:bg-[#123B31]"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Open chat
                    {(ticket.conversation || []).length > 0 &&
                      ` (${(ticket.conversation || []).length} messages)`}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
          <div className="relative w-full max-w-lg glass-dropdown p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-[#047857]/25">
              <div>
                <h2 className="text-sm font-semibold text-[#191919] dark:text-white">
                  {selected.state?.currentUser?.full_name || 'Founder'}
                </h2>
                <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                  {selected.state?.currentUser?.email || 'Unknown'}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="text-[#5F5E5B] hover:text-[#191919]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7A7976]">Ventures</span>
                <div className="mt-1 space-y-1">
                  {asArray(selected.state?.startups).map((startup, idx) => (
                    <div key={idx} className="text-xs px-2 py-1.5 rounded-md inset text-[#37352F] dark:text-[#D4D4D2]">
                      {startup.name} ({startup.stage})
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  ['Tasks', countArray(selected.state?.tasks)],
                  ['Blockers', countArray(selected.state?.blockers)],
                  ['Events', countArray(selected.state?.calendarEvents)],
                ].map(([label, value]) => (
                  <div key={String(label)} className="p-2 rounded-lg inset">
                    <div className="text-sm font-semibold text-[#0F1E36] dark:text-[#A8C0E0]">{value}</div>
                    <div className="text-[10px] text-[#7A7976] uppercase tracking-wider">{label}</div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleRemove(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FEF2F2] dark:bg-[#3A1D1D] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold border border-[#FECACA] dark:border-[#5A2A2A]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {chatTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
          <div className="relative w-full max-w-lg glass-dropdown p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-[#047857]/25">
              <div>
                <h2 className="text-sm font-semibold text-[#191919] dark:text-white">{chatTicket.subject}</h2>
                <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                  {userNameForTicket(chatTicket)} · {chatTicket.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatTicket(null)}
                aria-label="Close chat"
                className="text-[#5F5E5B] hover:text-[#191919]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-2 max-h-72 overflow-y-auto">
              {(chatTicket.conversation || []).length === 0 && (
                <p className="text-[11px] text-[#5F5E5B] text-center py-3">
                  No conversation recorded. The user message was: {chatTicket.message}
                </p>
              )}
              {(chatTicket.conversation || []).map((entry, idx) => (
                <div
                  key={idx}
                  className={`max-w-[85%] px-3 py-2 rounded-lg text-xs leading-relaxed ${
                    entry.sender === 'admin'
                      ? 'ml-auto bg-[#0F1E36] text-white'
                      : 'mr-auto bg-[#F1F1EF] dark:bg-[#262626] border border-[#047857]/25 text-[#37352F] dark:text-[#D4D4D2]'
                  }`}
                >
                  <div className="text-[9px] font-semibold uppercase tracking-wider opacity-70 mb-0.5">
                    {entry.sender === 'admin' ? 'You' : userNameForTicket(chatTicket)}
                  </div>
                  {entry.message}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#047857]/25">
              <input
                value={chatReply}
                onChange={e => setChatReply(e.target.value)}
                placeholder="Write a reply..."
                className="field flex-1 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => handleChatReply(chatTicket)}
                className="px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
