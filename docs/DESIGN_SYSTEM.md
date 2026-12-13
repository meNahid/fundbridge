# FundBridge Design System

One product, one visual language. All modules use these tokens and the shared components in `client/src/components`.

## 1. Colour tokens

| Token | Value | Use |
|---|---|---|
| Navy | `#10243A` | Headings, navigation, dark surfaces |
| Brand blue | `#1F5A85` | Primary actions, links, active states |
| Brand dark | `#173F5E` | Button hover |
| Brand light | `#E8F0F6` | Selected navigation, soft highlights |
| Teal | `#168C88` | Accent, positive values, secondary emphasis |
| Teal dark | `#0F6B68` | Teal text on light surfaces |
| Teal light | `#E4F3F2` | Accent backgrounds |
| Background | `#F4F7FA` | Page background (`bg-canvas`) |
| Surface | `#FFFFFF` | Cards and panels |
| Text primary | `#1D2935` | Body text (`text-ink`) |
| Text secondary | `#5B6B78` | Supporting text (`text-muted`) |
| Border | `#E3EAF0` | Dividers, inputs, outlines (`border-line`) |
| Danger | `#B42318` | Errors, destructive actions |
| Warning | `#B54708` | Caution notes, pending states |
| Success | `#067647` | Positive states |

Tailwind names: `navy`, `brand`, `teal`, `canvas`, `surface`, `ink`, `muted`, `line`, `danger`, `warn`, `ok`.

**Brand gradient** (`bg-brandgradient`): `linear-gradient(110deg, #10243A 0%, #1F5A85 55%, #168C88 100%)`.
Use it only for the home hero, login side panel and small logo mark. Never on every card.

## 2. Typography

- Family: `Inter`, `Segoe UI`, system fallback.
- Page title: `text-2xl sm:text-3xl font-semibold text-navy`.
- Section title: `text-base/lg font-semibold text-navy`.
- Body: `text-sm text-ink`; supporting text `text-sm text-muted`.
- Micro labels: `text-xs uppercase tracking-wide text-muted`.
- Numeric data: tabular alignment in tables; always show the unit (BDT, %, or "as of" date).

## 3. Spacing, radius, shadow

- Page container: `.fb-container` (max width 1280 px, responsive padding).
- Vertical rhythm: page header `mb-6`, card grid gaps `gap-4` (dense) and `gap-6` (sections).
- Card padding: `p-5`. Table cells: `px-4 py-3`.
- Radius: inputs/buttons `rounded-xl`, cards `rounded-2xl`, chips `rounded-full`.
- Shadow: `.fb-card` (`shadow-card`) only; no stacked shadows.
- Transitions: colour and opacity only, 150 ms.

## 4. Components (client/src/components)

| Component | File | Notes |
|---|---|---|
| `Button`, `ButtonLink` | `common/Button.jsx` | Variants `primary`, `secondary`, `ghost`, `danger`, `teal`; sizes `sm`, `md`, `lg`; `loading` spins and disables |
| `Input`, `Select`, `Textarea` | `common/Input.jsx` | Label, hint, error, `aria-invalid`; supports refs |
| `Card`, `CardHeader` | `common/Card.jsx` | Surface + border + shadow |
| `Badge`, `StatusBadge` | `common/Badge.jsx` | `STATUS_TONES` maps every domain status to a tone |
| `Modal`, `ConfirmDialog` | `common/Modal.jsx` | Escape to close, scroll lock, focusable close button |
| `PageHeader`, `Breadcrumb` | `PageHeader.jsx`, `Misc.jsx` | Eyebrow, title, description, actions |
| `Loader`, `Skeleton`, `EmptyState`, `ErrorState`, `Alert`, `SimulatedNote` | `common/Feedback.jsx` | Every data screen renders these states |
| `StatCard`, `ProgressBar`, `Pagination`, `InfoRow`, `Glossary` | `common/Misc.jsx` | Tooltip glossary for financial terms |
| `Navbar`, `Sidebar`, `Footer` | `components/layout` | Role-aware navigation |
| Charts | `components/charts/ChartCard.jsx` | `NavLineChart`, `ActivityBarChart`, `AllocationPieChart` with empty states |
| `FundCard`, `CampaignCard` | `components/funds`, `components/campaigns` | Shared preview cards |

Never create a second version of an existing component. Extend the shared one with a prop.

## 5. Page patterns

**Data page**: `PageHeader` → filter card → `Loader` / `ErrorState` → content (`empty`, list or table) → `Pagination`.

**Detail page**: `Breadcrumb` → `PageHeader` with actions → `SimulatedNote` → summary stat cards → two-column body (main content + sidebar facts) → documents → notes and limitations.

**Form page**: `PageHeader` → error `Alert` → `Card` with labelled fields → primary + secondary actions. Validation errors appear under each field; API errors appear at the top of the form.

**Admin review**: queue table → modal with full record, documents, risk disclosure, reviewer note → decision buttons that mirror the server's allowed transitions.

## 6. Content rules

- Every simulated figure carries the `SIMULATED` label or a nearby note.
- Dates appear with financial metrics; percentages include a sign where relevant.
- Missing data is displayed as "Not available"/"Not valued" with a short reason, never as `0`.
- Microcopy is short and active. State what the user can do next.
- No promises of returns. No personal buy/sell advice. No regulator claims.
- Unlock financial terms with the `Glossary` tooltip or the Learn page.

## 7. Accessibility and responsive behaviour

- All interactive elements are keyboard reachable; visible focus ring via `:focus-visible`.
- Colour contrast uses navy/ink on surface and white on brand/teal.
- Tables scroll horizontally inside a card on small screens; the dashboard sidebar collapses behind a "Show dashboard menu" toggle.
- Progress bars expose `role="progressbar"` with current value.
- Modals close with Escape and a labelled close button.
- Chart text summaries sit under the chart where a metric could be misread.

## 8. Breakpoints

| Breakpoint | Layout |
|---|---|
| `< 640px` | Single column, stacked filters, card lists, full-width modals |
| `640–1023px` | Two-column grids, collapsible dashboard menu |
| `≥ 1024px` | Sidebar + content, three-column card grids, side-by-side detail columns |
