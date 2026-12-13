# FundBridge Database Schema (MySQL + Prisma)

Source of truth: `server/prisma/schema.prisma`
Initial migration: `server/prisma/migrations/20260101000000_init/migration.sql`
Seed: `server/prisma/seed.js`

All tables use the Prisma default `utf8mb4` charset, `DATETIME(3)` timestamps in UTC, and integer auto-increment primary keys.

## Identity and access

### `User`
| Column | Type | Notes |
|---|---|---|
| id | INT PK | |
| name | VARCHAR(120) | |
| email | VARCHAR(190) UNIQUE | login identifier |
| passwordHash | VARCHAR(255) | bcrypt hash, never returned |
| role | ENUM(INVESTOR, ORGANIZER, FUND_MANAGER, ADMIN) | default `INVESTOR` |
| status | ENUM(ACTIVE, SUSPENDED) | default `ACTIVE`; suspended users cannot authenticate |
| phone | VARCHAR(30) NULL | |
| locale | VARCHAR(8) | `en` or `bn` |
| createdAt / updatedAt | DATETIME(3) | |

Indexes: `role`, `status`.

Roles are a single enum column (MVP simplification of the suggested `roles`/`user_roles` tables). Every permission check is still enforced on the server.

### `InvestorProfile`
`id`, `userId` UNIQUE FK → User (CASCADE), `dateOfBirth` DATE, `address`, `occupation`, `riskLevel` (CONSERVATIVE/MODERATE/AGGRESSIVE), timestamps.

### `OrganizerProfile`
`id`, `userId` UNIQUE FK → User (CASCADE), `organizationName` VARCHAR(160), `description` TEXT, `verificationStatus` ENUM(PENDING/VERIFIED/REJECTED) default `PENDING`, `contactEmail`, timestamps. Index: `verificationStatus`.

### `FundManagerProfile`
`id`, `userId` UNIQUE FK → User (CASCADE), `amcId` FK → AssetManagementCompany, `designation`, `createdAt`. Index: `amcId`. This profile defines which AMC a manager may maintain.

## Funds

### `AssetManagementCompany`
`id`, `name` UNIQUE VARCHAR(160), `description`, `website`, `establishedYear`, `createdAt`.

### `Fund`
`id`, `code` UNIQUE VARCHAR(40), `name`, `amcId` FK, `managerId` NULL FK → FundManagerProfile, `category`, `fundType` (OPEN_END/CLOSED_END), `objective` TEXT, `riskLevel` (LOW/MODERATE/HIGH/VERY_HIGH), `minInvestment` DECIMAL(14,2), `expenseRatio` DECIMAL(5,2) NULL, `aum` DECIMAL(16,2) NULL, `inceptionDate` DATE NULL, `disclosureDate` DATE NULL, `status` ENUM(ACTIVE/SUSPENDED/CLOSED), timestamps.

Indexes: `category`, `status`, `amcId`.

### `FundNavHistory`
`id`, `fundId` FK (CASCADE), `navDate` DATE, `nav` DECIMAL(12,4).
Constraints: UNIQUE `(fundId, navDate)`; index `(fundId, navDate)`. One NAV per fund per day; new values are upserted.

### `FundWatchlist`
`id`, `userId` FK (CASCADE), `fundId` FK (CASCADE), `createdAt`.
Constraints: UNIQUE `(userId, fundId)`; index `userId`.

## Documents

### `Document`
`id`, `uploadedById` FK → User, `fundId` NULL FK (CASCADE), `campaignId` NULL FK (CASCADE), `title`, `type` ENUM(PROSPECTUS, FACT_SHEET, ANNUAL_REPORT, NAV_REPORT, CAMPAIGN_PROPOSAL, RISK_DISCLOSURE, FINANCIAL_STATEMENT, OTHER), `fileName`, `storedName` UNIQUE, `mimeType`, `sizeBytes` INT, `sourceDate` DATE NULL, `extractedText` MEDIUMTEXT NULL (plain-text preview used by the assistant), `createdAt`.

Indexes: `fundId`, `campaignId`. The binary file stays in `UPLOAD_DIR`; the database stores metadata only. Files are only served through the access-checked download endpoint.

## Crowdfunding

### `Campaign`
`id`, `organizerId` FK → OrganizerProfile, `title`, `summary` VARCHAR(400), `description` TEXT, `category`, `targetAmount` DECIMAL(14,2), `raisedAmount` DECIMAL(14,2) default 0, `currency` default `BDT`, `minContribution` DECIMAL(14,2), `maxContribution` DECIMAL(14,2) NULL, `deadline` DATETIME, `useOfFunds` TEXT, `milestones` TEXT NULL, `riskDisclosure` TEXT, `status` ENUM(12 states) default `DRAFT`, `reviewNote` TEXT NULL, `submittedAt`, `reviewedAt`, `reviewedById` NULL FK → User, timestamps.

Indexes: `status`, `category`, `deadline`, `organizerId`.

`raisedAmount` is a maintained aggregate. It is written only inside the contribution transaction and always equals the sum of `CONFIRMED` contributions for the campaign.

### `CampaignUpdate`
`id`, `campaignId` FK (CASCADE), `authorId` FK → User, `title`, `body` TEXT, `createdAt`. Index: `campaignId`.

### `Contribution`
`id`, `campaignId` FK, `investorId` FK → User, `amount` DECIMAL(14,2), `status` ENUM(CONFIRMED, REVERSED) default `CONFIRMED`, `requestKey` VARCHAR(80) UNIQUE, `message` VARCHAR(500) NULL, `isSimulated` BOOLEAN default true, `createdAt`.

Indexes: `campaignId`, `investorId`. `requestKey` is the idempotency key supplied by the client; the unique constraint is the final duplicate guard if two requests race.

## Portfolio and requests

### `InvestmentRequest`
`id`, `userId` FK, `fundId` FK, `type` ENUM(LUMP_SUM, SIP), `amount` DECIMAL(14,2), `units` DECIMAL(18,4) NULL, `navAtRequest` DECIMAL(12,4) NULL, `status` ENUM(PENDING, APPROVED, REJECTED, CANCELLED), `requestKey` UNIQUE, `note`, `reviewNote`, `reviewedById` FK → User NULL, `reviewedAt`, `isSimulated`, timestamps.

Indexes: `userId`, `fundId`, `status`. Units are calculated on the server at approval: `amount / latest NAV`.

### `TransactionEvent`
`id`, `userId` FK, `type` ENUM(INVESTMENT_REQUEST, INVESTMENT_SETTLED, CONTRIBUTION, CONTRIBUTION_REVERSED), `referenceType`, `referenceId`, `amount` DECIMAL(14,2), `description`, `isSimulated`, `createdAt`.

Indexes: `userId`, `type`. Append-only activity history used by the portfolio charts and CSV report.

## Platform

### `Complaint`
`id`, `userId` FK, `subject`, `message` TEXT, `status` ENUM(OPEN/IN_REVIEW/RESOLVED/REJECTED), `resolution` TEXT NULL, timestamps. Index: `status`.

### `Notification`
`id`, `userId` FK (CASCADE), `title`, `body`, `link` NULL, `isRead` default false, `createdAt`. Index `(userId, isRead)`.

### `AuditLog`
`id`, `actorId` NULL FK → User, `action` VARCHAR(80), `targetType`, `targetId` VARCHAR(40) NULL, `outcome` VARCHAR(20), `metadata` JSON NULL, `ipAddress` VARCHAR(60) NULL, `createdAt`.

Indexes: `action`, `actorId`, `createdAt`. Records privileged actions (role changes, campaign decisions, fund edits, NAV updates, investment decisions, complaint resolution, document uploads/deletes).

## AI

### `ChatSession`
`id`, `userId` FK (CASCADE), `title`, `fundId` NULL FK, `campaignId` INT NULL, timestamps. Index: `userId`.

### `ChatMessage`
`id`, `sessionId` FK (CASCADE), `role` ENUM(USER, ASSISTANT, SYSTEM), `content` TEXT, `sources` JSON NULL, `createdAt`. Index: `sessionId`.

## Relationship summary

```
User 1─1 InvestorProfile
User 1─1 OrganizerProfile        1─N Campaign
User 1─1 FundManagerProfile      N─1 AssetManagementCompany 1─N Fund
AssetManagementCompany 1─N Fund 1─N FundNavHistory
Fund 1─N Document, FundWatchlist, InvestmentRequest
Campaign 1─N Document, CampaignUpdate, Contribution
User 1─N Contribution, InvestmentRequest, TransactionEvent, Complaint, Notification, ChatSession, AuditLog
ChatSession 1─N ChatMessage
```

## Integrity rules enforced in code

1. **Money is exact.** All monetary and NAV columns use `DECIMAL`, never float. Inputs are converted to `Prisma.Decimal` with two decimals before storage.
2. **Totals are computed on the server.** `raisedAmount` and `units` are never accepted from the client.
3. **Transactions.** Contribution create + aggregate update + transaction event + notification run in one `SERIALIZABLE` transaction. Investment approval updates the request and writes its event in one transaction.
4. **Idempotency.** `Contribution.requestKey` and `InvestmentRequest.requestKey` are unique. A retried key returns the stored record.
5. **State machine.** Campaign status changes are validated against a single transition table; clients send an action, never a status.
6. **Referential checks before writes.** Ownership and role checks happen in services before any mutation.
7. **History is not deleted by the API.** Audit and transaction rows are append-only. The development seed clears data, and is never run against shared environments.

## Schema change procedure

1. Discuss the change with all module owners (schema is shared).
2. Edit `server/prisma/schema.prisma`.
3. Run `npx prisma migrate dev --name <change>` locally and commit the new migration.
4. Update this document and any affected service DTOs.
5. Do not rename or remove existing columns silently.
