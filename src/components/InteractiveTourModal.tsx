import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TrackaaMark } from './TrackaaLogo';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
  Layers,
  Flag,
  MessageSquare,
  FolderLock,
  DollarSign,
  Users,
  Paperclip,
  Send,
  Plus,
  CalendarDays,
  Search,
  Bell,
  Wallet,
} from 'lucide-react';

interface InteractiveTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InteractiveTourModal: React.FC<InteractiveTourModalProps> = ({ isOpen, onClose }) => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Slide 1: lifecycle stage
  const [mockStage, setMockStage] = useState('Private Beta');

  // Slide 2: kanban tasks
  const [taskScope, setTaskScope] = useState<'team' | 'personal'>('team');
  const [mockTasks, setMockTasks] = useState([
    { id: 1, title: 'Send revised SAFE memo', done: true, column: 'now' },
    { id: 2, title: 'Review five customer interviews', done: false, column: 'now' },
    { id: 3, title: 'Plan beta launch email', done: false, column: 'next' },
    { id: 4, title: 'Research bookkeeping tools', done: false, column: 'later' },
  ]);

  // Slide 3: roadmap
  const mockRoadmap = [
    {
      id: 'launch',
      title: 'Public launch',
      color: '#047857',
      dates: '12 Nov to 12 Dec',
      description: 'Get the product ready for a public launch and announce it to our waitlist.',
      milestones: [
        { id: 'm1', title: 'Landing page live', done: true },
        { id: 'm2', title: 'Launch email sent', done: false },
      ],
    },
    {
      id: 'beta',
      title: 'Beta testing',
      color: '#0F1E36',
      dates: '12 Nov to 29 Nov',
      description: 'Work with ten design partners and fix the biggest issues before launch.',
      milestones: [{ id: 'm3', title: 'Five interviews done', done: false }],
    },
    {
      id: 'fundraise',
      title: 'Fundraise',
      color: '#B45309',
      dates: '1 Dec to 31 Dec',
      description: 'Close the pre-seed round with a short list of lead investors.',
      milestones: [{ id: 'm4', title: 'Investor updates sent', done: false }],
    },
  ];
  const [selectedRoadmapId, setSelectedRoadmapId] = useState('launch');
  const [completedMilestones, setCompletedMilestones] = useState<string[]>(['m1']);

  // Slide 4: feedback
  const [expandedFeedback, setExpandedFeedback] = useState<string | null>('f1');
  const [feedbackSearch, setFeedbackSearch] = useState('');

  // Slide 5: assets
  const [assetVisibility, setAssetVisibility] = useState<'team' | 'selected'>('team');

  // Slide 6: finance
  const [mockBurn, setMockBurn] = useState(8500);
  const mockCash = 157000;
  const calculatedRunway = (mockCash / mockBurn).toFixed(1);

  // Slide 7: comms
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'Mirabel Kalu',
      text: 'I attached the latest investor deck in Assets Vault for review.',
    },
    {
      id: 2,
      sender: 'You',
      text: 'Thanks. I will review it before our call tomorrow.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  const handleNext = () => {
    if (currentSlide < slides.length - 1) setCurrentSlide(prev => prev + 1);
    else void handleLaunchWorkspace();
  };

  const handlePrev = () => {
    if (currentSlide > 0) setCurrentSlide(prev => prev - 1);
  };

  const handleLaunchWorkspace = async () => {
    const { error } = await login('demo@trackaa.app', 'Demo Founder');
    onClose();
    navigate(error ? '/auth' : '/dashboard');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen) return null;

  const slides = [
    {
      id: 'overview',
      tabTitle: 'Startup home',
      icon: Layers,
      badge: 'Step 1 of 7, Startup home',
      title: 'See your whole startup on one page',
      description:
        'Your progress, blockers, runway, customer feedback and lifecycle stage sit together. Change the stage pill when your venture moves forward.',
      takeaway: 'You always know where the startup stands without opening five tools.',
    },
    {
      id: 'tasks',
      tabTitle: 'Tasks',
      icon: CheckCircle2,
      badge: 'Step 2 of 7, Daily work',
      title: 'Plan work in Now, Next and Later',
      description:
        'Tasks live on a kanban board. Switch between team tasks and your own to-dos, then tick a card when it is done.',
      takeaway: 'The board keeps today, this week and someday clearly apart.',
    },
    {
      id: 'roadmap',
      tabTitle: 'Roadmap',
      icon: Flag,
      badge: 'Step 3 of 7, Roadmap',
      title: 'Draw your plan on a calendar timeline',
      description:
        'Colour coded workstreams stretch from their start date to their end date. Click an item to read its description and manage its milestones.',
      takeaway: 'Every big goal has a visible plan, not just a name.',
    },
    {
      id: 'feedback',
      tabTitle: 'Feedback',
      icon: MessageSquare,
      badge: 'Step 4 of 7, Customer feedback',
      title: 'Keep customer quotes close to the work',
      description:
        'Feedback rows stay short until you open them. Search by name, read the quote, and open any attached file when you need it.',
      takeaway: 'You can find what a customer said in seconds.',
    },
    {
      id: 'assets',
      tabTitle: 'Assets Vault',
      icon: FolderLock,
      badge: 'Step 5 of 7, Files and links',
      title: 'Give important files one safe home',
      description:
        'Store decks, legal files and links in the Assets Vault. Choose who can see each item. Files ask before downloading and links open in a new tab.',
      takeaway: 'No more hunting through chat for the latest deck.',
    },
    {
      id: 'finance',
      tabTitle: 'Finance',
      icon: Wallet,
      badge: 'Step 6 of 7, Money',
      title: 'Know your balance and runway at a glance',
      description:
        'Trackaa keeps a running balance from your transactions. Move the burn slider to see how long your cash can last.',
      takeaway: 'No spreadsheet panic before investor calls.',
    },
    {
      id: 'comms',
      tabTitle: 'Comms and team',
      icon: Users,
      badge: 'Step 7 of 7, Working together',
      title: 'Talk in the context of the work',
      description:
        'Each startup has a Common Room and sub rooms. Tag tasks, blockers, files and calendar events in chat, and see alerts in the notification bell.',
      takeaway: 'Your team talks about work, not around it.',
    },
  ];

  const activeSlideData = slides[currentSlide];
  const selectedRoadmap = mockRoadmap.find(item => item.id === selectedRoadmapId) || mockRoadmap[0];
  const visibleFeedback = [
    { id: 'f1', name: 'Katherine Meyer', role: 'Managing Director', quote: 'We waste four hours every Monday just reconciling updates.', note: 'She wants one place to see blockers and runway.' },
    { id: 'f2', name: 'Marcus Chen', role: 'Tech Lead', quote: 'The kanban board made our week feel manageable.', note: 'He uses Now and Next every morning.' },
  ].filter(item => `${item.name} ${item.quote}`.toLowerCase().includes(feedbackSearch.toLowerCase()));

  const toggleMockTask = (id: number) =>
    setMockTasks(prev => prev.map(task => (task.id === id ? { ...task, done: !task.done } : task)));

  const handleSendMockChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { id: Date.now(), sender: 'You', text: chatInput.trim() },
    ]);
    setChatInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/30 dark:bg-black/60 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-5xl glass-dropdown rounded-2xl p-6 sm:p-8 shadow-xl border border-[#E7E7E4] dark:border-[#303030] animate-slide-up my-auto max-h-[94vh] flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-[#E7E7E4] dark:border-[#303030]">
          <div className="flex items-center gap-3">
            <TrackaaMark size={36} className="rounded-lg" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[#191919] dark:text-white">
                  Trackaa product tour
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7]">
                  Click and try each preview
                </span>
              </div>
              <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                A quick look at what you get inside Trackaa
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F5E5B] dark:text-[#9B9B99] hover:text-[#191919] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-3 flex items-center gap-1.5 overflow-x-auto border-b border-[#E7E7E4] dark:border-[#303030]">
          {slides.map((slide, idx) => {
            const Icon = slide.icon;
            const isActive = currentSlide === idx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'segment-active'
                    : 'bg-[#F1F1EF] dark:bg-[#262626] text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{slide.tabTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center flex-1 min-h-[360px]">
          <div className="lg:col-span-5 space-y-4 text-left">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-medium bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#2F4D7A] dark:text-[#A8C0E0] uppercase tracking-wider">
              {activeSlideData.badge}
            </span>
            <h3 className="text-2xl sm:text-3xl font-semibold text-[#191919] dark:text-white leading-tight">
              {activeSlideData.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#5F5E5B] dark:text-[#B8B8B6] leading-relaxed">
              {activeSlideData.description}
            </p>
            <div className="p-3.5 rounded-xl bg-[#EAF4F0] dark:bg-[#123B31] border border-[#C9E5DA] dark:border-[#1D5A49] text-xs font-medium text-[#0F1E36] dark:text-[#A8C0E0]">
              {activeSlideData.takeaway}
            </div>
            <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] flex items-center gap-1.5 pt-1">
              <Sparkles className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" />
              <span>Try the preview on the right.</span>
            </div>
          </div>

          <div
            className="lg:col-span-7 p-4 sm:p-5 rounded-xl border border-[#E7E7E4] dark:border-[#303030] min-h-[320px]"
            style={{
              background:
                'linear-gradient(135deg, rgba(4,120,87,0.07) 0%, rgba(15,30,54,0.04) 55%, transparent 100%), var(--bg-surface)',
            }}
          >
            {currentSlide === 0 && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E7E7E4] dark:border-[#303030]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] flex items-center justify-center font-semibold text-[#047857] dark:text-[#6EE7B7]">
                      T
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] dark:text-white">Trackaa</div>
                      <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">Target launch, 15 December</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEF2F2] dark:bg-[#3A1D1D] text-[#B91C1C] dark:text-[#FCA5A5] border border-[#FECACA] dark:border-[#5A2A2A]">
                    Critical
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  {[
                    ['Execution progress', '25%'],
                    ['Active blockers', '1'],
                    ['Estimated runway', '22 months'],
                    ['Customer feedback', '3'],
                  ].map(([label, value], idx) => (
                    <div
                      key={label}
                      className={`p-2.5 rounded-lg bg-white dark:bg-[#202020] border border-[#E7E7E4] dark:border-[#303030] border-t-2 ${
                        idx % 2 === 0
                          ? 'border-t-[#047857] dark:border-t-[#6EE7B7]'
                          : 'border-t-[#0F1E36] dark:border-t-[#A8C0E0]'
                      }`}
                    >
                      <div className="text-[10px] uppercase tracking-wider text-[#7A7976]">{label}</div>
                      <div className="text-sm font-semibold text-[#0F1E36] dark:text-[#A8C0E0] mt-0.5">{value}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-[#5F5E5B] dark:text-[#9B9B99] mb-1.5">
                    Lifecycle stage, click to change
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Idea', 'Private Beta', 'Seed', 'Series A'].map(stage => (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => setMockStage(stage)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                          mockStage === stage
                            ? 'navy-soft border-[#CBD6E6] text-[#2F4D7A] dark:text-[#A8C0E0]'
                            : 'bg-white dark:bg-[#202020] border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                        }`}
                      >
                        {stage}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentSlide === 1 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#F1F1EF] dark:bg-[#262626]">
                    {(['team', 'personal'] as const).map(scope => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => setTaskScope(scope)}
                        className={`px-3 py-1.5 rounded-md text-[11px] font-semibold ${
                          taskScope === scope
                            ? 'segment-active'
                            : 'text-[#5F5E5B] dark:text-[#B8B8B6]'
                        }`}
                      >
                        {scope === 'team' ? 'Team tasks' : 'My to-dos'}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] text-[#5F5E5B] dark:text-[#9B9B99]">Click a card to tick it</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[['now', 'Now'], ['next', 'Next'], ['later', 'Later']].map(([id, label]) => (
                    <div key={id} className="p-2 rounded-lg bg-white dark:bg-[#202020] border border-[#E7E7E4] dark:border-[#303030]">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5F5E5B] dark:text-[#B8B8B6] mb-2">
                        {label}
                      </div>
                      <div className="space-y-1.5">
                        {mockTasks
                          .filter(task => task.column === id)
                          .map(task => (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => toggleMockTask(task.id)}
                              className="w-full text-left p-2 rounded-md inset flex items-start gap-1.5 text-[10px] leading-snug"
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 ${
                                  task.done ? 'bg-[#047857] border-[#047857] text-white' : 'border-[#D4D4D2] dark:border-[#4A4A4A]'
                                }`}
                              >
                                {task.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              <span className={task.done ? 'line-through text-[#7A7976]' : 'text-[#37352F] dark:text-[#D4D4D2]'}>
                                {task.title}
                              </span>
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentSlide === 2 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] text-[#5F5E5B] dark:text-[#9B9B99]">
                  <span>November 2026 to December 2026</span>
                  <span>Click a workstream</span>
                </div>
                <div className="space-y-2">
                  {mockRoadmap.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedRoadmapId(item.id)}
                      className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-colors ${
                        selectedRoadmapId === item.id
                          ? 'border-[#047857] bg-[#F7F7F5] dark:bg-[#252525]'
                          : 'border-[#E7E7E4] dark:border-[#303030] bg-white dark:bg-[#202020]'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                      <span className="text-xs font-semibold text-[#191919] dark:text-white flex-1">{item.title}</span>
                      <span className="text-[10px] text-[#7A7976]">{item.dates}</span>
                    </button>
                  ))}
                </div>
                <div className="p-3 rounded-lg inset space-y-2">
                  <div className="text-xs font-semibold text-[#191919] dark:text-white">
                    {selectedRoadmap.title}
                  </div>
                  <p className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">{selectedRoadmap.description}</p>
                  {selectedRoadmap.milestones.map(milestone => {
                    const done = completedMilestones.includes(milestone.id);
                    return (
                      <div
                        key={milestone.id}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md border text-[11px] ${
                          done
                            ? 'bg-[#EAF4F0] dark:bg-[#123B31] border-[#C9E5DA] dark:border-[#1D5A49] text-[#047857] dark:text-[#6EE7B7]'
                            : 'bg-white dark:bg-[#202020] border-[#E7E7E4] dark:border-[#303030] text-[#37352F] dark:text-[#D4D4D2]'
                        }`}
                      >
                        <span className="flex-1">{milestone.title}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setCompletedMilestones(prev =>
                              done ? prev.filter(id => id !== milestone.id) : [...prev, milestone.id]
                            )
                          }
                          className="text-[10px] font-semibold hover:underline"
                        >
                          {done ? 'Reopen' : 'Complete'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {currentSlide === 3 && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#5F5E5B] dark:text-[#9B9B99]" />
                  <input
                    value={feedbackSearch}
                    onChange={e => setFeedbackSearch(e.target.value)}
                    placeholder="Search feedback..."
                    className="field w-full pl-8 pr-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  {visibleFeedback.map(feedback => {
                    const isExpanded = expandedFeedback === feedback.id;
                    return (
                      <div key={feedback.id} className="rounded-lg bg-white dark:bg-[#202020] border border-[#E7E7E4] dark:border-[#303030] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedFeedback(isExpanded ? null : feedback.id)}
                          className="w-full px-3 py-2.5 flex items-center gap-2 text-left"
                        >
                          <ChevronRight className={`w-3.5 h-3.5 text-[#5F5E5B] transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-[#191919] dark:text-white">{feedback.name}</div>
                            <div className="text-[10px] text-[#5F5E5B] dark:text-[#9B9B99] truncate">{feedback.role}</div>
                          </div>
                        </button>
                        {isExpanded && (
                          <div className="px-3 pb-3 space-y-2">
                            <blockquote className="p-2.5 rounded-md bg-[#EAF0F8] dark:bg-[#1B2B45] border-l-2 border-[#0F1E36] dark:border-[#A8C0E0] text-xs italic text-black dark:text-[#EDEDEC]">
                              {feedback.quote}
                            </blockquote>
                            <div className="text-[10px] text-[#5F5E5B] dark:text-[#9B9B99] flex items-center gap-1.5">
                              <Paperclip className="w-3 h-3" />
                              {feedback.note}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {visibleFeedback.length === 0 && (
                    <p className="text-[11px] text-center text-[#5F5E5B] py-4">Nothing matches that search.</p>
                  )}
                </div>
              </div>
            )}

            {currentSlide === 4 && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  {(['team', 'selected'] as const).map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setAssetVisibility(option)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border ${
                        assetVisibility === option
                          ? 'navy-soft border-[#CBD6E6] text-[#2F4D7A] dark:text-[#A8C0E0]'
                          : 'border-[#E7E7E4] dark:border-[#303030] text-[#5F5E5B]'
                      }`}
                    >
                      {option === 'team' ? 'Whole team' : 'Selected people'}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { title: 'Pre-seed pitch deck', type: 'PDF', action: 'Download' },
                    { title: 'Investor deck link', type: 'LINK', action: 'Open link' },
                    { title: 'SAFE agreement', type: 'PDF', action: 'Download' },
                    { title: 'Brand guidelines', type: 'LINK', action: 'Open link' },
                  ].map(asset => (
                    <div key={asset.title} className="p-2.5 rounded-lg bg-white dark:bg-[#202020] border border-[#E7E7E4] dark:border-[#303030] flex items-center gap-2">
                      <FolderLock className="w-4 h-4 text-[#2F4D7A] dark:text-[#A8C0E0] flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-[#191919] dark:text-white truncate">{asset.title}</div>
                        <div className="text-[10px] text-[#7A7976]">{asset.type}</div>
                      </div>
                      <span className="text-[10px] font-semibold text-[#047857] dark:text-[#34D399] whitespace-nowrap">{asset.action}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#5F5E5B] dark:text-[#9B9B99]">
                  Visibility is set to {assetVisibility === 'team' ? 'the whole team' : 'selected people only'}.
                </p>
              </div>
            )}

            {currentSlide === 5 && (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5B] dark:text-[#9B9B99]">
                      Current balance
                    </div>
                    <div className="text-3xl font-semibold text-[#0F1E36] dark:text-[#A8C0E0] mt-1">
                      ${mockCash.toLocaleString()}
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#34D399] flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#202020] border border-[#E7E7E4] dark:border-[#303030]">
                    <div className="text-[#5F5E5B] dark:text-[#9B9B99]">Capital in</div>
                    <div className="font-semibold text-[#047857] dark:text-[#34D399]">$150,000</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#202020] border border-[#E7E7E4] dark:border-[#303030]">
                    <div className="text-[#5F5E5B] dark:text-[#9B9B99]">Total burn</div>
                    <div className="font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">$12,500</div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-[#5F5E5B] dark:text-[#9B9B99]">Monthly burn</span>
                    <span className="font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                      ${mockBurn.toLocaleString()} per month
                    </span>
                  </div>
                  <input
                    type="range"
                    min="4000"
                    max="20000"
                    step="500"
                    value={mockBurn}
                    onChange={e => setMockBurn(parseInt(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                  <div className="flex items-center justify-between mt-3 text-xs">
                    <span className="text-[#5F5E5B] dark:text-[#9B9B99]">Runway</span>
                    <span className="font-semibold text-[#047857] dark:text-[#34D399]">{calculatedRunway} months</span>
                  </div>
                </div>
              </div>
            )}

            {currentSlide === 6 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E7E7E4] dark:border-[#303030]">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#047857] dark:text-[#34D399]" />
                    <span className="text-xs font-semibold text-[#191919] dark:text-white">Common Room</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-[#2F4D7A] dark:text-[#A8C0E0]" />
                    <Bell className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" />
                    <span className="text-[10px] text-[#5F5E5B] dark:text-[#9B9B99]">Events and alerts</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['Common Room', 'dev-team', 'Investor updates'].map(room => (
                    <span key={room} className="px-2 py-1 rounded-md text-[10px] font-medium bg-[#EAF0F8] dark:bg-[#1B2B45] text-[#2F4D7A] dark:text-[#A8C0E0]">
                      {room}
                    </span>
                  ))}
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {chatMessages.map(message => (
                    <div key={message.id} className="p-2.5 rounded-lg inset text-xs">
                      <div className="text-[10px] font-semibold text-[#047857] dark:text-[#34D399] mb-0.5">
                        {message.sender}
                      </div>
                      <div className="text-[#37352F] dark:text-[#D4D4D2]">{message.text}</div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMockChat} className="flex items-center gap-2">
                  <input
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Write a message..."
                    className="field flex-1 px-3 py-2 text-xs"
                  />
                  <button type="submit" className="p-2 rounded-lg bg-[#047857] text-white hover:bg-[#065F46]">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-[#E7E7E4] dark:border-[#303030] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to ${slide.tabTitle}`}
                className={`h-2 rounded-full transition-all ${
                  currentSlide === idx
                    ? 'w-6 bg-[#047857]'
                    : 'w-2 bg-black/20 dark:bg-white/20 hover:bg-black/40'
                }`}
              />
            ))}
            <span className="text-xs text-[#5F5E5B] dark:text-[#9B9B99] ml-2 font-mono">
              {currentSlide + 1} / {slides.length}
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentSlide === 0}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border border-[#E7E7E4] dark:border-[#303030] flex items-center gap-1.5 transition-colors ${
                currentSlide === 0
                  ? 'opacity-40 cursor-not-allowed text-[#5F5E5B] dark:text-[#9B9B99]'
                  : 'text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F7F7F5] dark:hover:bg-[#252525]'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {currentSlide < slides.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] flex items-center gap-1.5"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLaunchWorkspace}
                className="px-5 py-2 rounded-lg bg-[#047857] text-white font-semibold text-xs hover:bg-[#065F46] flex items-center gap-1.5"
              >
                <span>Open demo workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
