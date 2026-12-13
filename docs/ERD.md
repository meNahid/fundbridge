# FundBridge ERD

Mermaid entity relationship diagram of the implemented schema (`server/prisma/schema.prisma`).

To export `ERD.png`, open this file in a Mermaid-capable editor (VS Code Markdown preview, mermaid.live) and export the diagram as PNG.

```mermaid
erDiagram
    USER ||--o| INVESTOR_PROFILE : has
    USER ||--o| ORGANIZER_PROFILE : has
    USER ||--o| FUND_MANAGER_PROFILE : has
    USER ||--o{ CONTRIBUTION : makes
    USER ||--o{ INVESTMENT_REQUEST : submits
    USER ||--o{ FUND_WATCHLIST : follows
    USER ||--o{ TRANSACTION_EVENT : owns
    USER ||--o{ COMPLAINT : raises
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ CHAT_SESSION : opens
    USER ||--o{ DOCUMENT : uploads
    USER ||--o{ AUDIT_LOG : acts_in

    ASSET_MANAGEMENT_COMPANY ||--o{ FUND : manages
    ASSET_MANAGEMENT_COMPANY ||--o{ FUND_MANAGER_PROFILE : employs
    FUND_MANAGER_PROFILE ||--o{ FUND : manages

    FUND ||--o{ FUND_NAV_HISTORY : has
    FUND ||--o{ FUND_WATCHLIST : listed_in
    FUND ||--o{ INVESTMENT_REQUEST : requested_in
    FUND ||--o{ DOCUMENT : owns
    FUND ||--o{ CHAT_SESSION : context_of

    ORGANIZER_PROFILE ||--o{ CAMPAIGN : creates
    CAMPAIGN ||--o{ CAMPAIGN_UPDATE : posts
    CAMPAIGN ||--o{ CONTRIBUTION : receives
    CAMPAIGN ||--o{ DOCUMENT : owns
    CAMPAIGN ||--o{ CHAT_SESSION : context_of

    CHAT_SESSION ||--o{ CHAT_MESSAGE : contains

    USER {
        int id PK
        string email UK
        string passwordHash
        enum role
        enum status
        string locale
    }
    INVESTOR_PROFILE {
        int id PK
        int userId UK FK
        string riskLevel
        date dateOfBirth
    }
    ORGANIZER_PROFILE {
        int id PK
        int userId UK FK
        string organizationName
        enum verificationStatus
    }
    FUND_MANAGER_PROFILE {
        int id PK
        int userId UK FK
        int amcId FK
        string designation
    }
    ASSET_MANAGEMENT_COMPANY {
        int id PK
        string name UK
    }
    FUND {
        int id PK
        string code UK
        string name
        int amcId FK
        int managerId FK
        string category
        string riskLevel
        decimal minInvestment
        decimal expenseRatio
        decimal aum
        enum status
    }
    FUND_NAV_HISTORY {
        int id PK
        int fundId FK
        date navDate
        decimal nav
    }
    FUND_WATCHLIST {
        int id PK
        int userId FK
        int fundId FK
    }
    DOCUMENT {
        int id PK
        int uploadedById FK
        int fundId FK
        int campaignId FK
        string storedName UK
        enum type
        text extractedText
    }
    CAMPAIGN {
        int id PK
        int organizerId FK
        int reviewedById FK
        string title
        string category
        decimal targetAmount
        decimal raisedAmount
        decimal minContribution
        datetime deadline
        enum status
        text reviewNote
    }
    CAMPAIGN_UPDATE {
        int id PK
        int campaignId FK
        int authorId FK
        string title
        text body
    }
    CONTRIBUTION {
        int id PK
        int campaignId FK
        int investorId FK
        decimal amount
        enum status
        string requestKey UK
    }
    INVESTMENT_REQUEST {
        int id PK
        int userId FK
        int fundId FK
        int reviewedById FK
        decimal amount
        decimal units
        decimal navAtRequest
        enum status
        string requestKey UK
    }
    TRANSACTION_EVENT {
        int id PK
        int userId FK
        string referenceType
        int referenceId
        decimal amount
        enum type
    }
    NOTIFICATION {
        int id PK
        int userId FK
        string title
        bool isRead
    }
    COMPLAINT {
        int id PK
        int userId FK
        string subject
        enum status
        text resolution
    }
    AUDIT_LOG {
        int id PK
        int actorId FK
        string action
        string targetType
        string targetId
        json metadata
    }
    CHAT_SESSION {
        int id PK
        int userId FK
        int fundId FK
        int campaignId
        string title
    }
    CHAT_MESSAGE {
        int id PK
        int sessionId FK
        enum role
        text content
        json sources
    }
```

Unique constraints of note: `User.email`, `Fund.code`, `(FundNavHistory.fundId, navDate)`, `(FundWatchlist.userId, fundId)`, `Document.storedName`, `Contribution.requestKey`, `InvestmentRequest.requestKey`.
