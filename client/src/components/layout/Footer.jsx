import { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService.js';
import { BrandLogo } from './Navbar.jsx';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setStatus({ type: 'error', message: 'Please enter your email address.' });
      return;
    }
    setSubmitting(true);
    setStatus({ type: 'idle', message: '' });
    try {
      await publicService.subscribeNewsletter(trimmed, 'footer');
      setEmail('');
      setStatus({ type: 'success', message: 'Subscribed! Weekly market insights will be sent to your inbox.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not subscribe right now.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer id="footer" data-slot="site-footer" className="border-t border-light-300 bg-light-50">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[1fr_2fr]">
          <div className="flex flex-col gap-4">
            <BrandLogo />
            <p className="text-sm text-light-900">All rights reserved {new Date().getFullYear()} · FundBridge Bangladesh</p>

            <ul className="flex items-center gap-4">
              <li>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex rounded p-1 text-brand-800 transition-colors hover:text-brand-900"
                  aria-label="FundBridge on Facebook"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
                    <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.5h-2.8V24C19.61 23.1 24 18.1 24 12.07Z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex rounded p-1 text-brand-800 transition-colors hover:text-brand-900"
                  aria-label="FundBridge on LinkedIn"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
                    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.63-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
                  </svg>
                </a>
              </li>
            </ul>

            <form className="mt-2 flex flex-col gap-2.5" onSubmit={handleSubscribe} noValidate>
              <label htmlFor="footer-newsletter" className="font-display text-base font-semibold text-dark-900">
                Secrets of Investments
              </label>
              <div className="flex max-w-xs items-center gap-2 rounded-lg border border-light-400 bg-white py-1 pl-3 pr-1 focus-within:ring-2 focus-within:ring-brand-700">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm text-dark-900 outline-none placeholder:text-light-900"
                />
                <span aria-hidden="true" className="h-5 w-px shrink-0 bg-light-300" />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition-colors hover:bg-brand-300 active:bg-brand-700 disabled:opacity-60"
                >
                  {submitting ? 'Saving…' : 'Subscribe'}
                </button>
              </div>
              {status.message && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`text-xs font-medium ${status.type === 'error' ? 'text-negative' : 'text-positive'}`}
                >
                  {status.message}
                </p>
              )}
            </form>
          </div>

          <nav aria-label="Footer" className="grid gap-8 sm:grid-cols-3">
            <div className="flex flex-col gap-4">
              <h2 className="font-display text-base font-semibold text-dark-900">Invest</h2>
              <ul className="flex flex-col gap-2.5">
                <li><Link to="/funds" className="text-sm text-light-900 transition-colors hover:text-dark-900">All Mutual Funds</Link></li>
                <li><Link to="/amc" className="text-sm text-light-900 transition-colors hover:text-dark-900">Asset Managers (AMC)</Link></li>
                <li><Link to="/compare" className="text-sm text-light-900 transition-colors hover:text-dark-900">Compare Funds</Link></li>
                <li><Link to="/calculators/mutual-fund-calculator" className="text-sm text-light-900 transition-colors hover:text-dark-900">Mutual Fund Calculator</Link></li>
                <li><Link to="/calculators/tax" className="text-sm text-light-900 transition-colors hover:text-dark-900">Income Tax Calculator</Link></li>
                <li><Link to="/calculators/investment" className="text-sm text-light-900 transition-colors hover:text-dark-900">Investment Comparison</Link></li>
                <li><Link to="/calculators/study-abroad-cost" className="text-sm text-light-900 transition-colors hover:text-dark-900">Study Abroad Cost Calculator</Link></li>
                <li><Link to="/calculators/home-affordability" className="text-sm text-light-900 transition-colors hover:text-dark-900">Home Affordability Calculator</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="font-display text-base font-semibold text-dark-900">Platform</h2>
              <ul className="flex flex-col gap-2.5">
                <li><Link to="/crowdfunding" className="text-sm text-light-900 transition-colors hover:text-dark-900">Crowdfunding Campaigns</Link></li>
                <li><Link to="/about" className="text-sm text-light-900 transition-colors hover:text-dark-900">About FundBridge</Link></li>
                <li><Link to="/dashboard" className="text-sm text-light-900 transition-colors hover:text-dark-900">Investor Dashboard</Link></li>
                <li><Link to="/register" className="text-sm text-light-900 transition-colors hover:text-dark-900">Open Free Account</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="font-display text-base font-semibold text-dark-900">Help</h2>
              <ul className="flex flex-col gap-2.5">
                <li><Link to="/learn" className="text-sm text-light-900 transition-colors hover:text-dark-900">Glossary &amp; FAQ</Link></li>
                <li><Link to="/learn#risk" className="text-sm text-light-900 transition-colors hover:text-dark-900">Risk &amp; Disclosures</Link></li>
                <li><Link to="/assistant" className="text-sm text-light-900 transition-colors hover:text-dark-900">Finance Buddy AI</Link></li>
                <li><Link to="/profile" className="text-sm text-light-900 transition-colors hover:text-dark-900">KYC &amp; BO Onboarding</Link></li>
              </ul>
            </div>
          </nav>
        </div>

        <p className="mt-12 border-t border-light-300 pt-8 text-xs leading-relaxed text-light-900">
          Investments in mutual funds and crowdfunding are subject to market and project risk. Past performance does not guarantee future returns. Figures shown are sourced from the connected MySQL database as simulated academic prototype data and carry the as-of date displayed alongside them. Read all scheme-related documents carefully before investing.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
