import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Trophy, ArrowRight, X, Menu, ChevronDown, Bell, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const ROLE_HOME = {
  ADMIN: '/admin',
  ORGANIZER: '/organizer/campaigns',
  FUND_MANAGER: '/manage/funds',
  INVESTOR: '/dashboard',
};

const CALCULATOR_ITEMS = [
  { to: '/calculators/mutual-fund-calculator', label: 'Mutual Fund Calculator', desc: 'Lump sum, SIP & step-up projections' },
  { to: '/calculators/tax', label: 'Income Tax Calculator', desc: 'Finance Act 2026 BD tax & rebate' },
  { to: '/calculators/investment', label: 'Investment Comparison', desc: 'Mutual fund vs FDR, DPS & Sanchayapatra' },
  { to: '/calculators/study-abroad-cost', label: 'Study Abroad Cost', desc: 'Tuition, living, FX & visa funds planner' },
  { to: '/calculators/home-affordability', label: 'Home Affordability', desc: 'EMI ratio, down payment & cost split' },
];

export function BrandLogo({ className = '' }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 rounded-full focus-visible:outline-none ${className}`} aria-label="FundBridge home">
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 17V7l5 4 5-6 6 5v7" />
          <path d="M4 17h16" />
        </svg>
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-secondary-500 ring-2 ring-white" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-dark-900">FundBridge</span>
        <span className="text-[10px] font-medium tracking-wider text-brand-800">SMART WEALTH BD</span>
      </span>
    </Link>
  );
}

export function Navbar({ showAnnouncement = true, onDismissAnnouncement }) {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const calcRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setCalcOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (calcRef.current && !calcRef.current.contains(e.target)) setCalcOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkCls = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-dark-900 font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-dark-900' : 'text-dark-700 hover:text-dark-900'
    }`;

  return (
    <>
      {showAnnouncement && (
        <div
          data-slot="announcement"
          role="region"
          aria-label="Announcement"
          className="fixed inset-x-0 top-0 z-50 h-10 bg-brand-500 text-white"
        >
          <div className="mx-auto flex size-full max-w-7xl items-center justify-center gap-3 px-10 text-xs font-medium sm:text-sm">
            <Trophy className="hidden size-4 shrink-0 sm:block" aria-hidden="true" />
            <span className="truncate sm:hidden">
              Compare <strong className="font-semibold">12+ BD Funds</strong> &amp; Live NAV
            </span>
            <span className="hidden truncate sm:inline lg:hidden">
              Live MySQL Analytics: <strong className="font-semibold">Mutual Funds &amp; Crowdfunding</strong>
            </span>
            <span className="hidden truncate lg:inline">
              FundBridge Wealth Hub is live. Compare <strong className="font-semibold">12+ mutual funds</strong>, SIP tools &amp; vetted campaigns in real time.
            </span>
            <Link
              to="/funds"
              className="group inline-flex shrink-0 items-center gap-1 rounded-full bg-dark-900 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-dark-600"
            >
              Explore funds
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
          {onDismissAnnouncement && (
            <button
              type="button"
              onClick={onDismissAnnouncement}
              className="absolute inset-y-0 right-1 grid w-9 place-items-center rounded-full transition-colors hover:bg-white/20"
              aria-label="Close announcement"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <header
        data-slot="site-header"
        className={`fixed inset-x-0 z-40 transition-all duration-200 ${showAnnouncement ? 'top-10 pt-3 sm:pt-4' : 'top-0 pt-4 sm:pt-5'}`}
      >
        <div className="mx-auto w-[calc(100%-1.5rem)] max-w-7xl sm:w-[calc(100%-3rem)]">
          <div className="frosted flex h-14 items-center gap-6 rounded-full border border-white/80 px-5 shadow-[0_6px_28px_rgba(36,141,162,0.08)] sm:px-10">
            <BrandLogo className="mr-auto" />

            <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
              <NavLink to="/amc" className={navLinkCls}>
                AMC
              </NavLink>
              <NavLink to="/funds" end className={navLinkCls}>
                Funds
              </NavLink>
              <NavLink to="/crowdfunding" className={navLinkCls}>
                Crowdfunding
              </NavLink>

              <div className="relative" ref={calcRef}>
                <button
                  type="button"
                  onClick={() => setCalcOpen((v) => !v)}
                  aria-expanded={calcOpen}
                  className={`inline-flex items-center gap-1 py-1 text-sm font-medium transition-colors ${
                    pathname.startsWith('/calculators') ? 'font-semibold text-dark-900' : 'text-dark-700 hover:text-dark-900'
                  }`}
                >
                  Calculators
                  <ChevronDown className={`size-3.5 transition-transform ${calcOpen ? 'rotate-180' : ''}`} />
                </button>
                {calcOpen && (
                  <div className="absolute left-0 top-full mt-3 w-72 rounded-2xl border border-light-200 bg-white p-2 shadow-plate">
                    {CALCULATOR_ITEMS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setCalcOpen(false)}
                        className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-brand-50"
                      >
                        <p className="text-sm font-semibold text-dark-900">{item.label}</p>
                        <p className="text-xs text-light-900">{item.desc}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <NavLink to="/compare" className={navLinkCls}>
                Compare
              </NavLink>
              <NavLink to="/learn" className={navLinkCls}>
                Learn
              </NavLink>
            </nav>

            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/notifications"
                    className="hidden h-9 w-9 items-center justify-center rounded-full text-dark-700 transition-colors hover:bg-brand-50 hover:text-brand-800 sm:inline-flex"
                    title="Notifications"
                    aria-label="Notifications"
                  >
                    <Bell className="size-4" />
                  </Link>
                  <Link
                    to={ROLE_HOME[user.role] || '/dashboard'}
                    className="hidden h-9 items-center gap-1.5 rounded-lg border-2 border-brand-700 bg-white px-3.5 text-sm font-medium text-dark-900 transition-colors hover:bg-brand-50 sm:inline-flex"
                  >
                    <Sparkles className="size-3.5 text-brand-700" />
                    <span>{user.name.split(' ')[0]}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Sign out"
                    aria-label="Sign out"
                    className="hidden h-9 w-9 items-center justify-center rounded-lg text-light-900 transition-colors hover:bg-negative-50 hover:text-negative lg:inline-flex"
                  >
                    <LogOut className="size-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="hidden px-3 py-1.5 text-sm font-medium text-dark-700 transition-colors hover:text-dark-900 sm:inline-flex"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="hidden h-9 items-center justify-center rounded-lg border-2 border-brand-700 bg-white px-4 text-sm font-medium text-dark-900 transition-colors hover:bg-brand-50 active:bg-brand-100 sm:inline-flex"
                  >
                    Get started
                  </Link>
                </>
              )}

              <button
                type="button"
                className="inline-flex size-9 items-center justify-center rounded-lg text-dark-900 hover:bg-light-100 lg:hidden"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((v) => !v)}
              >
                {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div className="mx-auto mt-2 w-[calc(100%-1.5rem)] max-w-7xl rounded-3xl border border-light-200 bg-white p-4 shadow-plate sm:w-[calc(100%-3rem)] lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {[
                { to: '/amc', label: 'Asset Managers (AMC)' },
                { to: '/funds', label: 'All Mutual Funds' },
                { to: '/crowdfunding', label: 'Crowdfunding Campaigns' },
                { to: '/calculators/mutual-fund-calculator', label: 'Calculators' },
                { to: '/compare', label: 'Compare Funds' },
                { to: '/learn', label: 'Learn & FAQ' },
                { to: '/about', label: 'About FundBridge' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-800' : 'text-dark-700 hover:bg-light-75'}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-light-200 pt-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to={ROLE_HOME[user.role] || '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
                  >
                    Open Workspace
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-light-300 px-4 text-sm font-medium text-negative"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-light-400 px-4 text-sm font-medium text-dark-900"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export default Navbar;
