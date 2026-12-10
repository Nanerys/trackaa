import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../lib/supabase';
import { X, HelpCircle, MessageSquare, Send, CheckCircle2 } from 'lucide-react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'faq' | 'message';
  initialTicketId?: string | null;
}

const faqs = [
  {
    q: 'How do I move work between columns?',
    a: 'Drag a task card from Now to Next or Later. You can also add your own columns and rename them.',
  },
  {
    q: 'Where do I see my runway?',
    a: 'Open the Finance tab inside a startup. It shows your live balance, capital in, total burn and runway in months.',
  },
  {
    q: 'Can I keep a task private?',
    a: 'Yes. Switch the Tasks board to My to-dos. Those tasks are only visible to you.',
  },
  {
    q: 'How do I add events and appointments?',
    a: 'Open the calendar button in the startup header. Add an event on a chosen day, and it appears in your notifications.',
  },
  {
    q: 'Who can see a file in the Assets Vault?',
    a: 'Choose the whole team or selected people when you add or edit an asset. Links open in a new tab and files ask before downloading.',
  },
  {
    q: 'How do invitations work?',
    a: 'Invited members only see the startup they were invited to. Ask an admin for access to another venture.',
  },
];

type Ticket = {
  id: string;
  subject: string;
  message: string;
  status: string;
  reply: string | null;
  conversation: Array<{ sender: string; message: string; created_at: string }>;
  created_at: string;
};

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'faq',
  initialTicketId = null,
}) => {
  const [tab, setTab] = useState<'faq' | 'message'>(initialTab);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [openTicketId, setOpenTicketId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setOpenTicketId(initialTicketId);
    void supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      void supabase
        .from('support_tickets')
        .select('id,subject,message,status,reply,conversation,created_at')
        .eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .then(({ data: rows }) => setTickets((rows || []) as Ticket[]));
    });
  }, [isOpen, initialTab, initialTicketId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!subject.trim() || !message.trim()) return;
    setSending(true);
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setError('Sign in to send a support message.');
      setSending(false);
      return;
    }
    const { error: insertError } = await supabase.from('support_tickets').insert({
      user_id: data.user.id,
      email: data.user.email || '',
      subject: subject.trim(),
      message: message.trim(),
      conversation: [
        {
          sender: 'user',
          message: message.trim(),
          created_at: new Date().toISOString(),
        },
      ],
    });
    setSending(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setSent(true);
    setSubject('');
    setMessage('');
    setTickets(prev => [
      {
        id: `local-${Date.now()}`,
        subject: subject.trim(),
        message: message.trim(),
        status: 'open',
        reply: null,
        conversation: [
          {
            sender: 'user',
            message: message.trim(),
            created_at: new Date().toISOString(),
          },
        ],
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const sendUserReply = async (ticket: Ticket) => {
    if (!replyDraft.trim()) return;
    const entry = {
      sender: 'user',
      message: replyDraft.trim(),
      created_at: new Date().toISOString(),
    };
    const conversation = [...(ticket.conversation || []), entry];
    const { error: updateError } = await supabase
      .from('support_tickets')
      .update({ conversation, status: 'open' })
      .eq('id', ticket.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setTickets(prev => prev.map(t => (t.id === ticket.id ? { ...t, conversation } : t)));
    setReplyDraft('');
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
      <div className="relative w-full max-w-xl glass-dropdown p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-4 border-b border-[#047857]/25">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#2F4D7A] dark:text-[#A8C0E0] flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#191919] dark:text-white">Help and support</h2>
              <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Quick answers or a message to the team</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close help" className="text-[#5F5E5B] hover:text-[#191919]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 my-4 p-1 rounded-lg bg-[#F1F1EF] dark:bg-[#262626]">
          <button
            type="button"
            onClick={() => setTab('faq')}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold ${
              tab === 'faq' ? 'bg-white dark:bg-[#3A3A3A] text-[#191919] dark:text-white shadow-sm' : 'text-[#5F5E5B] dark:text-[#B8B8B6]'
            }`}
          >
            FAQs
          </button>
          <button
            type="button"
            onClick={() => setTab('message')}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold ${
              tab === 'message' ? 'bg-white dark:bg-[#3A3A3A] text-[#191919] dark:text-white shadow-sm' : 'text-[#5F5E5B] dark:text-[#B8B8B6]'
            }`}
          >
            Message support
          </button>
        </div>

        {tab === 'faq' ? (
          <div className="space-y-2">
            {faqs.map(item => (
              <div key={item.q} className="p-3 rounded-lg inset">
                <div className="text-xs font-semibold text-[#191919] dark:text-white">{item.q}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5F5E5B] dark:text-[#B8B8B6]">{item.a}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Subject</label>
                <input
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="What do you need help with?"
                  className="field w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Message</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Tell us what happened..."
                  className="field w-full px-3 py-2 text-xs resize-none"
                />
              </div>
              {error && <p className="text-[11px] font-medium text-[#B91C1C]">{error}</p>}
              {sent && (
                <p className="text-[11px] font-medium text-[#047857] dark:text-[#34D399] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Sent. The admin team can see your ticket.
                </p>
              )}
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46] disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                {sending ? 'Sending...' : 'Send message'}
              </button>
            </form>

            {tickets.length > 0 && (
              <div className="pt-3 border-t border-[#047857]/25">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#191919] dark:text-white mb-2">
                  <MessageSquare className="w-3.5 h-3.5 text-[#047857]" />
                  Your messages
                </div>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {tickets.map(ticket => {
                    const expanded = openTicketId === ticket.id;
                    const thread = ticket.conversation || [];
                    return (
                      <div key={ticket.id} className="rounded-lg inset overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenTicketId(expanded ? null : ticket.id);
                            setReplyDraft('');
                          }}
                          className="w-full p-2.5 flex items-center justify-between gap-2 text-left"
                        >
                          <span className="text-xs font-semibold text-[#191919] dark:text-white">{ticket.subject}</span>
                          <span className="text-[10px] font-medium text-[#047857] dark:text-[#34D399] capitalize">
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </button>
                        {expanded && (
                          <div className="px-2.5 pb-2.5 space-y-1.5 border-t border-[#047857]/25 pt-2">
                            {thread.length === 0 && (
                              <p className="text-[11px] text-[#5F5E5B] text-center py-2">No messages yet.</p>
                            )}
                            {thread.map((entry, idx) => (
                              <div
                                key={idx}
                                className={`max-w-[85%] px-2.5 py-1.5 rounded-lg text-[11px] leading-relaxed ${
                                  entry.sender === 'admin'
                                    ? 'ml-auto bg-[#EAF4F0] dark:bg-[#123B31] text-[#0F1E36] dark:text-[#A8C0E0]'
                                    : 'mr-auto bg-white dark:bg-[#262626] border border-[#E7E7E4] dark:border-[#303030] text-[#37352F] dark:text-[#D4D4D2]'
                                }`}
                              >
                                <div className="text-[9px] font-semibold uppercase tracking-wider opacity-60 mb-0.5">
                                  {entry.sender === 'admin' ? 'Trackaa support' : 'You'}
                                </div>
                                {entry.message}
                              </div>
                            ))}
                            {ticket.reply && thread.length === 0 && (
                              <div className="ml-auto max-w-[85%] px-2.5 py-1.5 rounded-lg text-[11px] bg-[#EAF4F0] dark:bg-[#123B31] text-[#0F1E36] dark:text-[#A8C0E0]">
                                Trackaa support: {ticket.reply}
                              </div>
                            )}
                            <div className="flex items-center gap-1.5 pt-1">
                              <input
                                value={replyDraft}
                                onChange={e => setReplyDraft(e.target.value)}
                                placeholder="Write a follow-up..."
                                className="field flex-1 px-2.5 py-1.5 text-[11px]"
                              />
                              <button
                                type="button"
                                onClick={() => sendUserReply(ticket)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#047857] text-white text-[10px] font-semibold"
                              >
                                Send
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
