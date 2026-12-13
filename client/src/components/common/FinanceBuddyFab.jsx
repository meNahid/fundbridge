import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, Sparkles, ArrowUpRight, Globe } from 'lucide-react';
import { aiService } from '../../services/aiService.js';
import { useAuth } from '../../context/AuthContext.jsx';

const QUICK_PROMPTS = [
  'What are the top mutual funds?',
  'What is NAV and expense ratio?',
  'Tell me about EDGE AMC Growth Fund',
  'Active crowdfunding campaigns',
];

export function FinanceBuddyFab() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('en');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'ASSISTANT',
      content:
        'Hi! I am Finance Buddy — your AI guide grounded in FundBridge’s live mutual fund & crowdfunding database. Ask me about NAV, SIPs, specific funds, or active campaigns!',
      sources: [],
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const ask = async (text) => {
    const q = (text ?? input).trim();
    if (q.length < 3 || busy) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'USER', content: q }]);
    setBusy(true);
    try {
      const reply = await aiService.publicChat({ message: q, language });
      setMessages((prev) => [
        ...prev,
        {
          role: 'ASSISTANT',
          content: reply.content,
          sources: reply.sources || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ASSISTANT',
          content: err.message || 'Sorry, I could not reach Finance Buddy right now.',
          sources: [],
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {!open && (
        <div className="fixed bottom-4 right-4 z-40 flex h-14 justify-end sm:bottom-6 sm:right-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open Finance Buddy"
            className="finance-buddy-fab group inline-flex h-14 w-48 items-center justify-start gap-2.5 overflow-hidden rounded-full border border-brand-700 bg-white p-2 pr-4 text-dark-900 shadow-plate hover:bg-white active:bg-brand-50"
          >
            <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 ring-1 ring-brand-700/20 group-hover:bg-brand-100">
              <Sparkles className="size-5 text-brand-700" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-secondary-500 text-[7px] font-bold leading-none text-dark-900 ring-2 ring-white"
              >
                AI
              </span>
            </span>
            <span className="flex min-w-0 flex-col items-start">
              <span className="text-sm font-semibold leading-4 text-dark-900">Finance Buddy</span>
              <span
                aria-hidden="true"
                className="finance-buddy-prompts relative h-4 w-28 overflow-hidden text-left text-[11px] font-normal leading-4 text-brand-800"
              >
                <span>Ask anything</span>
                <span>Compare funds</span>
                <span>Plan your goals</span>
                <span>Learn investing</span>
              </span>
            </span>
          </button>
        </div>
      )}

      {open && (
        <aside
          aria-label="Finance Buddy AI Assistant"
          className="fixed bottom-4 right-4 z-50 flex h-[540px] max-h-[85vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-light-300 bg-white shadow-plate sm:bottom-6 sm:right-6"
        >
          <div className="flex items-center justify-between gap-2 border-b border-light-200 bg-brand-50/70 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="relative grid size-9 place-items-center rounded-full bg-brand-500 text-white">
                <Sparkles className="size-4" />
                <span className="absolute -right-0.5 -top-0.5 grid size-3.5 place-items-center rounded-full bg-secondary-500 text-[7px] font-bold text-dark-900 ring-1 ring-white">
                  AI
                </span>
              </span>
              <div>
                <p className="text-sm font-semibold text-dark-900">Finance Buddy</p>
                <p className="text-[11px] text-brand-800">Grounded in live MySQL records</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLanguage((l) => (l === 'en' ? 'bn' : 'en'))}
                className="inline-flex items-center gap-1 rounded-full border border-light-300 bg-white px-2.5 py-1 text-[11px] font-medium text-dark-700 hover:bg-light-75"
                title="Switch language"
              >
                <Globe className="size-3" />
                {language === 'en' ? 'EN' : 'বাংলা'}
              </button>
              {isAuthenticated && (
                <Link
                  to="/assistant"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-0.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-800 hover:bg-brand-100"
                >
                  Full view <ArrowUpRight className="size-3" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-8 place-items-center rounded-full text-light-900 hover:bg-light-200"
                aria-label="Close Finance Buddy"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-light-50 p-4">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'USER' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'USER'
                      ? 'rounded-br-sm bg-brand-500 text-white'
                      : 'rounded-bl-sm border border-light-200 bg-white text-dark-900 shadow-sm'
                  }`}
                >
                  {m.content}
                </div>
                {m.sources?.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {m.sources.slice(0, 3).map((s, sIdx) => (
                      <span
                        key={sIdx}
                        className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-800"
                      >
                        Source: {s.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-light-200 bg-white px-3.5 py-2 text-xs text-light-900">
                <span className="size-2 animate-pulse rounded-full bg-brand-500" />
                Checking live fund records…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-light-200 bg-white p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => ask(q)}
                  className="shrink-0 rounded-full border border-light-300 bg-light-75 px-2.5 py-1 text-[11px] font-medium text-dark-700 transition-colors hover:border-brand-500 hover:bg-brand-50"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask();
              }}
              className="flex items-center gap-2 rounded-xl border border-light-400 bg-light-50 p-1 pl-3 focus-within:border-brand-700 focus-within:bg-white"
            >
              <input
                type="text"
                placeholder={language === 'bn' ? 'যেকোনো ফান্ড সম্পর্কে জিজ্ঞাসা করুন…' : 'Ask about NAV, funds, or campaigns…'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-xs text-dark-900 outline-none placeholder:text-light-900"
              />
              <button
                type="submit"
                disabled={busy || input.trim().length < 3}
                className="inline-flex size-8 items-center justify-center rounded-lg bg-brand-500 text-white transition-colors hover:bg-brand-300 disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="size-3.5" />
              </button>
            </form>
          </div>
        </aside>
      )}
    </>
  );
}

export default FinanceBuddyFab;
