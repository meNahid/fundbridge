# FundBridge Architecture

Modular monolith: one React client, one Express API, one MySQL database. No microservices, no second ORM.

To export `ARCHITECTURE.png`, open this file in a Mermaid-capable editor and export the diagram.

```mermaid
flowchart TD
    Browser["Browser (React 18 + Vite + Tailwind)"]
    subgraph Client
        Pages["Pages: public, auth, funds, crowdfunding, portfolio, organizer, admin, ai"]
        Shared["Shared components and design tokens"]
        Context["AuthContext + useFetch"]
        Services["Axios service modules /api/v1"]
        Pages --> Shared
        Pages --> Context
        Pages --> Services
        Context --> Services
    end

    Browser --> Client
    Services -->|"HTTPS JSON + Bearer JWT"| API

    subgraph Server["Node.js + Express"]
        API["Router /api/v1"]
        MW["Middleware: Helmet, CORS, rate limit, JWT auth, RBAC, Zod validation, Multer, error handler"]
        Ctrl["Controllers: parse request, format response"]
        Svc["Services: business rules (funds, campaigns, contributions, investments, portfolio, AI, admin)"]
        Data["Prisma data access"]
        Utils["Utils: ApiError, response, finance, latest NAV, audit, pagination"]
        API --> MW --> Ctrl --> Svc --> Data
        Svc --> Utils
    end

    Data -->|"Prisma ORM"| MySQL[("MySQL 8: normalized schema, DECIMAL money, FKs, unique keys, indexes")]
    Svc -->|"Adapters (optional)"| LLM["LLM provider (OpenAI-compatible)\nfallback: deterministic grounded answers"]
    Ctrl -->|"Metadata only"| Files[("Upload directory\nPDF/DOC/DOCX/TXT/CSV")]
    Svc --> Files
```

## Request flow (example: simulated contribution)

1. Client posts `amount` and `requestKey` to `POST /api/v1/campaigns/:id/contributions`.
2. Middleware checks JWT, role `INVESTOR`, rate limit, and validates the body with Zod.
3. Controller calls `contributions.service.createContribution`.
4. Service checks the request key (idempotency), then inside a `SERIALIZABLE` transaction: loads the campaign, validates status/deadline/limits/remaining target, inserts the contribution, updates `raisedAmount`, sets `FUNDED` at target, writes a transaction event and notifies the organizer.
5. Controller returns the saved contribution and server-computed progress in the shared response envelope.
6. An audit record is written for the action.

## Cross-cutting rules

- Backup responsibility: MySQL only. No browser-computed totals are accepted.
- Business rules live in services, never in routes or controllers.
- External services sit behind adapters (`ai/llm.adapter.js`); failure falls back instead of breaking core features.
- Every module uses the same envelope, error shape, auth middleware and design tokens.
- Database schema changes go through versioned migrations and are shared by all modules.
