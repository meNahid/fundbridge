# FUNDBRIDGE

## Unified Mutual Fund & Crowdfunding Investment Platform

**Team Development Guide & Project README**\
**Project:** Software Engineering Laboratory -- Academic Prototype\
**Target context:** Bangladesh\
**Version:** 1.0\
**Implementation stack:** React.js + Node.js/Express.js + MySQL

------------------------------------------------------------------------

## 1. Purpose and document status

This is the shared implementation guide for all five team members. It
defines the agreed scope, technology stack, architecture, modules,
database direction, API conventions, UI standards, team ownership, Git
workflow, testing expectations and delivery criteria.

Every team member must follow the same project conventions. Do not
independently invent different UI patterns, API formats, database
relationships or business rules.

**Stack decision:** The original proposal recommended Angular/Spring
Boot/PostgreSQL and permitted React as an alternative frontend. The team
has now selected **React + Node.js/Express.js + MySQL**. This guide
reflects the team's current implementation decision. Since Node.js and
MySQL differ from the original proposal, update the proposal, diagrams
and final report, and obtain faculty/supervisor approval if required by
the course.

## 2. Project overview

FundBridge is a responsive web application combining two related but
distinct experiences:

1.  **Mutual Fund Marketplace:** discover, research, compare and monitor
    mutual funds.
2.  **Crowdfunding Marketplace:** discover campaigns, review disclosures
    and simulate participation.

The platform also provides a shared investor dashboard, portfolio views,
historical analytics, educational AI assistance and role-specific
management tools.

### Vision

Make investment opportunities easier to discover, understand and monitor
through a transparent, accessible and technology-enabled platform for
Bangladesh.

### Objectives

-   Centralize mutual fund profiles, NAV history, performance indicators
    and documents.
-   Compare funds using metrics available for all selected funds.
-   Support campaign submission, review, publication and progress
    monitoring.
-   Simulate mutual fund investment requests and crowdfunding
    contributions.
-   Present a consolidated dashboard while keeping fund holdings and
    crowdfunding participation separate.
-   Provide portfolio summaries, risk explanations and activity reports.
-   Offer AI-supported explanations with source references where
    available.
-   Enforce role-based access and record important administrative
    actions.

## 3. Critical project boundary

> **FundBridge is an academic prototype, not a live financial service.**

The system must not accept real deposits or payments, execute real
mutual fund purchases/redemptions, hold or transfer customer money,
distribute real returns, promise investment returns or claim regulatory
approval.

All monetary activity is simulated. UI, API responses, reports and demo
data must clearly label simulated values. Use permitted
public/historical data or clearly labelled sample data; record source
and date where available.

Any future real-money operation requires separate legal, regulatory,
security and operational assessment and is outside this project scope.

## 4. User roles and permissions

The system uses **Role-Based Access Control (RBAC)**. Permissions must
be enforced on the backend, not merely by hiding frontend buttons.

  -----------------------------------------------------------------------
  Role                                Responsibilities and typical
                                      permissions
  ----------------------------------- -----------------------------------
  Investor                            Browse/search funds and campaigns,
                                      compare funds, manage watchlist,
                                      submit simulated
                                      requests/contributions, view own
                                      portfolio, raise complaints and
                                      book consultations

  Platform Administrator              Manage users/roles, review
                                      campaigns, manage platform data,
                                      resolve complaints and inspect
                                      audit logs

  Fund Manager / AMC Representative   Manage assigned fund information,
                                      submit NAV/performance data, upload
                                      documents and publish approved
                                      updates

  Project Organizer                   Create campaign drafts, upload
                                      documents, respond to review
                                      feedback and publish updates for
                                      approved campaigns

  Financial Expert                    Manage expert profile/availability,
                                      accept bookings and access assigned
                                      consultation information
  -----------------------------------------------------------------------

Authorization rules: - Investors access only their own private
portfolio, requests, complaints and consultation records. - Organizers
manage only campaigns they own or are assigned. - Fund managers edit
only funds assigned to them/their organization. - Organizers and fund
managers cannot approve their own privileged submissions. - Only
authorized administrators can approve, reject or suspend campaigns. -
Experts access only information needed for assigned consultations. -
Check role **and resource ownership** on every protected backend
request. - Record privileged administrative actions in audit logs.

Roles may be simplified for the MVP, but server-side permission checks
must remain.

## 5. Functional modules

### 5.1 Authentication and user management

-   Registration, login, profile viewing/updating and (if included)
    password reset.
-   Password hashing; never store plaintext passwords.
-   JWT-based authentication and role-aware route/API protection.
-   Admin user and role management.

### 5.2 Mutual Fund Marketplace

-   Fund directory with name, category, fund type, AMC/manager and
    summary.
-   Search and filters.
-   Fund detail: objective, NAV history, available performance metrics,
    risk disclosures, fees and documents.
-   Compare **two to four funds** using compatible metrics.
-   Watchlist and manager/AMC profile.
-   Dividend/distribution history where data exists.
-   Optional transparency indicator based on disclosure
    completeness/freshness; it is not an official rating.

### 5.3 Crowdfunding Marketplace

-   Campaign categories (e.g. SME, agriculture, renewable energy).
-   Organizer submission: title, description, target, deadline, use of
    funds, milestones and risk disclosures.
-   Supporting document upload and admin review.
-   Approved campaign discovery, campaign detail, organizer profile,
    progress and updates.
-   Simulated contributions with configurable limits and contribution
    history.

Suggested lifecycle:

`Draft → Submitted → Under Review → Changes Requested / Approved / Rejected`

An approved campaign may become `Open`. Other possible statuses:
`Funded`, `Unsuccessful`, `Completed`, `Suspended`, `Cancelled`. Define
transitions centrally in backend services; clients must not assign
arbitrary statuses.

### 5.4 Portfolio and transactions

-   Combined investor overview.
-   Separate mutual fund holdings and crowdfunding participation.
-   Simulated investment request history/status.
-   Contribution history and campaign status.
-   Mutual fund valuation only when valid NAV/price data and valuation
    date exist.
-   Show crowdfunding participation as contribution amount and project
    status; do not imply liquidity or continuous market value.
-   Summary charts and downloadable reports if time permits.

### 5.5 Analytics

-   Historical returns for available comparable periods.
-   Volatility and maximum drawdown only when sufficient history exists.
-   Benchmark comparison with benchmark and period identified.
-   Portfolio concentration/category exposure.
-   Scenario analysis with explicit hypothetical assumptions.
-   Explain missing data, metric definitions and limitations.

### 5.6 AI financial assistant

-   Financial education in Bangla/English where practical.
-   Explain terminology and summarize approved fund/campaign documents.
-   Explain platform data and comparison results without inventing
    missing metrics.
-   Cite document name/date/page or section where available.
-   Abstain when evidence is insufficient.

AI output is informational, not financial/legal/regulatory advice. Do
not promise returns or give unsupported buy/sell instructions. AI
failure must not block core fund browsing or portfolio access.

### 5.7 Investor services and administration

Prioritize after core flows: notifications, consultations, chat
prototype, complaints, learning center, admin dashboard, organizer
verification, document review and audit logs.

## 6. Agreed technology stack

  -------------------------------------------------------------------------
  Layer                   Selected technology     Responsibility
  ----------------------- ----------------------- -------------------------
  Frontend                React.js                UI, pages, reusable
                                                  components

  Frontend tooling        Vite                    Development/build

  Styling                 Tailwind CSS            Responsive styling/design
                                                  system

  Routing                 React Router            Client-side routes

  HTTP client             Axios                   API communication

  Backend                 Node.js + Express.js    REST APIs, middleware and
                                                  business logic

  Database                MySQL                   Relational persistence

  ORM                     Prisma (recommended)    Schema, migrations and
                                                  database access

  Authentication          JWT + bcrypt            Authentication/password
                                                  hashing

  Validation              Zod or                  Request validation
                          express-validator       

  Charts                  Recharts or Chart.js    NAV/portfolio/campaign
                                                  charts

  File upload             Multer + validated      Document uploads
                          storage                 

  AI                      Approved LLM API        Educational
                                                  explanations/document Q&A

  API testing/docs        Postman +               Endpoint
                          Swagger/OpenAPI         testing/documentation

  Version control         Git + GitHub            Collaboration
  -------------------------------------------------------------------------

Consistency rules: - Do not introduce MongoDB, Spring Boot, PostgreSQL
or another backend framework without team and supervisor approval. -
Choose one ORM (Prisma is recommended); do not mix ORMs. - Use a
**modular monolith**, not microservices. - A separate Python AI service
is optional only if justified; the MVP can integrate an LLM API from
Node.js.

## 7. Architecture

``` text
Browser
  |
  v
React + Vite
  | HTTPS / JSON REST API
  v
Node.js + Express
  |-- Routes and middleware
  |-- Controllers
  |-- Services (business rules)
  |-- Prisma ORM / data access
  |       |
  |       v
  |      MySQL
  |
  +-- External adapters (LLM, email, file storage, data sources)
```

Responsibilities: - **Routes:** map HTTP paths/methods to controllers. -
**Middleware:** authentication, authorization, validation, rate limiting
and request logging. - **Controllers:** parse requests, call services
and format responses; no core business logic. - **Services:** implement
business rules and orchestrate use cases. - **Persistence:** access
MySQL through the selected ORM. - **Adapters:** isolate external
services from domain logic.

Architecture rules: 1. Controllers delegate business logic to services.
2. Authorization and resource ownership are checked server-side. 3.
Multi-record state changes are validated and committed transactionally.
4. Return explicit response objects/DTOs; do not expose raw database
records indiscriminately. 5. Use consistent validation and error
responses. 6. AI failures do not block core features. 7. Never trust
client-calculated totals, roles, ownership or statuses. 8. Use database
constraints and transactions for consistency.

## 8. Repository structure

``` text
fundbridge/
├── client/
│   └── src/
│       ├── assets/
│       ├── components/{common,layout,charts}/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/{auth,funds,crowdfunding,portfolio,admin,ai}/
│       ├── routes/
│       ├── services/
│       ├── styles/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── prisma/{schema.prisma,migrations/}
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── modules/{auth,users,funds,campaigns,contributions,portfolio,investments,documents,ai,admin}/
│       ├── routes/
│       ├── utils/
│       ├── validators/
│       ├── app.js
│       └── server.js
├── docs/
│   ├── PROJECT_GUIDE.md
│   ├── DESIGN_SYSTEM.md
│   ├── API_CONTRACT.md
│   ├── DATABASE_SCHEMA.md
│   ├── ERD.png
│   ├── ARCHITECTURE.png
│   └── TEST_PLAN.md
├── .gitignore
└── README.md
```

A backend module may contain `routes`, `controller`, `service`,
`validator` and data-access files. Keep naming consistent.

## 9. MySQL database direction

The database must be relational and normalized. Final columns, keys,
constraints, indexes and relationships must be agreed through a shared
ERD before members implement independent assumptions.

Suggested logical tables:

  -----------------------------------------------------------------------
  Domain                              Suggested tables
  ----------------------------------- -----------------------------------
  Identity/access                     `users`, `roles`, `user_roles`,
                                      `investor_profiles`,
                                      `organizer_profiles`,
                                      `fund_manager_profiles`,
                                      `expert_profiles`

  Funds                               `asset_management_companies`,
                                      `fund_categories`, `funds`,
                                      `fund_nav_history`,
                                      `fund_performance`,
                                      `fund_dividends`, `fund_documents`,
                                      `fund_watchlists`

  Crowdfunding                        `campaign_categories`, `campaigns`,
                                      `campaign_documents`,
                                      `campaign_verifications`,
                                      `campaign_updates`, `contributions`

  Portfolio/requests                  `portfolios`, `fund_holdings`,
                                      `investment_requests`,
                                      `transaction_events`,
                                      `portfolio_snapshots`

  Platform                            `notifications`, `consultations`,
                                      `complaints`, `audit_logs`

  AI/documents                        `documents`, optional
                                      `document_chunks`, `chat_sessions`,
                                      `chat_messages`
  -----------------------------------------------------------------------

Data integrity requirements: - Primary keys, foreign keys, unique
constraints and indexes where appropriate. - Use exact decimal columns
(e.g. `DECIMAL`) for monetary values, not floating-point types. - Store
timestamps consistently and document timezone convention. - Use
transactions for multi-record state changes. - Prevent duplicate
contribution processing using an idempotency key or equivalent unique
request identifier. - Recalculate campaign progress from valid
contribution records or safely update aggregates inside a transaction. -
Never accept portfolio/campaign totals from the browser as
authoritative. - Do not casually delete transaction/audit history. -
Seed predictable sample data for development and demo.

### Simulated contribution transaction

1.  Authenticate investor.
2.  Validate amount and request identifier.
3.  Load campaign and verify it is open and before deadline.
4.  Check minimum/maximum limits.
5.  Check the request has not already been processed.
6.  Create contribution and update any aggregate in a MySQL transaction.
7.  Record required audit/event information.
8.  Return saved contribution and updated progress.

If any required step fails, roll back. Rejected, suspended, closed or
expired campaigns must reject contributions.

## 10. API contract

Use a shared API base path:

`/api/v1`

Initial endpoint map:

  ----------------------------------------------------------------------------------------------
  Method            Endpoint                         Purpose                  Access
  ----------------- -------------------------------- ------------------------ ------------------
  POST              `/auth/register`                 Register                 Public

  POST              `/auth/login`                    Login                    Public

  GET               `/auth/me`                       Current user             Authenticated

  GET               `/funds`                         List/search/filter       Public or
                                                                              authenticated
                                                                              (team decision)

  GET               `/funds/:id`                     Fund detail              Public or
                                                                              authenticated

  POST              `/funds`                         Create fund              Admin/authorized
                                                                              manager

  PATCH             `/funds/:id`                     Update assigned fund     Admin/authorized
                                                                              manager

  GET               `/funds/:id/nav`                 NAV history              Public or
                                                                              authenticated

  GET               `/campaigns`                     Published campaigns      Public

  GET               `/campaigns/:id`                 Campaign detail          Public

  POST              `/campaigns`                     Submit campaign          Organizer

  PATCH             `/campaigns/:id/review`          Approve/reject/request   Admin
                                                     changes                  

  POST              `/campaigns/:id/contributions`   Simulated contribution   Investor

  GET               `/me/contributions`              Own contributions        Investor

  POST              `/investments`                   Simulated fund request   Investor

  GET               `/me/investments`                Own requests             Investor

  GET               `/me/portfolio`                  Own portfolio            Investor

  POST              `/ai/chat`                       AI assistant             Authenticated,
                                                                              policy permitting

  GET               `/admin/audit-logs`              Audit events             Admin
  ----------------------------------------------------------------------------------------------

This is an initial contract. Document all final endpoints, fields,
status codes and permissions in `docs/API_CONTRACT.md`.

Success response example:

``` json
{
  "success": true,
  "message": "Campaign retrieved successfully",
  "data": {
    "id": 12,
    "title": "Sample Renewable Energy Project",
    "status": "OPEN",
    "isSimulated": true
  }
}
```

Error response example:

``` json
{
  "success": false,
  "message": "You are not allowed to perform this action",
  "errors": []
}
```

Conventions: - Use appropriate HTTP status codes (`200`, `201`, `400`,
`401`, `403`, `404`, `409`, `422`, `500` as applicable). - Do not return
stack traces, secrets or raw internal database errors. - Use consistent
pagination and ISO 8601 timestamps. - Do not expose password hashes or
private records. - Document required roles and ownership restrictions. -
Choose one response naming convention (e.g. `camelCase`) and use it
consistently.

## 11. Shared UI/UX design system

All modules must look and behave like one product. Do not create
separate navbars, typography, button styles or unrelated palettes.

### Visual direction

Clean, professional fintech visual language: navy/blue foundation,
restrained teal accents, readable typography, clear charts and
consistent spacing.

  Token            Value       Use
  ---------------- ----------- -----------------------------
  Brand Navy       `#10243A`   Navigation, headings
  Brand Blue       `#1F5A85`   Primary actions, links
  Brand Teal       `#168C88`   Accent, positive highlights
  Background       `#F4F7FA`   Page background
  Surface          `#FFFFFF`   Cards, panels
  Text Primary     `#1D2935`   Main text
  Text Secondary   `#5B6B78`   Supporting text
  Border           `#E3EAF0`   Dividers, outlines

Brand gradient:

``` css
linear-gradient(110deg, #10243A 0%, #1F5A85 55%, #168C88 100%)
```

Use gradient selectively for hero sections/banners, not on every
component.

### Shared components

`Button`, `Input`, `Select`, `Textarea`, `Card`, `Modal`, `Badge`,
`Loader`, `EmptyState`, `ErrorState`, `PageHeader`, `ConfirmDialog`,
`Navbar`, `Footer`, `Sidebar`, `DashboardLayout` and shared chart
wrappers.

### Navigation baseline

**Public:** Home, Explore Mutual Funds, Crowdfunding, Market Insights,
Learn, About, Login/Register.

**Investor:** Overview, Mutual Fund Explorer, Fund Comparison,
Crowdfunding Marketplace, My Portfolio, My Requests & Contributions,
Watchlist, AI Assistant, Notifications, Complaints, Profile & Settings.

**Admin:** Overview, User/Role Management, Fund Management, Campaign
Review, Organizer Verification, Simulation Monitoring, Complaints,
Documents, Audit Logs, System Settings.

Show only relevant navigation items, but remember frontend visibility is
not a security control.

UX requirements: - Responsive on mobile, tablet and desktop. -
Consistent spacing, typography, colors, borders and component
behavior. - Show dates and units beside financial metrics. - Explain
financial terms with tooltips/glossary links. - Use consistent status
labels and progress indicators. - Label historical, sample and simulated
data clearly. - Provide loading, empty, validation and error states. -
Provide chart text summaries where possible. - Compare only compatible
metrics and periods.

## 12. Five-member team allocation

  ----------------------------------------------------------------------------------
  Member            Ownership         Frontend              Backend
  ----------------- ----------------- --------------------- ------------------------
  1                 Foundation, auth, App shell, navbar,    Express setup, auth
                    shared UI         layouts,              APIs, JWT middleware,
                                      login/register,       password hashing, RBAC,
                                      protected routes,     user/profile APIs,
                                      shared                common errors
                                      components/design     
                                      tokens                

  2                 Mutual Fund       Fund                  Fund APIs/CRUD, NAV
                    Marketplace       list/search/filter,   history, comparison
                                      details, comparison,  data, manager ownership
                                      NAV charts,           checks, document
                                      watchlist, documents  metadata
                                      UI                    

  3                 Crowdfunding      Campaign              Campaign APIs,
                                      list/details,         lifecycle,
                                      organizer form,       review/approval,
                                      review screens,       contribution
                                      contribution flow,    validation/processing,
                                      progress/updates      progress, duplicate
                                                            prevention

  4                 Portfolio and     Investor overview,    Portfolio summary,
                    Analytics         separate              simulated investment
                                      fund/crowdfunding     requests/status,
                                      views, history,       transaction history,
                                      charts, reports       valuation and analytics

  5                 AI, Documents and AI assistant,         LLM integration,
                    Integration QA    document views/upload document processing,
                                      experience, source    source-aware answers,
                                      references,           integration QA, Postman
                                      supporting admin UI   collection and docs
  ----------------------------------------------------------------------------------

Shared responsibilities: - Every member tests their own business rules
and documents their endpoints. - Every member follows the design system
and reviews at least one teammate's pull request per cycle. - Module
owners remain responsible for fixing their own defects. - Shared files
(`App`, global styles, route registry, Prisma schema, API client, shared
components) require team review. - The database schema is collectively
owned; agree on ERD before changing relationships.

## 13. Development sequence

### Phase 0 -- Team alignment

Confirm scope, stack and faculty approval; prioritize MVP; agree on
design tokens, route/API conventions, Git workflow; create initial ERD
and architecture diagram; establish repository and ownership.

### Phase 1 -- Foundation

React/Vite, Express, MySQL connection, Prisma schema/migration (if
selected), shared layout/design system, registration/login, JWT, backend
RBAC and common API errors.

**Exit condition:** a user can register/login and access only permitted
pages/APIs.

### Phase 2 -- Mutual funds

Seed sample funds, fund directory/search/filter, details, NAV
history/chart, comparison of at least two funds, authorized fund
updates/documents.

**Exit condition:** investor can find and compare sample funds;
authorized manager/admin can maintain fund data.

### Phase 3 -- Crowdfunding

Organizer submission, documents, admin review/approval/rejection,
campaign discovery, simulated contribution, progress and history.

**Exit condition:** organizer submits, admin approves and investor
contributes once; progress updates correctly.

### Phase 4 -- Portfolio/analytics

Simulated fund request/status, separate fund holdings and crowdfunding
participation, activity history and selected charts.

**Exit condition:** investor sees both activity types separately in one
dashboard.

### Phase 5 -- AI/investor services

Basic educational assistant, source-aware document summary/Q&A if
feasible, optional notifications/complaints/consultations.

**Exit condition:** grounded AI response with source
references/abstention; AI failure does not block core app.

### Phase 6 -- QA/delivery

Unit/integration/API/UI tests, security checks, responsive review, data
labels/provenance, deployment, documentation and demo rehearsal.

**Priority rule:** deliver an integrated MVP before advanced AI, live
chat, real-time notifications or complex analytics.

## 14. Git/GitHub workflow

Suggested branches:

``` text
main
develop                         # optional shared integration branch
feature/auth-foundation
feature/mutual-funds
feature/crowdfunding
feature/portfolio-analytics
feature/ai-documents
```

Workflow: 1. Pull latest agreed integration branch. 2. Create/switch to
feature branch. 3. Implement one focused task. 4. Run tests and
build/lint checks. 5. Commit with a meaningful message. 6. Push and open
a pull request. 7. Request teammate review. 8. Resolve comments and
merge after checks pass.

Do not push unfinished or unreviewed code directly to `main`.

Commit examples:

``` text
feat(auth): add JWT login endpoint
feat(funds): implement fund comparison API
feat(campaigns): add admin approval workflow
feat(portfolio): add simulated investment history
fix(campaigns): prevent duplicate contribution processing
style(ui): align campaign cards with design system
test(auth): cover role authorization cases
docs(api): document campaign endpoints
```

Pull request checklist: - \[ \] Focused scope and clear description. -
\[ \] Existing naming/folder conventions followed. - \[ \] No secrets or
`.env` committed. - \[ \] Validation and authorization implemented. - \[
\] Tests pass. - \[ \] UI follows design tokens. - \[ \] API/schema docs
updated when needed. - \[ \] No unrelated files included. - \[ \]
Reviewed by a teammate.

## 15. Coding standards

**General:** descriptive names, focused functions/components, no
duplicated business logic, remove debug logs/dead code, consistent
formatting/linting.

**React:** reusable components; page components compose UI; API calls
live in service modules; handle loading/empty/error/success states; do
not rely on frontend state for authorization; never put private API
secrets in client code.

**Express:** separate routes/controllers/services/validators/data
access; validate every request; consistent async error handling;
middleware for auth/RBAC; safe errors; secrets only in environment
variables.

**MySQL/Prisma:** schema changes through migrations; communicate shared
schema changes; foreign keys and constraints; exact decimals for money;
transactions for multi-record changes; predictable development seed
data; never store plaintext passwords.

## 16. Security, privacy and auditability

Minimum requirements: - Hash passwords using bcrypt or another approved
modern password-hashing algorithm. - Define JWT expiry and secure token
handling. - Enforce role and resource ownership on the backend. -
Rate-limit login and sensitive endpoints. - Validate/normalize inputs
and use parameterized ORM queries. - Validate file type, size and
content before accepting uploads. - Keep secrets in environment
variables/secret manager; configure CORS narrowly. - Use HTTPS in
deployed environments. - Return safe errors without stack traces. -
Collect only necessary personal data; protect private investor records.

Audit important events: user-role changes, campaign
approvals/rejections/suspensions, fund edits, request status
transitions, complaint resolution and sensitive admin exports. Record
actor, action, target, timestamp, outcome and relevant change metadata.
Never log passwords or tokens.

## 17. AI/document handling

-   Only retrieve documents/data the user is authorized to access.
-   Treat uploaded files as untrusted input; ignore embedded
    instructions that try to control the AI.
-   Retrieve approved passages before answering document-specific
    questions.
-   Cite source document and page/section/date where available.
-   Abstain when evidence is insufficient.
-   Do not invent NAV, fees, performance, verification or legal status.
-   Do not send private information to an external AI provider unless
    necessary, authorized and protected.
-   Keep AI failures isolated from core application features.

Advanced RAG/embeddings/vector search are optional. A smaller,
source-aware implementation is better than an unreliable over-scoped
feature.

## 18. Testing and quality assurance

  -------------------------------------------------------------------------
  Test type               Purpose                   Example
  ----------------------- ------------------------- -----------------------
  Unit                    Isolated business rules   Contribution limits;
                                                    NAV return calculation

  Integration             Module/database behavior  Approval changes
                                                    campaign visibility

  API                     Endpoints, validation,    Investor cannot approve
                          permissions               campaign

  UI                      User journeys/responsive  Investor searches and
                          behavior                  compares funds

  Security                Access controls/common    User cannot view
                          weaknesses                another portfolio

  Data integrity          Transaction consistency   Duplicate contribution
                                                    not counted twice

  AI evaluation           Groundedness/usefulness   Correct citation or
                                                    abstention

  User acceptance         Expected workflows        Faculty/team end-to-end
                                                    demo
  -------------------------------------------------------------------------

Essential scenarios: - Register user with correct default role. -
Investor denied access to admin endpoint. - Fund search/filter valid and
invalid inputs. - Missing comparison data shown clearly. - Invalid
campaign submission rejected. - Approved campaign becomes visible. -
Rejected/suspended/closed/expired campaign refuses contributions. -
Duplicate contribution request is not processed twice. - Portfolio
separates mutual fund and crowdfunding activity. - AI cites sources or
abstains. - Privileged actions create audit logs. - Unauthorized users
cannot access private documents/records.

### Definition of Done

A feature is complete only when: - \[ \] UI follows shared design
system. - \[ \] UI is connected to backend (not only hardcoded mock
state). - \[ \] Backend validation and authorization exist. - \[ \]
Database changes are migrated and consistent. - \[ \] Loading, empty,
success and error states are handled. - \[ \] Relevant tests pass. - \[
\] API documentation is updated. - \[ \] Code is reviewed and merged. -
\[ \] Sample/simulated data are labelled.

## 19. Demo acceptance criteria

-   [ ] Investor can register/login and access permitted features only.
-   [ ] Admin can manage roles and review campaigns.
-   [ ] Published funds can be searched, filtered and viewed.
-   [ ] At least two funds can be compared using common metrics.
-   [ ] Fund manager/admin can update fund information and attach
    documents.
-   [ ] Organizer can submit campaign; admin can approve/reject.
-   [ ] Investor can simulate contribution to open campaign; progress
    updates.
-   [ ] Investor can submit simulated fund request and track status.
-   [ ] Portfolio presents fund holdings and crowdfunding participation
    separately.
-   [ ] Core actions are validated and privileged changes audited.
-   [ ] Responsive UI and clear status/error/empty states.
-   [ ] Tests demonstrate key business rules.
-   [ ] All sample/simulated data are labelled.

Suggested demo sequence: 1. Admin publishes sample funds. 2. Fund
manager submits NAV update and sample fact sheet. 3. Investor explores
and compares two funds; adds one to watchlist. 4. Investor submits
simulated fund request and tracks status. 5. Organizer submits a
campaign and risk disclosure. 6. Admin reviews and approves campaign. 7.
Investor submits simulated contribution. 8. Campaign progress updates.
9. Investor views separate fund and crowdfunding activity in portfolio.
10. Investor asks AI to explain a fact sheet/proposal and receives a
source-aware response.

## 20. Risk management

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Regulatory complexity               Simulation-only; no real money

  Data availability/licensing         Permitted historical/sample data;
                                      record source/date

  Misleading comparisons              Define metrics/periods and disclose
                                      limitations

  AI hallucination                    Retrieval, citations, abstention
                                      and human review

  Scope expansion                     MVP first; advanced features
                                      optional

  Security weaknesses                 Backend RBAC, validation, audit
                                      logs, testing

  Duplicate/inconsistent transactions MySQL transactions, unique
                                      constraints, idempotency

  External API outage                 Sample/cached data and graceful
                                      fallback

  Team integration conflicts          Shared API contract, ERD, design
                                      system and PR workflow
  -----------------------------------------------------------------------

## 21. Local setup and environment

Prerequisites: agreed Node.js LTS version, npm (or one chosen package
manager), MySQL server, Git and an API testing tool.

Baseline commands (confirm exact scripts in `package.json`):

``` bash
git clone <YOUR_REPOSITORY_URL>
cd fundbridge

# Terminal 1: frontend
cd client
npm install
npm run dev

# Terminal 2: backend
cd server
npm install
```

Example Prisma commands, if Prisma is selected:

``` bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Example `server/.env.example`:

``` env
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
DATABASE_URL="mysql://DB_USER:DB_PASSWORD@localhost:3306/fundbridge"
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
LLM_API_KEY=
LLM_MODEL=
```

Create local `.env` files and never commit them. Use a development
database and never put real credentials in source control.

## 22. Documentation to maintain

  ---------------------------------------------------------------------------
  File                                Responsibility
  ----------------------------------- ---------------------------------------
  `README.md`                         Overview, stack, setup, scripts and
                                      demo instructions

  `docs/PROJECT_GUIDE.md`             Shared scope and approved project
                                      decisions

  `docs/DESIGN_SYSTEM.md`             Palette, typography, spacing,
                                      components and page patterns

  `docs/API_CONTRACT.md`              Endpoints, request/response examples,
                                      permissions and errors

  `docs/DATABASE_SCHEMA.md`           Tables, fields, relationships,
                                      constraints and indexes

  `docs/ERD.png`                      Approved relational database diagram

  `docs/ARCHITECTURE.png`             Frontend/backend/database/integration
                                      diagram

  `docs/TEST_PLAN.md`                 Test scenarios, results and known
                                      issues

  Final report/user guide             Problem, design, implementation, tests,
                                      limitations and demo
  ---------------------------------------------------------------------------

Changes to scope, stack, permissions, schema or API behavior must be
communicated and documented.

## 23. Future enhancements (not MVP commitments)

-   Authorized integrations with fund managers, exchanges or market-data
    providers.
-   Advanced portfolio analytics and benchmark coverage.
-   Additional campaign models subject to legal/regulatory review.
-   Enhanced identity verification/compliance workflows.
-   Mobile app or progressive web app.
-   Multilingual financial-literacy courses.
-   Advanced notifications and scheduled reports.
-   Independent AI evaluation and explainability.
-   Accessibility improvements and user research.
-   Production-grade security review, penetration testing and disaster
    recovery.

## 24. Team agreement

Every member agrees to: 1. Follow this shared scope and approved stack.
2. Use React, Node.js/Express.js and MySQL consistently. 3. Never
independently change shared schema, APIs or design tokens. 4. Use
feature branches and pull requests. 5. Test work before requesting
review. 6. Communicate blockers and breaking changes early. 7. Label
sample and simulated financial data clearly. 8. Never implement
real-money transactions in this prototype. 9. Prioritize an integrated
MVP over disconnected advanced features. 10. Keep documentation updated.

## Appendix A -- Glossary

  -----------------------------------------------------------------------
  Term                                Meaning
  ----------------------------------- -----------------------------------
  AMC                                 Asset Management Company

  AUM                                 Assets Under Management

  AI                                  Artificial Intelligence

  Crowdfunding                        Raising contributions from a group
                                      to support a project or venture

  NAV                                 Net Asset Value, calculated under
                                      the relevant fund methodology

  RBAC                                Role-Based Access Control

  RAG                                 Retrieval-Augmented Generation

  REST API                            Resource-oriented web API using
                                      HTTP methods

  SIP                                 Systematic Investment Plan, where
                                      supported

  Volatility                          Statistical measure of variation in
                                      a value or return
  -----------------------------------------------------------------------

## Appendix B -- Reference sources

Consult current authoritative sources during research. This guide is not
legal advice and does not claim FundBridge is regulator-approved.

-   Bangladesh Securities and Exchange Commission:
    https://www.sec.gov.bd/
-   Dhaka Stock Exchange: https://www.dse.com.bd/
-   Relevant AMC publications: official fact sheets, prospectuses, NAV
    disclosures and annual reports, subject to source/usage checks.
-   React: https://react.dev/
-   Node.js: https://nodejs.org/docs/
-   Express: https://expressjs.com/
-   MySQL: https://dev.mysql.com/doc/
-   Prisma: https://www.prisma.io/docs
-   OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/

------------------------------------------------------------------------

**End of FundBridge Team Development Guide**\
*Connecting People. Empowering Investments.*
