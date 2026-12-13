import { ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';

const TERMS = [
  { term: 'NAV', text: 'Net Asset Value. The value of one fund unit. It changes with the value of the fund investments.' },
  { term: 'AUM', text: 'Assets Under Management. The total market value a fund or company manages.' },
  { term: 'Expense ratio', text: 'The yearly fund management cost, shown as a percentage of assets.' },
  { term: 'Volatility', text: 'How much a value moves around its average. Higher volatility means larger movements.' },
  { term: 'Maximum drawdown', text: 'The largest fall from a peak to a later low point in a period.' },
  { term: 'Diversification', text: 'Spreading money across funds or projects so one loss does not decide the result.' },
  { term: 'SIP', text: 'Systematic Investment Plan. Investing a fixed amount at regular intervals.' },
  { term: 'Crowdfunding', text: 'Collecting small amounts from many people to fund a project. Usually not liquid.' },
  { term: 'Risk disclosure', text: 'A statement that explains the main risks of an investment or project.' },
  { term: 'AMC', text: 'Asset Management Company. The company that manages a mutual fund.' },
];

const RISKS = [
  { title: 'Market risk', text: 'Fund values can fall. Past performance does not indicate future results.' },
  { title: 'Liquidity risk', text: 'Crowdfunding participation is not a traded asset. Money may not be available when you want it.' },
  { title: 'Project risk', text: 'Campaigns may be delayed, cost more than planned, or fail to deliver.' },
  { title: 'Data limitations', text: 'Sample data may be incomplete. FundBridge hides metrics when history is not sufficient.' },
];

export default function Learn() {
  return (
    <div className="fb-container py-10">
      <PageHeader
        eyebrow="Learning centre"
        title="Understand the terms before you invest"
        description="These definitions are general education. They do not describe a specific product or promise any result."
        actions={<ButtonLink to="/assistant">Ask the AI assistant</ButtonLink>}
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <Card>
          <h2 className="text-lg font-semibold text-navy">Glossary</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {TERMS.map((item) => (
              <div key={item.term} className="rounded-xl border border-line p-4">
                <dt className="text-sm font-semibold text-ink">{item.term}</dt>
                <dd className="mt-1 text-sm text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <div className="space-y-6">
          <Card id="risk">
            <h2 className="text-lg font-semibold text-navy">Risk and disclosures</h2>
            <ul className="mt-3 space-y-3">
              {RISKS.map((risk) => (
                <li key={risk.title}>
                  <p className="text-sm font-semibold text-ink">{risk.title}</p>
                  <p className="text-sm text-muted">{risk.text}</p>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-navy">How FundBridge handles data</h2>
            <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-muted">
              <li>Sample NAV data is labelled as sample.</li>
              <li>Metrics are hidden when history is insufficient.</li>
              <li>The assistant cites its sources or says it cannot answer.</li>
              <li>All financial actions are simulated.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
