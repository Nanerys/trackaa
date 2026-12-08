import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CustomerInteraction } from '../types';
import { X, MessageSquare, Check } from 'lucide-react';

interface EditInteractionModalProps {
  interaction: CustomerInteraction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditInteractionModal: React.FC<EditInteractionModalProps> = ({
  interaction,
  isOpen,
  onClose,
}) => {
  const { updateInteraction, calendarEvents } = useApp();
  const [customerName, setCustomerName] = useState(interaction?.customer_name || '');
  const [customerRole, setCustomerRole] = useState(interaction?.customer_role || '');
  const [date, setDate] = useState(interaction?.date || new Date().toISOString().split('T')[0]);
  const [interactionType, setInteractionType] = useState(interaction?.interaction_type || 'User Interview');
  const [handlerReport, setHandlerReport] = useState(interaction?.handler_report || '');
  const [clientNotes, setClientNotes] = useState(interaction?.client_notes || '');
  const [eventId, setEventId] = useState(interaction?.event_id || '');

  if (!isOpen || !interaction) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    updateInteraction(interaction.id, {
      customer_name: customerName.trim(),
      customer_role: customerRole.trim(),
      date,
      interaction_type: interactionType,
      handler_report: handlerReport.trim(),
      client_notes: clientNotes.trim(),
      event_id: eventId || undefined,
    });
    onClose();
  };

  const events = calendarEvents.filter(e => e.project_id === interaction.project_id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 animate-fade-in">
      <div className="relative w-full max-w-lg glass-dropdown p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#2F4D7A] dark:text-[#A8C0E0] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-[#191919] dark:text-white">Edit feedback</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[#5F5E5B] hover:text-[#191919]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Customer</label>
              <input value={customerName} onChange={e => setCustomerName(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Role</label>
              <input value={customerRole} onChange={e => setCustomerRole(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Type</label>
              <input value={interactionType} onChange={e => setInteractionType(e.target.value)} className="field w-full px-3 py-2 text-xs" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Insight from conversation</label>
            <textarea rows={3} value={handlerReport} onChange={e => setHandlerReport(e.target.value)} className="field w-full px-3 py-2 text-xs resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#37352F] dark:text-[#D4D4D2] mb-1.5">Direct customer quote</label>
            <textarea rows={2} value={clientNotes} onChange={e => setClientNotes(e.target.value)} className="field w-full px-3 py-2 text-xs resize-none" />
          </div>

          {events.length > 0 && (
            <select value={eventId} onChange={e => setEventId(e.target.value)} className="field w-full px-3 py-2 text-xs">
              <option value="">No calendar event linked</option>
              {events.map(e => (
                <option key={e.id} value={e.id}>{e.title} · {e.event_date}</option>
              ))}
            </select>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E7E4] dark:border-[#303030]">
            <button type="button" onClick={onClose} className="px-3.5 py-1.5 text-xs text-[#5F5E5B] hover:text-[#191919]">Cancel</button>
            <button type="submit" className="btn-press inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46]">
              <Check className="w-3.5 h-3.5" /> Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
