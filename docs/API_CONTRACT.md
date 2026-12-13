# FundBridge API Contract (v1)

Base URL: `/api/v1`
All responses are JSON. Timestamps are ISO 8601 in UTC. Monetary values are BDT unless stated.

## Conventions

**Success**

```json
{ "success": true, "message": "Fund retrieved successfully", "data": { } }
```

**Paginated list** (adds `meta`)

```json
{
  "success": true,
  "message": "Funds retrieved successfully",
  "data": [],
  "meta": { "page": 1, "limit": 12, "total": 6, "totalPages": 1, "hasNext": false, "hasPrev": false }
}
```

**Error**

```json
{ "success": false, "message": "Please correct the highlighted fields.", "errors": [{ "field": "amount", "message": "Contribution amount must be positive" }] }
```

Status codes: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`.

**Authentication:** `Authorization: Bearer <jwt>`. Roles: `INVESTOR`, `ORGANIZER`, `FUND_MANAGER`, `ADMIN`.

**Naming:** camelCase JSON keys. `null` means "data not available"; the API never invents a value.

---

## Health

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Liveness check |

---

## Authentication and profile

| Method | Path | Access | Body / query | Notes |
|---|---|---|---|---|
| POST | `/auth/register` | Public | `name`, `email`, `password`, `role?` (`INVESTOR`\|`ORGANIZER`), `organizationName?`, `phone?` | Rate limited (20/15 min). Creates investor profile, and organizer profile when `role=ORGANIZER`. Returns `{ token, user }`. |
| POST | `/auth/login` | Public | `email`, `password` | Same message for unknown email and wrong password. Suspended accounts get `403`. |
| GET | `/auth/me` | Authenticated | — | Current user with investor/organizer profile. |
| PATCH | `/auth/me` | Authenticated | `name?`, `phone?`, `locale?` (`en`\|`bn`), `investor?`, `organizer?`, `password?` | Password change needs `currentPassword`. |

`user` object: `id, name, email, role, status, phone, locale, createdAt, investorProfile, organizerProfile`. `passwordHash` is never returned.

---

## Mutual funds

| Method | Path | Access | Body / query |
|---|---|---|---|
| GET | `/funds` | Public | `search`, `category`, `fundType` (`OPEN_END`\|`CLOSED_END`), `riskLevel`, `amcId`, `sort` (`name`\|`newest`\|`aum`), `includeInactive`, `page`, `limit` |
| GET | `/funds/meta/filters` | Public | — (returns `categories`, `fundTypes`, `riskLevels`, `amcs`) |
| GET | `/funds/compare` | Public | `ids=1,2` (2 to 4 ids) |
| GET | `/funds/:id` | Public | — |
| GET | `/funds/:id/nav` | Public | `range` = `1M` \| `3M` \| `6M` \| `1Y` (default) \| `ALL` |
| POST | `/funds` | `ADMIN`, `FUND_MANAGER` | Fund fields |
| PATCH | `/funds/:id` | `ADMIN`, `FUND_MANAGER` | Any fund field |
| POST | `/funds/:id/nav` | `ADMIN`, `FUND_MANAGER` | `navDate`, `nav` |
| POST | `/funds/:id/documents` | `ADMIN`, `FUND_MANAGER` | `multipart/form-data`: `file` (required), `title?`, `type?`, `sourceDate?` |
| GET | `/funds/me/watchlist` | Authenticated | — |
| POST | `/funds/me/watchlist` | Authenticated | `fundId` |
| DELETE | `/funds/me/watchlist/:fundId` | Authenticated | — |

Fund manager scope: a `FUND_MANAGER` may only create or edit funds for the AMC on their fund manager profile. Violation returns `403`.

Fund list item adds `latestNav: { nav, navDate } | null`.

`GET /funds/compare` response:

```json
{
  "success": true,
  "message": "Fund comparison retrieved successfully",
  "data": {
    "funds": [
      {
        "id": 1, "name": "Padma Equity Growth Fund", "code": "PAD-EQF",
        "category": "Equity", "fundType": "OPEN_END", "riskLevel": "HIGH", "amc": "Padma Asset Management",
        "latestNav": { "nav": 15.42, "navDate": "2026-12-10T00:00:00.000Z" },
        "minInvestment": 5000, "expenseRatio": 2.1, "aum": 1850000000,
        "returns": { "1M": 1.2, "6M": 4.8, "1Y": null },
        "volatility1Y": 14.3, "maxDrawdown1Y": -8.1, "navPointCount": 120
      }
    ],
    "notes": ["Padma Equity Growth Fund has less than one year of NAV history; the 1Y return is unavailable."],
    "metricsDefinition": { },
    "disclaimer": "Past or simulated performance does not indicate future results..."
  }
}
```

`GET /funds/:id/nav` returns `points: [{ date, nav }]` and `summary: { latest, returnPercent }`.

---

## Crowdfunding campaigns

Public visibility statuses: `APPROVED`, `OPEN`, `FUNDED`, `UNSUCCESSFUL`, `COMPLETED`. Other statuses are visible only to the owning organizer and administrators.

| Method | Path | Access | Body / query |
|---|---|---|---|
| GET | `/campaigns` | Public | `status`, `category`, `search`, `sort` (`newest`\|`endingSoon`), `page`, `limit` |
| GET | `/campaigns/meta/categories` | Public | — |
| GET | `/campaigns/me` | `ORGANIZER`, `ADMIN` | — (own campaigns) |
| GET | `/campaigns/:id` | Public / owner / admin | — |
| POST | `/campaigns` | `ORGANIZER` | `title`, `summary`, `description`, `category`, `targetAmount`, `minContribution`, `maxContribution?`, `deadline`, `useOfFunds`, `milestones?`, `riskDisclosure` |
| PATCH | `/campaigns/:id` | Owner or `ADMIN` | Any campaign field |
| POST | `/campaigns/:id/submit` | Owner or `ADMIN` | — (needs ≥1 document) |
| PATCH | `/campaigns/:id/review` | `ADMIN` | `action`, `note?` |
| POST | `/campaigns/:id/updates` | Owner or `ADMIN` | `title`, `body` |
| POST | `/campaigns/:id/documents` | `ORGANIZER`, `ADMIN` | `multipart/form-data`: `file`, `title?`, `type?`, `sourceDate?` |
| POST | `/campaigns/:id/contributions` | `INVESTOR` | `amount`, `requestKey`, `message?` |

Campaign object adds computed fields: `progressPercent`, `remainingAmount`, `daysLeft`, `isExpired`, `isSimulated`, plus `canContribute`, `isOwner`, `isAdmin` on detail.

`review` actions and allowed transitions:

| Action | From | To | Note required |
|---|---|---|---|
| `START_REVIEW` | `SUBMITTED` | `UNDER_REVIEW` | no |
| `APPROVE` | `UNDER_REVIEW` | `APPROVED` | no |
| `REJECT` | `UNDER_REVIEW` | `REJECTED` | yes |
| `REQUEST_CHANGES` | `UNDER_REVIEW` | `CHANGES_REQUESTED` | yes |
| `OPEN` | `APPROVED` (or `SUSPENDED`) | `OPEN` | no |
| `SUSPEND` | `OPEN` | `SUSPENDED` | yes |
| `MARK_UNSUCCESSFUL` | `OPEN` | `UNSUCCESSFUL` | no |
| `MARK_COMPLETED` | `OPEN`, `FUNDED`, `SUSPENDED` | `COMPLETED` | no |

Any other transition returns `409`.

Contribution rules (server-side): campaign must be `OPEN` and before its deadline, amount positive with at most two decimals, between `minContribution` and `maxContribution`, not above the remaining target, and `requestKey` unique per request. A repeated key returns `200` with `duplicate: true` and the stored contribution. A new contribution returns `201`:

```json
{
  "success": true,
  "message": "Simulated contribution recorded successfully.",
  "data": {
    "contribution": { "id": 4, "amount": 5000, "status": "CONFIRMED", "requestKey": "..." },
    "duplicate": false,
    "campaign": { "id": 1, "status": "OPEN", "raisedAmount": 50000, "targetAmount": 1500000, "progressPercent": 3.3, "deadline": "..." },
    "note": "This is a simulated contribution. No real money moved."
  }
}
```

---

## Investor portfolio (`/me`)

| Method | Path | Access | Body / query |
|---|---|---|---|
| GET | `/me/portfolio` | Authenticated | — |
| GET | `/me/portfolio/report` | Authenticated | — (CSV download) |
| GET | `/me/transactions` | Authenticated | — |
| POST | `/me/investments` | `INVESTOR` | `fundId`, `amount`, `type?` (`LUMP_SUM`\|`SIP`), `requestKey`, `note?` |
| GET | `/me/investments` | Authenticated | — |
| PATCH | `/me/investments/:id/cancel` | Owner, `PENDING` only | — |
| GET | `/me/contributions` | Authenticated | — |
| GET | `/me/campaigns` | `ORGANIZER`, `ADMIN` | — |
| GET | `/me/notifications` | Authenticated | — |
| PATCH | `/me/notifications/read-all` | Authenticated | — |
| PATCH | `/me/notifications/:id/read` | Owner | — |
| POST | `/me/complaints` | Authenticated | `subject`, `message` |
| GET | `/me/complaints` | Authenticated | — |

`GET /me/portfolio` response shape:

```json
{
  "fundHoldings": [
    { "fundId": 1, "fundName": "...", "fundCode": "PAD-EQF", "category": "Equity", "invested": 50000, "units": 3241.5, "requests": 1,
      "latestNav": { "nav": 15.4, "navDate": "..." }, "currentValue": 49919.1, "gain": -80.9, "gainPercent": -0.16, "valuationNote": null }
  ],
  "crowdfunding": { "contributions": [ { "id": 1, "amount": 25000, "campaign": { "id": 1, "title": "...", "status": "OPEN" } } ], "totalContributed": 25000, "count": 1 },
  "totals": { "invested": 80000, "currentValue": 79918.6, "units": 5000.1, "gain": -81.4, "totalContributed": 25000 },
  "charts": { "activity": [ { "month": "2026-07", "invested": 50000, "contributed": 25000 } ], "categoryExposure": [], "allocation": [] },
  "notes": ["All amounts are simulated...", "Crowdfunding participation is shown at contribution amount only..."]
}
```

Investor accounts only. Other roles receive empty structures with an explanatory note.

---

## Administration (`/admin`, all `ADMIN`)

| Method | Path | Body / query |
|---|---|---|
| GET | `/admin/stats` | — |
| GET | `/admin/users` | `search`, `role`, `status` (`ACTIVE`\|`SUSPENDED`\|`ALL`), `page`, `limit` |
| PATCH | `/admin/users/:id/role` | `role` |
| PATCH | `/admin/users/:id/status` | `status` (`ACTIVE`\|`SUSPENDED`) |
| PATCH | `/admin/users/:id/fund-manager` | `amcId`, `designation?` |
| GET | `/admin/organizers` | — |
| PATCH | `/admin/organizers/:id/verify` | `verificationStatus` (`PENDING`\|`VERIFIED`\|`REJECTED`), `note?` |
| GET | `/admin/audit-logs` | `action`, `actorId`, `page`, `limit` |
| GET | `/admin/campaigns` | `status`, `page`, `limit` |
| GET | `/admin/investments` | `status` |
| PATCH | `/admin/investments/:id` | `status` (`APPROVED`\|`REJECTED`), `reviewNote?` |
| GET | `/admin/complaints` | `status` |
| PATCH | `/admin/complaints/:id` | `status` (`IN_REVIEW`\|`RESOLVED`\|`REJECTED`), `resolution?` |

Guards: administrators cannot change their own role or status, and administrator accounts cannot be suspended from the user screen. Approving an investment request fails with `409` when the fund has no NAV data. Every listed mutation writes an audit log.

---

## Documents

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/documents/:id/download` | Public for documents of active funds and public campaigns; otherwise owner or `ADMIN` | Sends the stored file |
| DELETE | `/documents/:id` | Uploader or `ADMIN` | Removes record and file |

---

## AI assistant

| Method | Path | Access | Body / query |
|---|---|---|---|
| POST | `/ai/chat` | Authenticated | `message` (3–2000 chars), `sessionId?`, `fundId?`, `campaignId?`, `language?` (`en`\|`bn`) |
| GET | `/ai/sessions` | Owner | — |
| GET | `/ai/sessions/:id` | Owner | — |

Response:

```json
{
  "sessionId": 1,
  "message": { "id": 2, "role": "ASSISTANT", "content": "...", "sources": [ { "type": "DOCUMENT", "id": 3, "label": "Solar Irrigation Campaign Proposal (CAMPAIGN_PROPOSAL)", "date": "2026-12-13", "hasText": true } ] },
  "sources": [],
  "grounded": true,
  "abstained": false,
  "provider": "local",
  "disclaimer": "FundBridge is an academic prototype..."
}
```

`provider` is `local` (deterministic fallback) or `llm`. When no evidence exists the reply abstains (`abstained: true`). `conversation` history for users other than the owner is `403`.

---

## Rate limits

| Scope | Limit |
|---|---|
| `/auth/register`, `/auth/login` | 20 requests / 15 minutes / IP |
| All `/api/v1` routes | 300 requests / minute / IP |
| `/ai/chat` | 20 requests / minute / IP |
| Upload endpoints | 20 requests / minute / IP |
