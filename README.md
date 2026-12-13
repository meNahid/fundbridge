# FundBridge

**Unified Mutual Fund & Crowdfunding Investment Platform — academic prototype (simulation only).**

FundBridge combines two marketplaces in one product:

1. **Mutual fund marketplace** — fund directory, search and filters, NAV history, risk and fee information, documents, comparison of two to four funds, watchlist.
2. **Crowdfunding marketplace** — organizer submission, document upload, admin review, campaign lifecycle, progress and updates, simulated contributions.

It also includes an investor dashboard and portfolio, a source-aware educational AI assistant, complaints and notifications, and a protected administration area.

> **Important boundary.** FundBridge is not a financial service. It does not accept deposits, process payments, hold money, sell investments or promise returns. It is not regulator-approved. All investments, contributions, balances and transactions are **simulated**, and sample/historical data is labelled as such.

---

## 1. Technology

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, React Hook Form + Zod |
| Backend | Node.js, Express, JWT, bcryptjs, Zod validation, Multer, Helmet, rate limiting |
| Database | MySQL with Prisma ORM (schema, migration, seed) |
| AI | Optional OpenAI-compatible provider; a deterministic source-grounded fallback works with no key |
| Tests | Node.js built-in test runner (`node --test`) |

Architecture is a **modular monolith**: routes → middleware → controllers → services → Prisma.

---

## 2. Repository structure

```
fundbridge/
├── client/                     # React + Vite application
│   └── src/
│       ├── components/{common,layout,charts,funds,campaigns}/
│       ├── context/            # AuthContext
│       ├── hooks/              # useFetch
│       ├── layouts/            # PublicLayout, DashboardLayout
│       ├── pages/{public,auth,funds,crowdfunding,portfolio,organizer,admin,ai}/
│       ├── routes/AppRoutes.jsx
│       ├── services/           # axios API modules
│       ├── styles/index.css
│       └── utils/format.js
├── server/
│   ├── prisma/{schema.prisma,migrations/,seed.js}
│   ├── src/
│   │   ├── config/             # env, prisma client
│   │   ├── middleware/         # auth (JWT/RBAC), validate, upload, rateLimit, error handler
│   │   ├── modules/            # auth, users, funds, campaigns, contributions, portfolio, documents, ai, admin, complaints
│   │   ├── routes/             # /me routes and API router
│   │   ├── utils/              # ApiError, response, finance, nav, audit, pagination
│   │   ├── app.js
│   │   └── server.js
│   └── tests/                  # node:test unit tests for business rules
├── docs/                       # API contract, schema, design system, test plan, diagrams
├── .gitignore
└── README.md
```

---

## 3. Prerequisites

- Node.js 20 LTS or newer (developed on Node 24)
- npm 10 or newer
- MySQL 8 (or MariaDB 10.6+) running locally
- Git

---

## 4. Local setup

### 4.1 Create the database

```sql
CREATE DATABASE fundbridge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'fundbridge'@'localhost' IDENTIFIED BY 'change_me';
GRANT ALL PRIVILEGES ON fundbridge.* TO 'fundbridge'@'localhost';
FLUSH PRIVILEGES;
```

### 4.2 Backend

```bash
cd server
npm install
cp .env.example .env          # then edit the values
npx prisma migrate deploy     # apply the committed migration
npm run seed                  # load sample funds, campaigns, users and documents
npm run dev                   # http://localhost:5000/api/v1
```

For local schema changes use `npx prisma migrate dev --name <change>` instead of `migrate deploy`.

### 4.3 Frontend

```bash
cd client
npm install
npm run dev                   # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:5000`. To call another API host, set `VITE_API_URL` (for example `https://api.example.com/api/v1`).

From the repository root you can also run:

```bash
npm run dev:server
npm run dev:client
```

### 4.4 Environment variables (`server/.env`)

```env
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
DATABASE_URL="mysql://fundbridge:change_me@localhost:3306/fundbridge"
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_chars
JWT_EXPIRES_IN=1d
UPLOAD_DIR=uploads
MAX_UPLOAD_MB=5
# Optional AI provider. Leave blank to use the built-in grounded fallback.
LLM_API_KEY=
LLM_MODEL=
LLM_BASE_URL=https://api.openai.com/v1
```

Never commit `.env`. `JWT_SECRET` must be long and random, and different per environment.

---

## 5. Seed accounts (development only)

Password for every sample account: `Passw0rd!`

| Role | Email |
|---|---|
| Platform administrator | `admin@fundbridge.test` |
| Investor | `investor@fundbridge.test` |
| Investor (second) | `investor2@fundbridge.test` |
| Project organizer | `organizer@fundbridge.test` |
| Fund manager | `manager@fundbridge.test` |

The seed creates two AMCs, six funds with 420 days of deterministic NAV history, fund and campaign documents, campaigns in `DRAFT`, `SUBMITTED`, `OPEN` and `COMPLETED` states, simulated contributions, approved and pending investment requests, a watchlist, notifications and a complaint.

`npm run seed` clears existing development data before it inserts. Do not run it against a database that holds data you need.

---

## 6. What the main flows do

**Authentication.** Register as investor or organizer (organizer profile created with `PENDING` verification). Login issues a signed JWT (expiry from `JWT_EXPIRES_IN`). Every protected request re-checks the account, role and status on the server.

**Mutual funds.** Public directory with search, category/type/risk filters, sorting and pagination. Fund detail shows objective, facts, latest NAV, NAV chart with range selection, documents and manager/AMC. Comparison accepts 2–4 funds and returns only metrics that exist for the selected periods; missing values are `null` and are explained in `notes`.

**Crowdfunding.** Organizers create a draft, upload at least one document and submit. Administrators move it through the lifecycle: `SUBMITTED → UNDER_REVIEW → APPROVED / REJECTED / CHANGES_REQUESTED`, then `APPROVED → OPEN`, and finally `FUNDED` / `UNSUCCESSFUL` / `COMPLETED` (with `SUSPENDED` possible from `OPEN`). Transitions are validated in `server/src/modules/campaigns/campaign.lifecycle.js`.

**Simulated contribution.** The server loads the campaign, checks status and deadline, checks min/max limits and remaining target, checks the idempotency key, then creates the contribution, updates `raisedAmount`, marks the campaign `FUNDED` at target, writes a transaction event and notifies the organizer inside one database transaction. A retried request key returns the stored result instead of charging twice.

**Investment requests.** An investor submits a request; the amount and fund must be valid. An administrator approves or rejects it. Units are calculated on the server from the latest stored NAV at approval time. Without NAV data approval is refused with a clear message.

**Portfolio.** Approved requests become fund holdings with units and, when NAV exists, a current value. Crowdfunding participation is listed separately by contribution amount and project status, never as a liquid market value.

**AI assistant.** Retrieves only data the user may access (public fund records, stored NAV, campaign data, document text), builds evidence blocks, strips instruction-like lines from documents, and answers with the configured LLM or the deterministic fallback. It cites sources, abstains when evidence is missing and refuses personal buy/sell advice. AI is optional: if it fails, the rest of the app is unaffected.

**Administration.** User/role management, fund manager AMC assignment, organizer verification, campaign review, investment request decisions, complaints, and audit logs. Each privileged action writes an audit record (actor, action, target, outcome, metadata, IP).

---

## 7. API

Base path: `/api/v1`. Success: `{ success, message, data }`. Paginated list: adds `meta`. Error: `{ success: false, message, errors: [] }`.

Full endpoint list, roles and examples: [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md).

---

## 8. Database

MySQL, schema in `server/prisma/schema.prisma`, migration in `server/prisma/migrations/20260101000000_init/`.

Key rules applied:

- `DECIMAL` for all money and NAV columns (never floating point).
- Foreign keys, unique constraints (`email`, fund `code`, `(fundId, navDate)`, `(userId, fundId)` watchlist, unique contribution/request keys) and indexes on frequent filters.
- Unique `requestKey` on `Contribution` and `InvestmentRequest` prevents duplicate processing.
- Campaign aggregates are updated in the same transaction as the contribution.
- Transaction and audit history is append-only through the API.

Details and relationships: [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md).

---

## 9. Tests

```bash
cd server
npm test
```

The suite covers campaign lifecycle transitions, contribution rules (limits, closed/expired campaign, remaining target, duplicate safety logic), investment minimum rules, NAV return/volatility/drawdown handling with insufficient data, portfolio valuation, and AI injection stripping, abstention and advice refusal.

Test plan and known gaps: [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md).

**Verification status in this environment:** `npm test` passes (27 tests), `npx prisma validate` and `npx prisma generate` pass, and `npm run build` for the client succeeds. The HTTP layer was smoke-tested for health, validation errors and 404. End-to-end database flows (migrate, seed, login, contribution, approval) were **not** run here because this machine has no MySQL server and no administrative rights to install one. Run the setup steps in section 4 on a machine with MySQL before the demo.

---

## 10. Security notes

- Passwords are hashed with bcrypt; hashes are never returned by any endpoint.
- JWT is verified on every protected request; suspended accounts are rejected.
- Role **and resource ownership** checks happen on the server (for example organizers can only edit their own campaigns; fund managers only their AMC's funds; investors only their own portfolio).
- Zod validates every request body, query and params.
- Prisma parameterised queries (no string-built SQL).
- Rate limits: 20 login/register attempts per 15 minutes, 300 API calls per minute, 20 AI calls per minute, 20 uploads per minute.
- Upload type and size validation (PDF, DOC/DOCX, TXT, CSV; default 5 MB); files are served only through an access-checked download route.
- Helmet security headers, narrow CORS, central error handler that hides stack traces and database internals in production.
- Uploaded document text is treated as untrusted and instruction-like lines are stripped before it reaches the assistant.

Known limitations for a real deployment: tokens are stored in `localStorage` (no refresh-token rotation), there is no email verification or password reset, and uploaded text extraction supports plain text files only.

---

## 11. Team allocation

| Member | Scope |
|---|---|
| 1 | Authentication, foundation, shared UI, routing, design system |
| 2 | Mutual fund marketplace |
| 3 | Crowdfunding marketplace |
| 4 | Investor dashboard, portfolio, analytics |
| 5 | AI assistant, documents, integration and QA |

Shared files (Prisma schema, API client, route registry, design tokens) follow the conventions in `docs/DESIGN_SYSTEM.md` and `docs/API_CONTRACT.md`.

---

## 12. Documentation index

| File | Content |
|---|---|
| `docs/PROJECT_GUIDE.md` | Approved scope, stack, roles and conventions |
| `docs/API_CONTRACT.md` | Every endpoint, role, request and response |
| `docs/DATABASE_SCHEMA.md` | Tables, fields, keys, constraints and indexes |
| `docs/DESIGN_SYSTEM.md` | Palette, typography, components and page patterns |
| `docs/TEST_PLAN.md` | Scenarios, automated coverage, known gaps |
| `docs/ERD.md` | Entity relationship diagram (Mermaid) |
| `docs/ARCHITECTURE.md` | Architecture diagram (Mermaid) |

---

*FundBridge — Connecting people. Empowering investments.*
