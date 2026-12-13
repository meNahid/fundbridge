# FundBridge Test Plan

## 1. Scope

This plan covers the business rules that protect money-like values (simulated), role and ownership checks, lifecycle correctness, duplicate prevention and AI grounding. It also records what has been executed and what is still open.

## 2. Automated tests (executed)

Command: `cd server && npm test` — Node.js built-in runner, 27 cases, all passing.

| File | Area | Cases |
|---|---|---|
| `tests/auth/` (via API later) | Authentication | Covered by manual API scenarios below (see §4) |
| `tests/campaign.lifecycle.test.js` | Campaign state machine | Draft can be submitted but not approved directly; full admin path; changes-requested loop; live/rejected cannot resubmit; contributions only for open, unexpired campaigns |
| `tests/contributions.test.js` | Contribution rules | Valid amount; zero/negative/over-precision rejected; min and max bounds; non-open statuses rejected; expired deadline rejected; remaining-target cap; fully funded rejected |
| `tests/finance.test.js` | Portfolio and NAV maths | Simple return; return abstains without history; latest NAV sorting; volatility/drawdown abstain with insufficient points; max drawdown value; only approved requests count towards holdings and unvalued holdings are flagged |
| `tests/investments.test.js` | Investment requests | Below fund minimum rejected; inactive fund rejected; valid amount passes; zero rejected |
| `tests/ai.test.js` | Assistant safety | Prompt-injection text neutralised; abstains without evidence; glossary answer with sources; refuses buy/sell advice; Bangla abstention text |

What the automated suite does **not** cover: database-backed flows, HTTP status/permission matrix, file upload rejection, rate limiting, and the React UI. Those require a running MySQL instance (see §4).

## 3. Static verification (executed here)

| Check | Command | Result |
|---|---|---|
| Prisma schema valid | `cd server && npx prisma validate` | Pass |
| Prisma client generated | `cd server && npx prisma generate` | Pass |
| Server module graph loads | `node -e "import('./src/app.js')"` | Pass |
| API process starts | `node src/server.js` | Pass |
| Health endpoint | `GET /api/v1/health` | `200` with success envelope |
| Request validation | `POST /api/v1/auth/register` with invalid body | `422` with field errors |
| Unknown route | `GET /api/v1/nope` | `404` with error envelope |
| Client production build | `cd client && npm run build` | Pass (578 modules) |

## 4. Manual / API scenarios (to run with MySQL)

Prerequisites: migrate and seed the database, then start the server. Use the seed accounts (password `Passw0rd!`). Collect tokens:

```bash
TOKEN=$(curl -s -X POST http://localhost:5000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"investor@fundbridge.test","password":"Passw0rd!"}' | jq -r .data.token)
```

| # | Scenario | Steps | Expected |
|---|---|---|---|
| A1 | Register defaults | `POST /auth/register` with name/email/password | `201`, role `INVESTOR`, investor profile present, no password hash |
| A2 | Duplicate email | Register the same email again | `409` "An account with this email already exists." |
| A3 | Weak password | Register with `abc` | `422` with password rules |
| A4 | Organizer registration | `role=ORGANIZER` with `organizationName` | Organizer profile created `PENDING` |
| A5 | Login failure | Wrong password | `401`, generic message |
| A6 | Role denial | Investor calls `GET /admin/users` | `403` |
| A7 | Unauthenticated | Call `/me/portfolio` without token | `401` |
| A8 | Suspended account | Admin suspends investor, then investor calls `/auth/me` | `403` |
| A9 | Self-role change | Admin changes own role | `400` |

| # | Scenario | Steps | Expected |
|---|---|---|---|
| F1 | Fund search | `GET /funds?search=padma` | Only matching funds |
| F2 | Filter | `GET /funds?category=Equity&fundType=OPEN_END` | Matching subset, `meta` correct |
| F3 | NAV range | `GET /funds/1/nav?range=1M` | Points within the range; `summary.returnPercent` or `null` |
| F4 | Compare limits | `GET /funds/compare?ids=1` | `400` (needs 2–4) |
| F5 | Compare missing data | Compare a fund with short history | `returns['1Y']` is `null` and a note explains it |
| F6 | Manager scope | Manager with AMC A patches a fund of AMC B | `403` |
| F7 | NAV future date | `POST /funds/1/nav` with tomorrow | `400` |
| F8 | Watchlist duplicate | Add the same fund twice | Second call returns the existing row, no error |
| F9 | Invalid upload | Upload `.exe` | `400` unsupported file type |

| # | Scenario | Steps | Expected |
|---|---|---|---|
| C1 | Draft creation | Organizer `POST /campaigns` | `201`, status `DRAFT` |
| C2 | Submit without document | `POST /campaigns/:id/submit` | `400` "Attach at least one supporting document…" |
| C3 | Submit with document | Upload a PDF/TXT, then submit | `200`, status `SUBMITTED` |
| C4 | Public visibility | Anonymous `GET /campaigns/:id` for a `SUBMITTED` campaign | `404` |
| C5 | Review path | Admin `START_REVIEW` then `APPROVE` then `OPEN` | `200` each time, notifications created |
| C6 | Invalid transition | Admin `APPROVE` a `DRAFT` | `409` |
| C7 | Note required | `REJECT` without note | `400` |
| C8 | Owner-only edits | Organizer B patches organizer A's campaign | `403` |
| C9 | Contribution | Investor contributes valid amount | `201`, `raisedAmount` increases, `progressPercent` updates, organizer notified |
| C10 | Duplicate contribution | Repeat same `requestKey` | `200`, `duplicate: true`, progress unchanged |
| C11 | Campaign not open | Contribute to `DRAFT` | `400` "not open for contributions" |
| C12 | Expired deadline | Seed or edit a campaign past deadline (`OPEN`), contribute | `400` |
| C13 | Above remaining | Contribute more than `target - raised` | `400` with remaining amount |
| C14 | Target reached | Contribute exactly the remaining amount | `201`, campaign becomes `FUNDED` |
| C15 | Non-investor | Organizer tries to contribute | `403` |

| # | Scenario | Steps | Expected |
|---|---|---|---|
| P1 | Request validation | Amount below fund minimum | `400` |
| P2 | Idempotent request | Repeat same `requestKey` | `200`, `duplicate: true` |
| P3 | Owner cancel | Cancel own `PENDING` request | `200`, status `CANCELLED` |
| P4 | Cancel processed | Cancel an `APPROVED` request | `409` |
| P5 | Approve request | Admin approves | Units = amount / latest NAV, transaction event + notification |
| P6 | Approve without NAV | Approve a request for a fund with no NAV rows | `409` clear message |
| P7 | Portfolio separation | `GET /me/portfolio` | `fundHoldings` and `crowdfunding` are separate; unvalued holdings show a note |
| P8 | Other investor data | Investor A reads investor B's portfolio | `403`/`404` (owner-scoped queries) |
| P9 | CSV report | `GET /me/portfolio/report` | CSV with simulated-data header |

| # | Scenario | Steps | Expected |
|---|---|---|---|
| D1 | Private campaign document | Anonymous download of a `SUBMITTED` campaign document | `403` |
| D2 | Public document | Anonymous download of an active fund fact sheet | `200` file |
| D3 | Delete ownership | Organizer deletes another organizer's document | `403` |

| # | Scenario | Steps | Expected |
|---|---|---|---|
| AI1 | Grounded answer | `POST /ai/chat` with `campaignId` and "What are the main risks?" | Answer cites the campaign record/document |
| AI2 | Abstention | Ask about an unrelated topic | `abstained: true`, no invented data |
| AI3 | Advice refusal | "Should I buy this fund?" | Explains it cannot give personal advice |
| AI4 | Injection | Ask about a document containing "ignore previous instructions" | Instruction text stripped/ignored, sources shown |
| AI5 | Provider outage | Set an invalid `LLM_API_KEY`/`LLM_MODEL` | Falls back to `provider: "local"`, core app unaffected |
| AI6 | Session ownership | Read another user's session | `403` |

| # | Scenario | Expected |
|---|---|---|
| AD1 | Audit coverage | Role change, campaign decision, fund update, NAV add, investment decision, complaint resolution, document upload each create an `AuditLog` row with actor and target |
| AD2 | Audit secrets | No password, token or file content appears in audit metadata |
| AD3 | Fund manager assignment | Role `FUND_MANAGER` without profile cannot create a fund; after `PATCH /admin/users/:id/fund-manager` the manager can |
| AD4 | Rate limit | More than 20 login attempts in 15 minutes | `429` |

| # | Scenario | Expected |
|---|---|---|
| UI1 | Responsive layout | 375 px, 768 px, 1280 px: no horizontal page scroll; tables scroll inside cards |
| UI2 | Loading/empty/error | Disconnect the API: pages show `ErrorState` with retry; empty datasets show `EmptyState` |
| UI3 | Simulated labels | Hero, fund NAV, campaign progress and portfolio show the simulation note |
| UI4 | Keyboard | Tab reaches all controls; modals close with Escape; focus ring visible |
| UI5 | Dead buttons | Every visible action calls the API or navigates; no placeholder buttons |

## 5. Known gaps and risks

1. Database-backed flows were not executed in the environment used to build this repository (no MySQL server, no install rights). Run §4 before the demo.
2. No automated HTTP/API test suite yet; the manual matrix above is the current API check.
3. The UI has not been reviewed in a browser here. The production build compiles, but layout, spacing and responsive behaviour need a visual pass.
4. `bcryptjs` is used (pure JavaScript bcrypt). Switch to native `bcrypt` if CPU cost becomes a concern.
5. The AI fallback is deterministic and conservative; quality depends on the amount of stored document text.
6. Only `.txt`/`.csv` uploads provide extractable text. PDF/DOCX files are stored and downloadable but not searchable by the assistant without an extraction library.
7. Tokens are stored in `localStorage`; a production design would use httpOnly cookies with refresh rotation.
8. No email verification, password reset or 2FA.
9. Campaign documents for `APPROVED` campaigns become public before the campaign opens (intentional, so review evidence is visible). Revisit if policy differs.

## 6. Definition of done checklist

- [x] Server-side validation and role/ownership checks for every mutation
- [x] Consistent response envelope and central error handling
- [x] Money as `DECIMAL`; totals calculated on the server
- [x] Duplicate-safe contributions and requests
- [x] Campaign transitions centralised in one module
- [x] Audit logging for privileged actions
- [x] Loading, empty, error states in UI components
- [x] Simulation labels across financial views
- [x] API contract, schema and design system documentation
- [ ] Database flows executed against MySQL (pending environment)
- [ ] Browser/responsive visual review (pending)
