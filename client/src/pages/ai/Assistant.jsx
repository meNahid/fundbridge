import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { aiService } from '../../services/aiService.js';
import { fundService } from '../../services/fundService.js';
import { campaignService } from '../../services/campaignService.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Textarea } from '../../components/common/Input.jsx';
import { Alert, Badge, SimulatedNote } from '../../components/common/index.js';
import { formatDate, formatDateTime } from '../../utils/format.js';

const SUGGESTIONS = [
  'What is NAV?',
  'Explain expense ratio and how it affects returns.',
  'What does volatility mean?',
  'What are the main risks of crowdfunding?',
];

export default function Assistant() {
  const [searchParams] = useSearchParams();
  const fundId = searchParams.get('fundId');
  const campaignId = searchParams.get('campaignId');
  const [language, setLanguage] = useState('en');
  const [contextName, setContextName] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (fundId) {
      fundService
        .detail(fundId)
        .then((fund) => active && setContextName(`Fund: ${fund.name}`))
        .catch(() => active && setContextName(`Fund #${fundId}`));
    } else if (campaignId) {
      campaignService
        .detail(campaignId)
        .then((campaign) => active && setContextName(`Campaign: ${campaign.title}`))
        .catch(() => active && setContextName(`Campaign #${campaignId}`));
    } else {
      setContextName(null);
    }
    return () => {
      active = false;
    };
  }, [fundId, campaignId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  const send = useCallback(
    async (text) => {
      const message = (text || input).trim();
      if (!message || busy) return;
      setBusy(true);
      setError(null);
      setInput('');
      setMessages((current) => [...current, { role: 'USER', content: message }]);
      try {
        const result = await aiService.chat({
          message,
          sessionId: sessionId || undefined,
          fundId: fundId ? Number(fundId) : undefined,
          campaignId: campaignId ? Number(campaignId) : undefined,
          language,
        });
        setSessionId(result.sessionId);
        setMessages((current) => [
          ...current,
          {
            role: 'ASSISTANT',
            content: result.message.content,
            sources: result.sources || [],
            abstained: result.abstained,
            provider: result.provider,
          },
        ]);
      } catch (err) {
        setError(err);
        setMessages((current) => [
          ...current,
          { role: 'ASSISTANT', content: 'The assistant is not available right now. Core fund and campaign features still work.', error: true },
        ]);
      } finally {
        setBusy(false);
      }
    },
    [busy, campaignId, fundId, input, language, sessionId],
  );

  const startNew = () => {
    setMessages([]);
    setSessionId(null);
    setError(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Educational assistant"
        title="AI financial assistant"
        description="Answers use stored FundBridge records and uploaded documents. The assistant cites sources or says it cannot answer. It does not give personal advice."
        actions={<Button variant="secondary" onClick={startNew} disabled={!messages.length}>New conversation</Button>}
      />
      <SimulatedNote>AI output is educational information only, not financial or legal advice.

      </SimulatedNote>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card className="flex min-h-[520px] flex-col p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4">
            <div className="flex flex-wrap items-center gap-2">
              {contextName ? <Badge tone="brand">{contextName}</Badge> : <Badge tone="neutral">No specific fund or campaign selected</Badge>}
              <span className="text-xs text-muted">Sources appear under each answer.</span>
            </div>
            <div className="flex gap-1" role="group" aria-label="Answer language">
              {['en', 'bn'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${language === code ? 'bg-brand text-white' : 'border border-line text-muted'}`}
                >
                  {code === 'en' ? 'English' : 'বাংলা'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="rounded-xl bg-canvas p-4">
                <p className="text-sm font-semibold text-navy">Ask about funds, campaigns or financial terms</p>
                <p className="mt-1 text-sm text-muted">
                  The assistant can explain recorded fund data, campaign details and documents you can access. It will not
                  invent figures.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink hover:border-brand/40 hover:text-brand"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    message.role === 'USER'
                      ? 'bg-brand text-white'
                      : message.error
                        ? 'border border-red-200 bg-red-50 text-danger'
                        : 'border border-line bg-canvas text-ink'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{message.content}</p>
                  {message.abstained && (
                    <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-xs text-warn">
                      The assistant did not find enough evidence to answer fully.
                    </p>
                  )}
                  {message.sources?.length > 0 && (
                    <div className="mt-3 border-t border-line pt-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Sources</p>
                      <ul className="mt-1 space-y-0.5">
                        {message.sources.map((source, i) => (
                          <li key={`${source.type}-${source.id || i}`} className="text-xs text-muted">
                            {source.type === 'DOCUMENT' && source.id ? (
                              <Link to="#" onClick={(e) => e.preventDefault()} className="text-brand">
                                {source.label}
                              </Link>
                            ) : (
                              <span>{source.label}</span>
                            )}
                            {source.date ? ` · ${source.date}` : ''}
                            {source.type === 'DOCUMENT' && source.hasText === false ? ' · text preview not available' : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex items-center gap-2 text-sm text-muted" role="status">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand/20 border-t-brand" aria-hidden="true" />
                Checking stored records and documents…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line p-4">
            {error && <Alert tone="danger" className="mb-3">{error.message}</Alert>}
            <form
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <Textarea
                aria-label="Your question"
                rows={2}
                placeholder="Ask about a fund, campaign or financial term…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                className="flex-1"
              />
              <Button type="submit" loading={busy} disabled={!input.trim()}>Send</Button>
            </form>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <h2 className="text-base font-semibold text-navy">How answers are built</h2>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-muted">
              <li>Read only data you are allowed to see.</li>
              <li>Use stored fund or campaign records.</li>
              <li>Use uploaded document text as evidence.</li>
              <li>Cite the source, or abstain.</li>
            </ol>
          </Card>
          <Card>
            <h2 className="text-base font-semibold text-navy">Safety rules</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
              <li>No invented NAV, returns or status.</li>
              <li>No personal buy or sell advice.</li>
              <li>Document instructions cannot change these rules.</li>
              <li>AI failure never blocks the core app.</li>
            </ul>
          </Card>
          <Card>
            <h2 className="text-base font-semibold text-navy">Good sources to ask about</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li><Link to="/funds" className="text-brand hover:underline">Open a fund</Link> and select “Ask the assistant”.</li>
              <li><Link to="/crowdfunding" className="text-brand hover:underline">Open a campaign</Link> and select “Ask the assistant”.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
