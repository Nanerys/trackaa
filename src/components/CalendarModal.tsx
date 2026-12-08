import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ChevronLeft, ChevronRight, CalendarDays, Plus, Trash2 } from 'lucide-react';

interface CalendarModalProps {
  projectId: string;
  startupName: string;
  isOpen: boolean;
  onClose: () => void;
}

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarModal: React.FC<CalendarModalProps> = ({
  projectId,
  startupName,
  isOpen,
  onClose,
}) => {
  const { calendarEvents, addCalendarEvent, deleteCalendarEvent } = useApp();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [connected, setConnected] = useState(false);

  if (!isOpen) return null;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const start = new Date(firstDay);
  start.setDate(start.getDate() - firstDay.getDay());
  const days: Date[] = [];
  const cursor = new Date(start);
  while (cursor <= lastDay || cursor.getDay() !== 0 || days.length % 7 !== 0) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
    if (days.length > 42) break;
  }

  const key = (d: Date) => d.toISOString().split('T')[0];
  const events = calendarEvents.filter(e => e.project_id === projectId);
  const todayKey = new Date().toISOString().split('T')[0];

  const changeMonth = (delta: number) => setViewDate(new Date(year, month + delta, 1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/30 dark:bg-black/60 animate-fade-in">
      <div className="relative w-full max-w-4xl glass-dropdown p-5 sm:p-7 animate-slide-up max-h-[94vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div>
            <h2 className="text-lg font-semibold text-[#191919] dark:text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#047857] dark:text-[#34D399]" />
              Calendar · {startupName}
            </h2>
            <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
              Events, appointments and milestones for this venture
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConnected(prev => !prev)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border ${
                connected
                  ? 'bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] border-[#C9E5DA]'
                  : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
              }`}
            >
              {connected ? 'Google Calendar connected' : 'Connect Google Calendar'}
            </button>
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]"
            >
              Other calendars
            </button>
            <button type="button" onClick={onClose} aria-label="Close calendar" className="p-1.5 text-[#5F5E5B] hover:text-[#191919]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between my-4">
          <button type="button" onClick={() => changeMonth(-1)} className="w-8 h-8 rounded-lg glass-pill flex items-center justify-center text-[#5F5E5B]">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h3 className="text-sm font-semibold text-[#191919] dark:text-white">
            {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h3>
          <button type="button" onClick={() => changeMonth(1)} className="w-8 h-8 rounded-lg glass-pill flex items-center justify-center text-[#5F5E5B]">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {weekdays.map(day => (
            <div key={day} className="text-center text-[10px] font-semibold uppercase tracking-wider text-[#7A7976] py-1">
              {day}
            </div>
          ))}
          {days.map(day => {
            const dayKey = key(day);
            const dayEvents = events.filter(e => e.event_date === dayKey);
            const inMonth = day.getMonth() === month;
            return (
              <button
                key={dayKey}
                type="button"
                onClick={() => setSelectedDate(dayKey)}
                className={`min-h-[70px] rounded-lg border p-1.5 text-left transition-colors ${
                  selectedDate === dayKey
                    ? 'border-[#047857] bg-[#EAF4F0] dark:bg-[#123B31]'
                    : 'border-[#E7E7E4] dark:border-[#303030] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
                } ${!inMonth ? 'opacity-40' : ''}`}
              >
                <span className={`text-[11px] font-semibold ${dayKey === todayKey ? 'text-[#047857] dark:text-[#34D399]' : 'text-[#37352F] dark:text-[#D4D4D2]'}`}>
                  {day.getDate()}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 2).map(e => (
                    <div key={e.id} className="truncate text-[9px] font-medium px-1 py-0.5 rounded bg-[#0F1E36] text-white dark:bg-[#A8C0E0] dark:text-[#0F1E36]">
                      {e.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <span className="text-[9px] text-[#7A7976]">+{dayEvents.length - 2} more</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
            <div className="text-xs font-semibold text-[#191919] dark:text-white min-w-[110px]">
              {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
              })}
            </div>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="New event or appointment"
              className="field flex-1 px-3 py-2 text-xs"
            />
            <input type="time" value={time} onChange={e => setTime(e.target.value)} className="field px-3 py-2 text-xs" />
            <button
              type="button"
              onClick={() => {
                if (!title.trim()) return;
                addCalendarEvent({
                  project_id: projectId,
                  title: title.trim(),
                  event_date: selectedDate,
                  event_time: time || undefined,
                });
                setTitle('');
              }}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#047857] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          <div className="mt-3 space-y-1.5">
            {events
              .filter(e => e.event_date === selectedDate)
              .map(e => (
                <div key={e.id} className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg inset">
                  <span className="flex-1 text-[#191919] dark:text-white">{e.title}</span>
                  {e.event_time && <span className="text-[11px] text-[#5F5E5B]">{e.event_time}</span>}
                  <button type="button" onClick={() => deleteCalendarEvent(e.id)} aria-label={`Delete ${e.title}`} className="text-[#7A7976] hover:text-[#B91C1C]">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
