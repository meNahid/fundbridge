import { Card } from '../../components/common/Card.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { ButtonLink } from '../../components/common/Button.jsx';
import { Alert } from '../../components/common/Feedback.jsx';

const ROLES = [
  { role: 'Investor', text: 'Browse funds and campaigns, compare funds, keep a watchlist, submit simulated requests and contributions, view own portfolio.' },
  { role: 'Project organizer', text: 'Create campaign drafts, upload documents, respond to review feedback and post updates.' },
  { role: 'Fund manager', text: 'Maintain funds of their asset management company, add NAV points and upload documents.' },
  { role: 'Platform administrator', text: 'Manage users and roles, review campaigns, verify organizers, decide investment requests and read audit logs.' },
  { role: 'Financial expert', text: 'Consultation features are planned. This prototype does not include licensed advice.' },
];

const STACK = [
  ['Frontend', 'React, Vite, Tailwind CSS, React Router, Axios, Recharts'],
  ['Backend', 'Node.js, Express, JWT, bcrypt, Zod, Multer'],
  ['Database', 'MySQL with Prisma ORM and migrations'],
];

export default function About() {
  return (
    <div className="fb-container py-10">
      <PageHeader
        eyebrow="About the project"
        title="FundBridge — a software engineering laboratory project"
        description="A unified mutual fund and crowdfunding platform prototype for Bangladesh, built by a five-member student team."
        actions={<ButtonLink to="/funds" variant="secondary">Explore the platform</ButtonLink>}
      />

      <Alert tone="warn" title="Not a financial service">
        FundBridge is an academic prototype. It does not accept real money, does not process payments, does not sell
        investments and is not regulator-approved. All investments, contributions and balances are simulated.
      </Alert>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-navy">Project objectives</h2>
          <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-muted">
            <li>Centralise fund profiles, NAV history, fees and documents.</li>
            <li>Support campaign submission, admin review and progress tracking.</li>
            <li>Simulate mutual fund requests and crowdfunding contributions with server-side rules.</li>
            <li>Show fund holdings and crowdfunding participation separately in one dashboard.</li>
            <li>Provide grounded, source-aware AI explanations.</li>
            <li>Enforce role-based access on the server and audit privileged actions.</li>
          </ul>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-navy">Roles in the platform</h2>
          <dl className="mt-3 space-y-3">
            {ROLES.map((item) => (
              <div key={item.role}>
                <dt className="text-sm font-semibold text-ink">{item.role}</dt>
                <dd className="text-sm text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-navy">Technology</h2>
          <dl className="mt-3 space-y-3">
            {STACK.map(([layer, value]) => (
              <div key={layer}>
                <dt className="text-sm font-semibold text-ink">{layer}</dt>
                <dd className="text-sm text-muted">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-navy">Team ownership</h2>
          <ol className="mt-3 list-inside list-decimal space-y-1.5 text-sm text-muted">
            <li>Member 1 — authentication, foundation, shared UI and routing</li>
            <li>Member 2 — mutual fund marketplace</li>
            <li>Member 3 — crowdfunding marketplace</li>
            <li>Member 4 — investor dashboard, portfolio and analytics</li>
            <li>Member 5 — AI assistant, documents, integration and QA</li>
          </ol>
          <p className="mt-4 text-sm text-muted">
            Permissions, API format, database relationships and design tokens are shared conventions, not per-module
            choices.
          </p>
        </Card>
      </div>
    </div>
  );
}
