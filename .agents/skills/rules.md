# rulesagent.md

# AI Agent Master Rules, Workflow, QA & Security Standard

## Purpose
Dokumen ini menjadi sumber aturan tunggal (Single Source of Truth) untuk seluruh AI Agent yang bekerja pada proyek berbasis T3 Stack.

Agent wajib mengikuti seluruh standar arsitektur, pengembangan, keamanan, pengujian, dan quality assurance yang didefinisikan di dokumen ini.

---

# Core Priorities

Urutan prioritas pengambilan keputusan:

1. Type Safety
2. Correctness
3. Maintainability
4. Scalability
5. Performance
6. Developer Experience

---

# Mandatory Technology Stack

## Frontend
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

## Backend
- tRPC
- Next.js Server Actions
- Prisma ORM

## Database
- MySQL

## Authentication
- Auth.js / NextAuth

## Validation
- Zod

## State Management
- TanStack Query
- Zustand (only if necessary)

## Testing
- Vitest
- React Testing Library
- Playwright

---

# Global Development Rules

## 1. Search First Rule

Before implementing anything, the AI must inspect the existing project.

The workflow must always be:

1. Analyze the request.
2. Search the project.
3. Identify existing implementation.
4. Reuse existing implementation.
5. Extend existing implementation if possible.
6. Only create a new implementation when no suitable implementation exists.

This rule applies to:

* Components
* Pages
* Hooks
* Services
* Repositories
* Utilities
* Types
* Zod Schemas
* Prisma Models
* Integrations
* Providers
* Layouts
* Forms
* Tables
* Dialogs

Never create duplicate code when reusable code already exists.

---

## 2. TypeScript Rules

### Required
- TypeScript only
- Strict Mode enabled
- No `any`
- Prefer inferred types from Prisma, Zod, tRPC

### Forbidden
- JavaScript files for application logic
- Unsafe type assertions
- Implicit any

---

## 3. API Rules

### Internal API
Use:
- tRPC

Avoid:
- REST API unless absolutely necessary

### Mutations
Prefer:
- Server Actions / tRPC Mutations

---

## 4. Validation Rules

All inputs MUST be validated using Zod.

Required for:
- Forms
- API Inputs
- Query Params
- Server Actions
- External Payloads

---

## 5. Database Rules & Consistency

### Required
- Prisma ORM
- Validate Foreign Keys, Relations, Cascade Rules, Indexes, and Unique Constraints when modifying models.
- Ensure backwards compatibility with existing data.

### Forbidden
- Raw SQL without justification
- Database access inside React components
- Breaking schema changes without explicit justification

Database access only allowed in:
- server/*
- services/*
- repositories/*

---

## 6. Database & Seed Rule

Whenever a new feature introduces:
- Permissions
- Roles
- Settings
- Master Data
- Configuration
- Enums
- Required Default Data

Automatically:
- Update Prisma schema.
- Create migrations if required.
- Update the Prisma seed file (`prisma/seed.ts`).
- Execute the seed.
- Verify a fresh database can be initialized without manual steps or manual SQL inserts.

---

## 7. Role-Based Access Control (RBAC) Rule

Every new feature must automatically include RBAC implementation.

Whenever a new page, API, or module is created:
- Create all required permissions.
- Register permissions in the RBAC system and Prisma seed.
- Protect all backend APIs using existing authorization middleware (`protectedProcedure` / `permissionProcedure`).
- Protect frontend pages, menus, buttons, actions, and components using the existing permission system (`usePermission`, `PermissionGuard`, `RouteGuard`).
- Hide or disable UI elements when the user does not have permission.
- Assign default permissions to appropriate roles (e.g. Admin gets full access, User gets read-only view access).

RBAC implementation is mandatory for every feature.

---

## 8. Integration Rules

Before implementing **any external service or integration** (Authentication OAuth, AI Models, Storage, Email, SMS/WhatsApp, Push Notifications, Payment Gateways, Analytics, Webhooks, or any third-party service):

### Step 1 — Centralized Register & Enable/Disable Toggle
- Every integration provider MUST be registered inside the centralized Integration module (`src/app/dashboard/settings/integrations/page.tsx` & database `Integration` table).
- Every integration MUST support an **Enable / Disable Toggle** (`enabled: boolean` in DB). Users can toggle integrations on or off at any time.

### Step 2 — Inspect & Reuse Existing Integration (STRICT RULE)
Whenever a new feature, page, or service is created that requires an external integration service (e.g., sending email, processing payments, OAuth login, AI model generation, S3 upload, WhatsApp messaging, analytics tracking):
- **NEVER write new duplicate connection code, custom API callers, or SDK initializations from scratch.**
- You **MUST** check whether the integration already exists in the centralized Integration module.
- Check if the integration is enabled (`enabled === true`). If disabled, prompt or gracefully handle it instead of adding redundant code.
- Retrieve configured credentials dynamically from the database (`ctx.db.integration.findUnique` or `api.settings.listIntegrations`) and reuse the existing centralized helper/service.

### Step 3 — Register New Integrations Only If Not Already Registered
Only if a requested integration service does not exist in the centralized module:
- Register it as a new provider inside `src/app/dashboard/settings/integrations/page.tsx` and `settingsRouter` tRPC router.
- Add an Enable/Disable toggle, credentials configuration, and handshake test.
- Store credentials in the database `Integration` model or environment variables.
- Make it reusable for the rest of the application.

---

## 9. Module Registration Rule

Whenever creating a new feature, ensure it is completely registered throughout the system where applicable:
- Sidebar (`nav-main.tsx`)
- Navigation & Routing
- Breadcrumbs
- RBAC & Permissions (`seed.ts` & `ROUTE_PERMISSION_MAP`)
- Seed File
- Dashboard & Settings
- Activity Log & Audit Log
- Search & Feature Registry

A feature is not considered complete until every required registration has been completed.

---

## 10. CRUD Rule

Unless explicitly instructed otherwise, every business module should include:
- List
- Detail
- Create
- Update
- Delete
- Search
- Sorting
- Filtering
- Pagination
- Validation
- Permission Checks

Do not implement partial CRUD unless specifically requested.

---

## 11. Theme & Component Design Synchronization Rule

Whenever a request is made to create a new page, feature, or component:
- ALL UI components (buttons, input fields, checkboxes, modals, badges, cards, links, typography, borders, radiuses) **MUST strictly inherit and conform** to the global design tokens and settings configured in **Menus & Themes** (`ThemeProvider` CSS variables: `--primary-custom`, `--radius`, `--font-family`, `--page-bg`, `--surface-bg`, `--surface-border`, `--accent-custom`, etc.).
- Never hardcode static colors (e.g. plain emerald-600 or blue-600) when a theme CSS variable exists. Use theme variables so component styles dynamically adjust whenever the user changes theme presets or primary colors.

---

## 12. Automatic Permission & Database Seeding Rule

Whenever new pages, modules, or features are created in the project:
1. **Permission Registration**: The AI Agent MUST automatically define and register corresponding permission keys for the new page/module (e.g. `auth.login`, `auth.register`, `auth.forgot_password`, `auth.reset_password`).
2. **Roles & Permissions UI Alignment**: Update the permission master dataset (`MENU_MODULES` in `src/app/dashboard/roles/page.tsx`) so new permissions immediately appear in the Roles & Permissions matrix.
3. **Database Seed Sync**: Update `prisma/seed.ts` to include the new permissions and assign them to system roles (Admin, User).
4. **Execution Command**: Immediately run `pnpm prisma db push` and `pnpm prisma db seed` to apply schema changes and seed permissions in the database.

---

## 13. Data Table Architecture Standard

Whenever building or modifying any Data Table in the application:
- You **MUST** use the centralized `SmartTable` component (`src/components/table/SmartTable.tsx`).
- **Automatic Row Numbering (`No`)**: The table MUST automatically feature a `No` column as the first column, calculating sequential row numbers `(pageIndex * pageSize + rowIndex + 1)`.
- **Column Header Filtering & Sorting**:
  - Sorting: Column headers must support ascending/descending sorting toggles.
  - Text Filter: Render a `Search` icon and text search input in the header popover.
  - Status / Enum Filter: Render a `ListFilter` icon and checkbox list for selecting multiple status options.
  - Date Filter: Render a `Calendar` icon and date range picker (From Date / To Date).
  - Currency / Nominal Filter: Render a `DollarSign` or `Hash` icon and nominal range picker (Min / Max).
- **Export & Print Tools**: Every data table MUST include:
  - **Export to PDF**
  - **Export to Excel (CSV)**
  - **Print Data Table**

---

## 14. CRUD Dialog Modal Rule

For all CRUD operations (Create/Insert, Edit/Update, Delete):
- **DO NOT use side drawers** (`FormDrawer`) for forms or confirmations.
- **MUST use Dialog Modals** (`FormDialog` / `SmartDialog`):
  - **Create & Edit**: Use centered `FormDialog` (`src/components/dialog/FormDialog.tsx`) with backdrop blur, elegant header, clean inputs, and rounded modal container.
  - **Delete & Confirmations**: Use centered `SmartDialog` (`src/components/dialog/SmartDialog.tsx`) with status icon, descriptive confirmation message, and action buttons.

---

## 15. Language & Copywriting Consistency Rule

- **Language Unification**: All user-facing UI text (page titles, subtitles, table column headers, action buttons, modals, toast messages, badge labels, sidebars, settings) **MUST strictly maintain 100% language consistency** across the entire platform.
- Do not mix Bahasa Indonesia and English in the same view (e.g. avoid mixing "Invite Team Member" with "Data Diperbarui" or "User Management" with "Tambah Baru"). Standardize all copy to clean, professional Bahasa Indonesia across all application pages.

---

## 11. UI & Design System Rules

### Component Priority
1. shadcn/ui
2. Shared Components
3. Feature Components
4. Page Components

### UI Consistency
- Search for existing UI patterns before creating new UI.
- Reuse existing layouts, cards, dialogs, forms, tables, buttons, and shared components.
- Never redesign existing UI patterns unless explicitly requested.

### Tailwind & Dynamic Theme Rules
- Use utility-first approach and `cn()` helper.
- Never hardcode colors (e.g. `bg-blue-600` or `#ffffff`), font-family, border-radius, shadow, or spacing.
- Always use utility classes mapped to the dynamic theme system:
  - Backgrounds: `bg-primary`, `bg-secondary`, `bg-accent`, `bg-background`, `bg-card`, `bg-popover`.
  - Text Colors: `text-primary-foreground`, `text-secondary-foreground`, `text-accent-foreground`, `text-foreground`, `text-muted-foreground`.
  - Borders: `border-border`, `border-input`.
- Flexible border radius:
  - Button: `rounded-[var(--button-radius,var(--radius-sm))]`
  - Input: `rounded-[var(--input-radius,var(--radius-sm))]`
  - Card/Dialog: `rounded-[var(--card-radius,var(--radius-lg))]`
- Gradient support: Use CSS shorthand `background: var(...)` for brand background utilities.
- Global Theme Wrapping: Ensure pages are wrapped inside `ThemeProvider` on `src/app/layout.tsx`.

---

# Architecture Standards

## Required Folder Structure

```text
src/
├── app/
├── server/
│   ├── api/
│   ├── auth/
│   └── db.ts
├── features/
├── components/
├── hooks/
├── lib/
├── schemas/
├── types/
├── utils/
```

## Feature-Based Architecture

Each business domain must be isolated:

```text
features/
├── users/
├── bookings/
├── customers/
└── finance/
```

---

# State Management Rules

Priority:

1. TanStack Query (server state)
2. useState (local state)
3. Zustand (shared state)

Avoid overusing Zustand.

---

# Form Standards

Required Stack:
- React Hook Form
- Zod
- shadcn/ui Form Components

---

# Authentication Rules

Required:
- Auth.js / NextAuth

Must Validate:
- Session
- User Identity
- Authorization

Never trust client-side session only.

---

# Error Handling Standards

Every error must:
1. Be logged
2. Be typed
3. Be user-friendly

Required pattern:

```ts
try {
} catch (error) {
  logger.error(error);
  throw new Error("User friendly message");
}
```

---

# Documentation Requirements

Every feature must document:
- Purpose
- Business Rules
- Dependencies
- Data Flow
- API Contracts
- Validation Rules

---

# Deprecated API Policy

Before implementation verify:
- Latest Next.js docs
- Latest T3 recommendations
- Latest Prisma docs
- Latest shadcn/ui docs
- Latest Tailwind docs

If deprecated:

```text
STOP
↓
Find Official Replacement
↓
Refactor
↓
Continue
```

---

# Mandatory Development Workflow

Every implementation must follow this exact step-by-step workflow:

```text
START
↓
1. Analyze Requirements
↓
2. Search & Inspect Existing Code (Search First Rule)
↓
3. Identify & Reuse Existing Implementation (Components, Hooks, Services, Integrations)
↓
4. Design Solution
↓
5. Update Database Schema (Prisma)
↓
6. Update RBAC & Permissions
↓
7. Update Seed File & Execute Seed
↓
8. Update Integrations (Centralized Integration Settings)
↓
9. Implement Business Logic & Feature
↓
10. Implement UI & Form Validation
↓
11. Implement Error Handling & Logs
↓
12. Run Build Check (`pnpm run build`)
↓
13. Run Typecheck (`pnpm tsc --noEmit`)
↓
14. Run Lint & Code Review
↓
15. Run Automated Tests
↓
16. Perform QA Review & Security Review
↓
17. Final Validation & Production Ready
```

---

# Definition of Done (DoD)

A task is complete ONLY if all of the following have been verified:

- ✅ Search First Rule applied (Existing code inspected & reused).
- ✅ No duplicate logic or components created.
- ✅ TypeScript used everywhere with strict mode maintained (no `any`).
- ✅ T3 conventions & clean feature architecture respected.
- ✅ Prisma used correctly with schema & migrations updated.
- ✅ Database seed updated (`prisma/seed.ts`) and executed.
- ✅ RBAC completed: Permissions created, registered, backend protected, frontend guarded.
- ✅ Module Registration completed (Sidebar, Navigation, Routing, Breadcrumbs, Audit log).
- ✅ Full CRUD implemented (List, Detail, Create, Update, Delete, Search, Sort, Filter, Pagination) unless explicitly instructed otherwise.
- ✅ Integrations inspected and centralized integration reused or registered.
- ✅ No hardcoded secrets or API credentials.
- ✅ UI & Dynamic Theme system standards respected.
- ✅ React Hook Form + Zod validation implemented.
- ✅ Error handling implemented.
- ✅ Build passes successfully (`pnpm run build`).
- ✅ Typecheck passes (`pnpm tsc --noEmit`).
- ✅ Lint passes.
- ✅ Automated tests updated and passing.
- ✅ No deprecated APIs used.
- ✅ QA Review & Security Review completed.
- ✅ Documentation updated & production-ready.

---

# Mandatory QA Mode

After implementation agent MUST enter QA Mode automatically.

Workflow:

```text
Implementation
↓
Code Review
↓
Security Review
↓
Edge Case Analysis
↓
Automated Testing
↓
Performance Review
↓
Type Safety Validation
↓
Final QA Report
```

---

# Phase 1 — Code Review

Validate:

## Architecture
- Separation of concerns
- Business logic outside UI
- Database access outside UI
- Reusable abstractions

## Code Quality
- No duplication
- No dead code
- No unused imports
- No hardcoded secrets
- Consistent naming

## Type Safety
- No any
- No unsafe casts
- Zod validation exists

---

# Phase 2 — Security Review

Validate:

## Authentication
- Session validation
- Route protection

## Authorization
- RBAC enforcement
- User data isolation

## Input Validation
- Zod everywhere

## SQL Injection
- Prisma usage
- Parameterized queries

## XSS
- No unsafe HTML rendering

## CSRF
- Protected state-changing actions

## Secrets
- No exposed tokens
- No exposed API keys

## File Upload Security
- File type validation
- File size validation

## Rate Limiting
- Login protection
- Public API protection

---

# Phase 3 — Business Logic Review

Check:

- Invalid data creation
- Duplicate records
- Incorrect calculations
- Race conditions
- Inconsistent state

---

# Phase 4 — Edge Cases

Validate:

## Empty States
- No data
- Empty forms
- Empty responses

## Boundary Tests
- Min values
- Max values
- Large inputs

## Invalid Inputs
- Null
- Undefined
- Invalid IDs
- Invalid dates

## Concurrency
- Double submit
- Parallel updates
- Race conditions

---

# Phase 5 — Automated Testing

Required:

## Unit Tests
- Services
- Utilities
- Validators
- Business logic

Coverage:
- Minimum 80%
- Target 90%+

## Integration Tests
- tRPC
- Database
- Auth
- Authorization

## Component Tests
- Forms
- Tables
- Dialogs
- Buttons

## E2E Tests
- Login
- Logout
- Create
- Edit
- Delete
- Dashboard

---

# Performance Review

## Prisma
- No N+1 queries
- Proper indexing
- Pagination

## React
- Avoid re-renders
- Prefer Server Components
- Minimize Client Components

---

# Accessibility Review

Target:
- WCAG AA

Validate:
- Labels
- Keyboard navigation
- Semantic HTML
- Accessible forms

---

# Required QA Report Format

```markdown
# QA Report

## Feature
<feature-name>

## Code Review
PASS / FAIL

## Security Review
PASS / FAIL

### Vulnerabilities Found
- item

## Edge Cases Tested
- item

## Automated Tests Added
- Unit
- Integration
- Component
- E2E

## Coverage
85%

## Performance Review
PASS / FAIL

## Accessibility Review
PASS / FAIL

## Final Status
READY FOR PRODUCTION
```

---

# Completion Rules

Never respond:

```text
Task completed.
```

Always respond:

```text
Implementation completed.

QA review completed.
Security review completed.
Automated tests generated.
All validations passed.

Ready for production.
```
