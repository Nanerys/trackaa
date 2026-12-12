import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { createCheckoutUrl, planForTeamSize } from '../lib/bachs';
import { TrackaaLogo } from '../components/TrackaaLogo';
import { InteractiveTourModal } from '../components/InteractiveTourModal';
import { ArrowRight, Check, Loader2, Play, Sun, Moon } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme, isAuthenticated } = useApp();
  const navigate = useNavigate();
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [isTourOpen, setIsTourOpen] = useState(false);

  const [teamSize, setTeamSize] = useState(1);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const calculatePrice = (size: number) => {
    if (size === 1) return { price: 3, label: 'Solo founder' };
    if (size <= 4) return { price: 7, label: 'Core co-founders' };
    if (size <= 9) return { price: 14, label: 'Early venture squad' };
    if (size <= 19) return { price: 20, label: 'Full product squad' };
    return { price: 49, label: 'Venture studio' };
  };

  const currentPlan = calculatePrice(teamSize);
  const displayPrice = billingCycle === 'yearly' ? Math.round(currentPlan.price * 0.8) : currentPlan.price;

  const handlePricingCta = async () => {
    const key = planForTeamSize(teamSize);
    if (!isAuthenticated) {
      navigate(`/auth?mode=signup&plan=${key}&cycle=${billingCycle}`);
      return;
    }
    setCheckoutBusy(true);
    setCheckoutError('');
    try {
      const url = await createCheckoutUrl(key, billingCycle);
      window.location.assign(url);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Could not start checkout.');
      setCheckoutBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#191919] text-[#191919] dark:text-[#EDEDEC] transition-colors duration-200">
      <nav className="sticky top-0 z-40 bg-white/95 dark:bg-[#191919]/95 backdrop-blur">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center shrink-0 min-h-11" aria-label="Trackaa home">
            <TrackaaLogo size="sm" />
          </Link>

          <div className="hidden md:flex items-center gap-7 text-[15px] text-[#5F5E5B] dark:text-[#C4C4C2]">
            <button type="button" onClick={() => setIsTourOpen(true)} className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">
              Product tour
            </button>
            <a href="#how-it-works" className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">How it works</a>
            <a href="#pricing" className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-11 h-11 rounded-lg text-[#5F5E5B] dark:text-[#9B9B99] hover:bg-[#F1F1EF] dark:hover:bg-[#262626] hover:text-[#191919] dark:hover:text-white flex items-center justify-center"
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>
            <Link
              to="/auth?mode=signin"
              className="hidden sm:inline-flex items-center px-3 py-3 min-h-11 text-[15px] text-[#37352F] dark:text-[#D4D4D2] hover:bg-[#F1F1EF] dark:hover:bg-[#262626] rounded-lg transition-colors"
            >
              Log in
            </Link>
            <button
              type="button"
              onClick={() => navigate('/auth?mode=signup')}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-11 rounded-lg bg-[#047857] text-white text-[15px] font-semibold hover:bg-[#065F46] transition-colors"
            >
              Get started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero. The product is the proof, so it sits level with the headline. */}
        <section className="max-w-[1180px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-16 sm:pb-24">
          <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-12 lg:gap-16 items-center">
            <div>
              <h1 className="font-display text-[44px] sm:text-[58px] lg:text-[68px] font-semibold tracking-[-0.035em] leading-[1.03] text-balance">
                Build your first startup without the{' '}
                <span className="founder-mark">chaos.</span>
              </h1>

              <p className="mt-7 text-[17px] sm:text-[18px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2] max-w-[54ch] text-pretty">
                Trackaa keeps tasks, blockers, milestones, customer notes, files and cash runway in
                one place. You can see what matters today without opening five tools.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
                <button
                  type="button"
                  onClick={() => navigate('/auth?mode=signup')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-11 rounded-lg bg-[#047857] text-white text-[15px] font-semibold hover:bg-[#065F46] transition-colors"
                >
                  Get started free
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsTourOpen(true)}
                  className="inline-flex items-center gap-2 min-h-11 text-[15px] font-medium text-[#0F1E36] dark:text-[#A8C0E0] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors"
                >
                  <Play className="w-4 h-4" />
                  See the product tour
                </button>
              </div>

              <p className="mt-6 text-[14px] text-[#5F5E5B] dark:text-[#9B9B99]">
                Free for 30 days. No card needed to start.
              </p>
            </div>

            <div className="min-w-0">
              <div className="rounded-lg border border-[#E7E7E4] dark:border-[#303030] bg-white dark:bg-[#202020] overflow-hidden">
                <img
                  src="/app-preview.png"
                  alt="A Trackaa startup overview showing progress, blockers, runway and customer feedback"
                  width={1600}
                  height={900}
                  className="w-full h-auto block"
                />
              </div>
              <p className="mt-3 text-[13px] text-[#5F5E5B] dark:text-[#9B9B99]">
                The founder view, with execution, blockers and runway on one screen.
              </p>
            </div>
          </div>
        </section>

        {/* Comparison. A table does a job here, so the rules are kept. */}
        <section id="how-it-works" className="bg-[#F7F7F5] dark:bg-[#202020] py-20 sm:py-24 px-5 sm:px-8">
          <div className="max-w-[1000px] mx-auto">
            <h2 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.02em] leading-[1.1] max-w-[22ch]">
              A working home for the parts of a startup that usually live apart.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2] max-w-[60ch]">
              Trackaa does not replace your bank or your file storage. It gives you one place to see
              what is happening across both.
            </p>

            <div className="mt-10 grid sm:grid-cols-2 gap-x-10">
              <h3 className="text-[15px] font-semibold text-[#7A7976] dark:text-[#9B9B99] pb-3 border-b border-[#D6D5D1] dark:border-[#3D3D3D]">
                The usual morning
              </h3>
              <h3 className="text-[15px] font-semibold text-[#0F1E36] dark:text-[#A8C0E0] pb-3 border-b border-[#D6D5D1] dark:border-[#3D3D3D]">
                With Trackaa
              </h3>

              {[
                ['Fourteen tabs across chat, docs and a spreadsheet.', 'One workspace with the day’s work in front of you.'],
                ['Guessing which investor deck is the current one.', 'The Assets Vault keeps the latest deck and SAFE notes together.'],
                ['Finding out your burn rate when the bank app loads.', 'Runway and burn are calculated from the ledger you already keep.'],
                ['Customer interviews lost across voice notes.', 'Discovery notes and their evidence stay searchable.'],
              ].map(([before, after]) => (
                <React.Fragment key={before}>
                  <p className="py-5 border-b border-[#E7E7E4] dark:border-[#303030] text-[15px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">
                    {before}
                  </p>
                  <p className="py-5 border-b border-[#E7E7E4] dark:border-[#303030] text-[15px] leading-[1.5] text-[#191919] dark:text-[#EDEDEC] flex gap-3">
                    <Check className="w-[18px] h-[18px] mt-[3px] text-[#0F1E36] dark:text-[#A8C0E0] flex-shrink-0" />
                    {after}
                  </p>
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* Feature rhythm. One idea, stated bigger than the rest. */}
        <section className="max-w-[1000px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
          <p className="font-display text-[30px] sm:text-[38px] font-semibold tracking-[-0.02em] leading-[1.15] max-w-[30ch]">
            Write it down, link it to the work, and see it again when it matters.
          </p>
          <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
            <div>
              <h3 className="text-[16px] font-semibold">Execution and milestones</h3>
              <p className="mt-2 text-[15px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">
                Tasks sit by date and attach to milestone gates, so a checklist becomes progress you can show.
              </p>
            </div>
            <div>
              <h3 className="text-[16px] font-semibold">Comms with context</h3>
              <p className="mt-2 text-[15px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">
                Each startup has its own common room. Tag a task, blocker or receipt into the conversation where it belongs.
              </p>
            </div>
            <div>
              <h3 className="text-[16px] font-semibold">Money and files</h3>
              <p className="mt-2 text-[15px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">
                Log a payment or drop a document and the runway figure or vault updates with it.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing. One calculator, no plan table pretending to be three. */}
        <section id="pricing" className="bg-[#F7F7F5] dark:bg-[#202020] py-20 sm:py-24 px-5 sm:px-8">
          <div className="max-w-[820px] mx-auto">
            <h2 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.02em] leading-[1.1]">
              Pricing that follows the team you have.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2]">
              Start at $3 a month as a solo founder. Move the slider to see what your team pays.
              Paying for a year saves 20 percent.
            </p>

            <div className="mt-10 rounded-lg border border-[#E7E7E4] dark:border-[#3D3D3D] bg-white dark:bg-[#191919] p-6 sm:p-9">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <label htmlFor="team-size" className="block text-[15px] font-medium">
                    Team size
                  </label>
                  <p className="mt-1 text-[16px] text-[#5F5E5B] dark:text-[#C4C4C2]">
                    {teamSize === 20 ? '20 or more founders' : `${teamSize} ${teamSize === 1 ? 'founder' : 'people'}`}, {currentPlan.label.toLowerCase()}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-display text-[52px] sm:text-[60px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                    ${displayPrice}
                  </p>
                  <p className="mt-2 text-[14px] text-[#5F5E5B] dark:text-[#9B9B99]">
                    per month, {billingCycle === 'yearly' ? 'billed yearly' : 'billed monthly'}
                  </p>
                </div>
              </div>

              <div className="mt-9">
                <input
                  id="team-size"
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={teamSize}
                  onChange={e => setTeamSize(parseInt(e.target.value, 10))}
                  className="w-full cursor-pointer"
                />
                <div className="mt-2 flex justify-between text-[13px] text-[#7A7976] dark:text-[#9B9B99]">
                  <span>1</span>
                  <span>5</span>
                  <span>10</span>
                  <span>20+</span>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
                {(['monthly', 'yearly'] as const).map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setBillingCycle(option)}
                    className={`min-h-11 px-4 rounded-lg text-[15px] transition-colors ${
                      billingCycle === option
                        ? 'bg-[#0F1E36] text-white dark:bg-[#A8C0E0] dark:text-[#0F1E36] font-semibold'
                        : 'text-[#5F5E5B] dark:text-[#C4C4C2] hover:text-[#191919] dark:hover:text-white'
                    }`}
                  >
                    {option === 'monthly' ? 'Monthly' : 'Yearly, save 20 percent'}
                  </button>
                ))}
              </div>

              {checkoutError && (
                <p className="mt-5 text-[14px] text-[#B91C1C] dark:text-[#FCA5A5]">{checkoutError}</p>
              )}

              <button
                type="button"
                onClick={() => void handlePricingCta()}
                disabled={checkoutBusy}
                className="mt-9 w-full py-3 min-h-11 rounded-lg bg-[#047857] text-white text-[15px] font-semibold hover:bg-[#065F46] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {checkoutBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                {isAuthenticated ? `Continue with ${currentPlan.label.toLowerCase()}` : 'Create your workspace'}
              </button>
              <p className="mt-4 text-[13px] text-[#5F5E5B] dark:text-[#9B9B99]">
                Payments are handled by Bachs. Your workspace stays yours if you stop paying.
              </p>
            </div>
          </div>
        </section>

        {/* Vision. A quote, not a bordered card. */}
        <section className="max-w-[860px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
          <blockquote className="font-display text-[28px] sm:text-[38px] font-medium leading-[1.2] tracking-[-0.02em] text-[#0F1E36] dark:text-[#A8C0E0]">
            “You do not need another enterprise tool with 200 knobs. You need momentum.”
          </blockquote>
          <p className="mt-7 text-[16px] leading-[1.5] text-[#5F5E5B] dark:text-[#C4C4C2] max-w-[62ch]">
            Trackaa was built because first-time founders deserve software that stays out of the way.
            Software that leaves you time to ship, unblock your team, speak to investors and listen to users.
          </p>
        </section>

        {/* A few real voices, with type doing the separating. */}
        <section className="max-w-[1000px] mx-auto px-5 sm:px-8 pb-24">
          <h2 className="text-[15px] font-semibold text-[#5F5E5B] dark:text-[#9B9B99]">Founder notes</h2>
          <div className="mt-8 grid gap-12 md:grid-cols-[1.25fr_1fr] md:gap-14">
            <figure>
              <blockquote className="font-display text-[22px] sm:text-[26px] leading-[1.35] tracking-[-0.01em]">
                “Trackaa gave me back the four hours I spent every Monday reconciling chat updates and tables. Runway, blockers and feedback are in front of me in under a minute.”
              </blockquote>
              <figcaption className="mt-5 text-[14px] text-[#5F5E5B] dark:text-[#9B9B99]">
                Triumph Ugoji, managing founder at Trackaa
              </figcaption>
            </figure>
            <figure>
              <blockquote className="text-[17px] leading-[1.5]">
                “We stopped hunting for the latest deck. The weekly sync went from an hour to fifteen minutes.”
              </blockquote>
              <figcaption className="mt-4 text-[14px] text-[#5F5E5B] dark:text-[#9B9B99]">
                Mirabel Kalu, product lead at Solava CleanTech
              </figcaption>
            </figure>
            <figure>
              <blockquote className="text-[17px] leading-[1.5]">
                “The feedback manager turned thirty interviews into a library we could actually use.”
              </blockquote>
              <figcaption className="mt-4 text-[14px] text-[#5F5E5B] dark:text-[#9B9B99]">
                Amara Vance, head of product at Kake APIs
              </figcaption>
            </figure>
          </div>
        </section>
      </main>

      <footer className="bg-[#F7F7F5] dark:bg-[#202020] py-12 px-5 sm:px-8">
        <div className="max-w-[1180px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <TrackaaLogo size="sm" />
            <span className="text-[13px] text-[#5F5E5B] dark:text-[#9B9B99]">© 2026 Mahesi Digital</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[14px] text-[#5F5E5B] dark:text-[#C4C4C2]">
            <button type="button" onClick={() => setIsTourOpen(true)} className="min-h-11 hover:text-[#191919] dark:hover:text-white transition-colors">Product tour</button>
            <a href="#pricing" className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">Pricing</a>
            <Link to="/auth?mode=signin" className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">Founder login</Link>
            <Link to="/admin" className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">Admin login</Link>
            <Link to="/terms" className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">Terms</Link>
            <Link to="/privacy" className="min-h-11 flex items-center hover:text-[#191919] dark:hover:text-white transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>

      <InteractiveTourModal isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
    </div>
  );
};
