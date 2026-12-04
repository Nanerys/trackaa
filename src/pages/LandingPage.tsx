import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TrackaaLogo } from '../components/TrackaaLogo';
import { InteractiveTourModal } from '../components/InteractiveTourModal';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Play,
  Sun,
  Moon,
  TrendingUp,
  FolderLock,
  MessageSquare,
  ShieldCheck,
  Flame,
  StickyNote,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme } = useApp();
  const navigate = useNavigate();

  // Interactive Tour Modal state
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Interactive demo task states for the hero preview
  const [demoTasks, setDemoTasks] = useState([
    { id: 1, text: 'File Delaware 83(b) tax elections', done: true, tag: 'Legal' },
    { id: 2, text: 'Send revised SAFE memo to lead angel', done: false, tag: 'Pre-Seed' },
    { id: 3, text: 'Ship beta build & review 5 customer clips', done: false, tag: 'Product' },
  ]);

  // Faint background words that burst into confetti when tapped
  const [poppedWords, setPoppedWords] = useState<Record<number, boolean>>({});
  const [wordPositions, setWordPositions] = useState<Record<number, { x: number; y: number }>>({});
  const [respawningWords, setRespawningWords] = useState<Record<number, boolean>>({});
  const [bursts, setBursts] = useState<
    Array<{
      id: number;
      x: number;
      y: number;
      bits: Array<{ dx: number; dy: number; size: number; color: string; delay: number }>;
    }>
  >([]);

  const floatingWords = [
    'trackaa', 'momentum', 'growth', 'ship', 'runway', 'blockers', 'customers', 'investors',
    'roadmap', 'finance', 'clarity', 'focus', 'velocity', 'founders', 'product', 'decks',
    'SAFE', 'burn', 'team', 'launch', 'iterate', 'traction', 'calm', 'vault', 'tasks',
    'notes', 'pitch', 'equity', 'hustle', 'build', 'grind', 'users', 'signals', 'rev',
    'seed', 'series A', 'demo', 'ship it', 'feedback', 'insights', 'decisions', 'weekly',
    'sync', 'dashboard', 'ledger', 'milestones', 'kanban', 'calendar', 'stories', 'proof',
    'trust', 'hiring', 'culture', 'scaling', 'vision', 'goals', 'metrics', 'wins', 'lessons', 'next',
    'sprint', 'network', 'angel', 'venture', 'stable', 'iterate', 'validate', 'discover', 'listen',
    'retain', 'convert', 'margin', 'profit', 'cash', 'budget', 'forecast', 'invoice', 'receipt',
    'audit', 'compliance', 'onboard', 'delegate', 'access', 'roles', 'security', 'privacy', 'docs',
    'wiki', 'search', 'filter', 'archive', 'draft', 'publish', 'release', 'beta', 'waitlist',
    'press', 'community', 'partners', 'support', 'quality', 'speed', 'balance', 'rhythm', 'pace',
  ].map((word, i) => ({
    word,
    x: (i * 29 + 7) % 96 + 2,
    y: (i * 17 + 11) % 92 + 3,
    size: 8 + (i % 6) * 2,
    delay: (i % 7) * -2.3,
    duration: 11 + (i % 6) * 2.5,
  }));

  const popWord = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    setPoppedWords(prev => ({ ...prev, [index]: true }));

    const colors = ['#047857', '#0F1E36', '#B45309', '#6D28D9', '#059669'];
    const bits = Array.from({ length: 16 }, (_, j) => {
      const angle = (Math.PI * 2 * j) / 16 + Math.random() * 0.5;
      const distance = 55 + Math.random() * 85;
      return {
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        size: 4 + Math.random() * 7,
        color: colors[j % colors.length],
        delay: Math.random() * 0.12,
      };
    });
    const id = Date.now() + Math.random();
    setBursts(prev => [...prev, { id, x: event.pageX, y: event.pageY, bits }]);

    window.setTimeout(() => setBursts(prev => prev.filter(b => b.id !== id)), 1100);

    // Balloon pop: the word vanishes, then respawns somewhere new
    window.setTimeout(() => {
      setWordPositions(prev => ({
        ...prev,
        [index]: { x: 3 + Math.random() * 92, y: 4 + Math.random() * 88 },
      }));
      setPoppedWords(prev => ({ ...prev, [index]: false }));
      setRespawningWords(prev => ({ ...prev, [index]: true }));
      window.setTimeout(() => {
        setRespawningWords(prev => ({ ...prev, [index]: false }));
      }, 500);
    }, 650);
  };

  // Interactive pricing slider state
  const [teamSize, setTeamSize] = useState<number>(1);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Dynamic pricing calculations
  const calculatePrice = (size: number) => {
    if (size === 1) return { price: 3, label: 'Solo Founder', shawarma: '1 shawarma / month' };
    if (size <= 4) return { price: 7, label: 'Core Co-Founders', shawarma: '2 shawarmas / month' };
    if (size <= 9) return { price: 14, label: 'Early Venture Squad', shawarma: 'A small team pizza night' };
    if (size <= 19) return { price: 20, label: 'Full Product Squad', shawarma: 'A team coffee run' };
    return { price: 49, label: 'Venture Studio & Incubator', shawarma: 'Unlimited ventures & teams' };
  };

  const currentPlan = calculatePrice(teamSize);
  const displayPrice = billingCycle === 'yearly' ? Math.round(currentPlan.price * 0.8) : currentPlan.price;

  const toggleDemoTask = (id: number) => {
    setDemoTasks(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  return (
    <div className="relative min-h-screen bg-white dark:bg-[#191919] text-[#191919] dark:text-[#EDEDEC] transition-colors duration-200">
      {/* Faint drifting founder words */}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {floatingWords.map((w, i) => (
          <button
            key={`${w.word}-${i}`}
            type="button"
            onClick={e => popWord(i, e)}
            aria-hidden="true"
            tabIndex={-1}
            className={`float-word pointer-events-auto whitespace-nowrap font-semibold uppercase tracking-widest text-[#0F1E36]/[0.055] hover:text-[#047857]/30 dark:text-[#A8C0E0]/[0.07] ${
              poppedWords[i] ? 'word-pop' : respawningWords[i] ? 'word-respawn' : ''
            }`}
            style={{
              left: `${wordPositions[i]?.x ?? w.x}%`,
              top: `${wordPositions[i]?.y ?? w.y}%`,
              fontSize: `${w.size}px`,
              animationDelay: `${w.delay}s`,
              animationDuration: `${w.duration}s`,
            }}
          >
            {w.word}
            {poppedWords[i] && (
              <span className="absolute -right-3 -top-3 text-sm">💥</span>
            )}
          </button>
        ))}

        {bursts.map(burst => (
          <div
            key={burst.id}
            className="pointer-events-none absolute"
            style={{ left: burst.x, top: burst.y }}
          >
            {burst.bits.map((bit, j) => (
              <span
                key={j}
                className="burst-particle"
                style={
                  {
                    '--dx': `${bit.dx}px`,
                    '--dy': `${bit.dy}px`,
                    '--size': `${bit.size}px`,
                    background: bit.color,
                    animationDelay: `${bit.delay}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        ))}
      </div>

      <div className="relative z-10">
      {/* Quiet top navigation */}
      <nav className="sticky top-0 z-40 bg-white/90 dark:bg-[#191919]/90 backdrop-blur border-b border-[#E9E9E7] dark:border-[#2F2F2F]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <TrackaaLogo size="sm" />
          </Link>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-[#37352F] dark:text-[#B8B8B6]">
            <button
              type="button"
              onClick={() => setIsTourOpen(true)}
              className="hover:text-[#191919] dark:hover:text-white transition-colors"
            >
              Product tour
            </button>
            <a href="#how-it-works" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              How it works
            </a>
            <a href="#pricing" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#vision" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Vision
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg text-[#787774] hover:text-[#191919] dark:text-[#9B9B9B] dark:hover:text-white hover:bg-[#F1F1EF] dark:hover:bg-[#2A2A2A] transition-colors flex items-center justify-center"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/auth?mode=signin"
              className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F1F1EF] dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
            >
              Log in
            </Link>

            <button
              type="button"
              onClick={() => navigate('/auth?mode=signup')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] transition-colors"
            >
              <span>Get started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-5 sm:px-8 pt-20 sm:pt-28 pb-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl sm:text-7xl lg:text-[84px] font-bold tracking-[-0.045em] leading-[1.03] text-[#191919] dark:text-white">
            Build your first startup
            <br />
            <span className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-2">
              <span className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[#047857] flex-shrink-0" />
              <span className="px-4 sm:px-6 py-1 rounded-full bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7]">
                without the chaos.
              </span>
            </span>
          </h1>

          <p className="mt-7 text-base sm:text-lg text-[#5F5E5B] dark:text-[#B8B8B6] max-w-2xl mx-auto leading-relaxed">
            Capture tasks, blockers, roadmap, finances, customer notes, and files in one workspace
            so you can stop juggling tabs and get back to building.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/auth?mode=signup')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] transition-colors"
            >
              Get started free
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsTourOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] text-sm font-semibold hover:bg-[#DDEEE8] dark:hover:bg-[#164A3D] transition-colors"
            >
              <Play className="w-4 h-4" />
              Take the product tour
            </button>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
            <ShieldCheck className="w-4 h-4 text-[#047857]" />
            <span>No credit card required · Ready in seconds</span>
          </div>
        </div>

        {/* Product preview */}
        <div className="mt-14 max-w-5xl mx-auto">
          <div className="rounded-xl border border-[#E9E9E7] dark:border-[#2F2F2F] bg-white dark:bg-[#202020] shadow-sm overflow-hidden text-left">
            {/* Window chrome */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E9E9E7] dark:border-[#2F2F2F] bg-[#F7F7F5] dark:bg-[#1C1C1C]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E3E2E0] dark:bg-[#3A3A3A]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E3E2E0] dark:bg-[#3A3A3A]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E3E2E0] dark:bg-[#3A3A3A]" />
                <span className="ml-3 text-xs font-medium text-[#5F5E5B] dark:text-[#B8B8B6]">
                  Trackaa — Founder workspace
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsTourOpen(true)}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#047857] dark:text-[#6EE7B7] hover:underline"
              >
                Open walkthrough
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#E9E9E7] dark:bg-[#2F2F2F]">
              {/* Widget 1: Execution */}
              <div className="p-5 bg-white dark:bg-[#202020]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5B] dark:text-[#B8B8B6]">
                    Today
                  </span>
                  <span className="text-[10px] font-medium text-[#047857] dark:text-[#6EE7B7] bg-[#EAF4F0] dark:bg-[#123B31] px-2 py-0.5 rounded-full">
                    Click to tick
                  </span>
                </div>
                <div className="space-y-1">
                  {demoTasks.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleDemoTask(t.id)}
                      className="w-full flex items-start gap-2.5 p-2 rounded-md text-left hover:bg-[#F7F7F5] dark:hover:bg-[#2A2A2A] transition-colors"
                    >
                      <div
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                          t.done
                            ? 'bg-[#047857] border-[#047857] text-white'
                            : 'border-[#D4D4D2] dark:border-[#4A4A4A]'
                        }`}
                      >
                        {t.done && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div className="min-w-0">
                        <span
                          className={`text-xs block font-medium ${
                            t.done ? 'line-through text-[#5F5E5B] dark:text-[#B8B8B6]' : 'text-[#37352F] dark:text-[#D4D4D2]'
                          }`}
                        >
                          {t.text}
                        </span>
                        <span className="text-[10px] text-[#5F5E5B] dark:text-[#B8B8B6]">{t.tag}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Widget 2: Runway */}
              <div className="p-5 bg-white dark:bg-[#202020] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5B] dark:text-[#B8B8B6]">
                      Runway
                    </span>
                    <Flame className="w-4 h-4 text-[#D97706]" />
                  </div>
                  <div className="text-3xl font-semibold text-[#191919] dark:text-white tracking-tight">
                    $157,000
                  </div>
                  <div className="mt-1 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">in the bank</div>
                  <div className="mt-4 flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] font-semibold">
                      18.4 months
                    </span>
                    <span className="text-[#5F5E5B] dark:text-[#B8B8B6]">Burn $8,500/mo</span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E9E9E7] dark:border-[#2F2F2F] flex items-center justify-between text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6]">
                  <span>Pre-Seed SAFE: $150k</span>
                  <span className="text-[#047857] dark:text-[#6EE7B7] font-medium">No spreadsheets</span>
                </div>
              </div>

              {/* Widget 3: Bulletin */}
              <div className="p-5 bg-white dark:bg-[#202020] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5B] dark:text-[#B8B8B6]">
                      Pinned bulletin
                    </span>
                    <StickyNote className="w-4 h-4 text-[#D97706]" />
                  </div>
                  <div className="p-3 rounded-lg bg-[#FDF6E9] dark:bg-[#2A2418] border border-[#F0E3C8] dark:border-[#3D3524] text-xs text-[#5C4A1E] dark:text-[#E8D9B5]">
                    <p className="font-medium leading-snug">
                      "Meeting tomorrow at 10 AM with the Bluecrest angel syndicate to review final SAFE terms."
                    </p>
                    <div className="mt-2 text-[10px] opacity-70 flex justify-between">
                      <span>Triumph · Founder</span>
                      <span>Today, 10:15 AM</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E9E9E7] dark:border-[#2F2F2F] text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] flex items-center justify-between">
                  <span>Active blockers: 1</span>
                  <span className="text-[#047857] dark:text-[#6EE7B7] font-medium">Zero critical</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet social proof */}
        <div className="mt-14 max-w-4xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-[#5F5E5B] dark:text-[#B8B8B6] mb-5">
            Built for founders from
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-9 gap-y-4 text-sm font-semibold text-[#5F5E5B] dark:text-[#B8B8B6]">
            <span>Y Combinator</span>
            <span>Techstars</span>
            <span>Antler</span>
            <span>500 Global</span>
            <span>Sequoia Arc</span>
            <span>On Deck</span>
          </div>
        </div>
      </section>

      {/* How it works / comparison */}
      <section id="how-it-works" className="py-20 px-5 sm:px-8 border-t border-[#E9E9E7] dark:border-[#2F2F2F]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#191919] dark:text-white">
              What building your startup feels like with Trackaa
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5F5E5B] dark:text-[#B8B8B6]">
              Compare the daily headache of fragmented tools with one calm founder home.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 sm:p-8 rounded-xl border border-[#E9E9E7] dark:border-[#2F2F2F] bg-[#F7F7F5] dark:bg-[#1C1C1C]">
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-7 h-7 rounded-md bg-white dark:bg-[#2A2A2A] border border-[#E9E9E7] dark:border-[#3A3A3A] text-[#B91C1C] flex items-center justify-center text-sm font-semibold">
                  ✕
                </span>
                <h3 className="text-base font-semibold text-[#191919] dark:text-white">
                  Without Trackaa
                </h3>
              </div>
              <ul className="space-y-3 text-sm text-[#5F5E5B] dark:text-[#B8B8B6]">
                {[
                  '14 open tabs across Notion, Drive, Excel, Trello, and Slack.',
                  'Unsure which version of the investor deck is actually current.',
                  'Guessing your burn rate until you open your bank account in a panic.',
                  'Customer interviews scattered across voice notes and lost docs.',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1 h-1 rounded-full bg-[#B91C1C] flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 sm:p-8 rounded-xl border border-[#E9E9E7] dark:border-[#2F2F2F] bg-white dark:bg-[#202020]">
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-7 h-7 rounded-md bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] flex items-center justify-center text-sm font-semibold">
                  ✓
                </span>
                <h3 className="text-base font-semibold text-[#191919] dark:text-white">
                  With Trackaa
                </h3>
              </div>
              <ul className="space-y-3 text-sm text-[#37352F] dark:text-[#D4D4D2]">
                {[
                  'One operating system — everything you need to ship is visible.',
                  'The Assets Vault keeps pitch decks and SAFE notes one click away.',
                  'Real-time runway: you always know how many months you have.',
                  'Unified Comms lets you tag tasks, blockers, and receipts into chat.',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#047857] dark:text-[#6EE7B7] mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="py-20 px-5 sm:px-8 border-t border-[#E9E9E7] dark:border-[#2F2F2F]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#191919] dark:text-white">
              Built for velocity, not enterprise meetings
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: CheckCircle2,
                title: 'Execution & milestones',
                body: 'Date-grouped tasks linked to strategic milestone gates. Check off work that moves the needle.',
              },
              {
                icon: FolderLock,
                title: 'Founder Assets Vault',
                body: 'A permanent home for SAFE agreements, pitch decks, incorporation files, and Figma links.',
              },
              {
                icon: TrendingUp,
                title: 'Cash runway & burn',
                body: 'Log investments and stipends. See your runway in months without wrestling with spreadsheets.',
              },
              {
                icon: MessageSquare,
                title: 'Comms & town hall',
                body: 'An isolated Common Room per startup. Tag tasks, blockers, and receipts into conversation.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="p-5 rounded-xl border border-[#E9E9E7] dark:border-[#2F2F2F] bg-white dark:bg-[#202020] hover:border-[#D4D4D2] dark:hover:border-[#3A3A3A] transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-[#F1F1EF] dark:bg-[#2A2A2A] text-[#37352F] dark:text-[#D4D4D2] flex items-center justify-center mb-4">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-[#191919] dark:text-white mb-2">
                  {title}
                </h3>
                <p className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] leading-relaxed">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-5 sm:px-8 border-t border-[#E9E9E7] dark:border-[#2F2F2F]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#191919] dark:text-white">
              Pricing scaled for early-stage founders
            </h2>
            <p className="mt-3 text-sm text-[#5F5E5B] dark:text-[#B8B8B6]">
              Starts at $3/month for solo founders — less than one shawarma a month. Adjust the
              slider to see your exact rate.
            </p>

            <div className="mt-6 inline-flex w-full max-w-sm justify-center p-1 rounded-lg bg-[#F1F1EF] dark:bg-[#2A2A2A] text-xs">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3 py-1.5 sm:px-4 rounded-md font-medium transition-colors ${
                  billingCycle === 'monthly'
                    ? 'bg-white dark:bg-[#3A3A3A] text-[#191919] dark:text-white shadow-sm'
                    : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-3 py-1.5 sm:px-4 rounded-md font-medium transition-colors flex items-center gap-1.5 ${
                  billingCycle === 'yearly'
                    ? 'bg-white dark:bg-[#3A3A3A] text-[#191919] dark:text-white shadow-sm'
                    : 'text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white'
                }`}
              >
                <span>Yearly</span>
                <span className="text-[10px] bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] px-1.5 py-0.5 rounded-full">
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#E9E9E7] dark:border-[#2F2F2F] bg-white dark:bg-[#202020] p-6 sm:p-9">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b border-[#E9E9E7] dark:border-[#2F2F2F]">
              <div>
                <div className="text-xs font-medium text-[#5F5E5B] dark:text-[#B8B8B6]">Team size</div>
                <div className="mt-1 text-xl sm:text-2xl font-semibold text-[#191919] dark:text-white flex items-center gap-2 flex-wrap">
                  <span>
                    {teamSize === 20 ? '20+ team members' : `${teamSize} ${teamSize === 1 ? 'solo founder' : 'team members'}`}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EAF4F0] dark:bg-[#123B31] text-[#047857] dark:text-[#6EE7B7] font-medium">
                    {currentPlan.label}
                  </span>
                </div>
                <div className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
                  Equivalent to {currentPlan.shawarma}
                </div>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-4xl sm:text-5xl font-semibold text-[#191919] dark:text-white tracking-tight">
                  ${displayPrice}
                  <span className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6] font-normal"> / month</span>
                </div>
                <div className="text-[11px] text-[#5F5E5B] dark:text-[#B8B8B6] mt-1">
                  {billingCycle === 'yearly' ? 'Billed annually · Cancel anytime' : 'No lock-in · Monthly'}
                </div>
              </div>
            </div>

            <div className="space-y-3 my-7">
              <div className="flex justify-between text-[11px] font-medium text-[#5F5E5B] dark:text-[#B8B8B6]">
                <span>Solo (1)</span>
                <span>5 members</span>
                <span>10 members</span>
                <span>20+ / studio</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                step="1"
                value={teamSize}
                onChange={e => setTeamSize(parseInt(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 mb-7 pt-5 border-t border-[#E9E9E7] dark:border-[#2F2F2F]">
              {[
                'Unlimited tasks & milestone condition gates',
                'Founder Assets Vault (SAFE notes, decks, PRDs)',
                'Finance & cash runway hub with burn gauge',
                'Comms hub with Common Room & sub-groups',
                'Contextual tagging of tasks & receipts in chat',
                'Role-based access control with temp passwords',
                'Customer discovery logger with 5-file evidence',
                'Presence status lights & unread counters',
              ].map(feat => (
                <div key={feat} className="flex items-center gap-2 text-xs text-[#37352F] dark:text-[#D4D4D2]">
                  <Check className="w-3.5 h-3.5 text-[#047857] dark:text-[#6EE7B7] flex-shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('/auth?mode=signup')}
              className="w-full py-3 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] transition-colors"
            >
              Launch your workspace at ${displayPrice}/mo
            </button>
          </div>
        </div>
      </section>

      {/* Vision */}
      <section id="vision" className="py-20 px-5 sm:px-8 border-t border-[#E9E9E7] dark:border-[#2F2F2F]">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#191919] dark:text-white leading-tight">
            You don't need another enterprise tool with 200 knobs. You need momentum.
          </p>
          <p className="mt-4 text-sm sm:text-base text-[#5F5E5B] dark:text-[#B8B8B6] leading-relaxed">
            Trackaa was created because first-time founders deserve software that gets out of the
            way — software that keeps you focused on shipping, unblocking your team, closing your
            next investor, and listening to users.
          </p>
        </div>
      </section>

      {/* Founder stories */}
      <section className="pb-12 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-center mb-8">
            Founder stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                quote:
                  'Trackaa eliminated the four hours I used to waste every Monday reconciling Slack updates and Notion tables. My co-founder and I can see our cash runway, active blockers, and customer feedback in 30 seconds.',
                name: 'Triumph Ugoji',
                role: 'Managing Founder, Trackaa',
                avatar: 'photo-1534528741775-53994a69daeb',
              },
              {
                quote:
                  'We stopped hunting for the latest deck in Slack. Our runway, blockers, and customer clips finally live in one place, and our weekly sync dropped from an hour to fifteen minutes.',
                name: 'Mirabel Kalu',
                role: 'Product Lead, Solava CleanTech',
                avatar: 'photo-1531123897727-8f129e1688ce',
              },
              {
                quote:
                  'The kanban board and milestone gates made our pre-seed quarter feel manageable for the first time. I can see what matters today without opening five different tools.',
                name: 'Amara Vance',
                role: 'Head of Product, Kake APIs',
                avatar: 'photo-1500648767791-00dcc994a43e',
              },
              {
                quote:
                  'The feedback manager turned thirty scattered interviews into a searchable library. We shipped the feature customers actually asked for instead of the one we guessed.',
                name: 'Marcus Chen',
                role: 'Tech Lead, Momentum Labs',
                avatar: 'photo-1507003211169-0a1dd7228f2d',
              },
              {
                quote:
                  'Logging a blocker takes seconds and the audit trail means we always know who unblocked what. Our investors love how quickly we can show real progress.',
                name: 'Sofia Reyes',
                role: 'Co-founder, Northstar Health',
                avatar: 'photo-1544005313-94ddf0286df2',
              },
            ].map(story => (
              <div
                key={story.name}
                className="p-6 rounded-xl border border-[#E9E9E7] dark:border-[#2F2F2F] bg-[#F7F7F5] dark:bg-[#1C1C1C]"
              >
                <p className="text-sm text-[#191919] dark:text-[#EDEDEC] leading-relaxed">
                  “{story.quote}”
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <img
                    src={`https://images.unsplash.com/${story.avatar}?auto=format&fit=crop&w=96&q=80`}
                    alt={story.name}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#191919] dark:text-white">
                      {story.name}
                    </div>
                    <div className="text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">{story.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Oversized faded wordmark */}
      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden px-2">
        <span className="block text-center text-[clamp(40px,12vw,160px)] leading-[0.85] font-black tracking-[-0.06em] text-[#191919]/[0.045] dark:text-white/[0.05]">
          TRACKAA
        </span>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#E9E9E7] dark:border-[#2F2F2F] py-10 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5F5E5B] dark:text-[#B8B8B6]">
          <div className="flex items-center gap-3">
            <TrackaaLogo size="sm" />
            <span>© 2026 Mahesi Digital</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-6">
            <button
              type="button"
              onClick={() => setIsTourOpen(true)}
              className="hover:text-[#191919] dark:hover:text-white transition-colors"
            >
              Product tour
            </button>
            <a href="#pricing" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Pricing
            </a>
            <Link to="/auth?mode=signin" className="hover:text-[#191919] dark:hover:text-white transition-colors font-medium">
              Founder login
            </Link>
            <Link to="/terms" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-[#191919] dark:hover:text-white transition-colors">
              Privacy
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="hover:text-[#191919] dark:hover:text-white transition-colors"
            >
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </div>
      </footer>

      </div>

      <InteractiveTourModal isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
    </div>
  );
};
