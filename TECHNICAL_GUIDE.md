# Technical Guide (Actual Implementation)

This document captures what was requested, what was delivered, and how the current system works in code.

## 1) Requirement vs Delivery

### Requested in original task/readme

1. Product catalog page grouped by categories.
2. Admin page (`/admin`) so business users can update categories/products without code changes.
3. Shared API endpoints (`GET /api/catalog`, `PUT /api/catalog`) for other clients/platforms.
4. Persist content in `data/catalog.json`.
5. Accessibility and test coverage.

### Delivered

1. Catalog explorer implemented with category navigation and expandable products.
2. Admin editor implemented with create/edit/delete for category/product.
3. API read/write implemented and connected to admin save flow.
4. Validation centralized in `lib/catalog-validation.ts` and used by API + UI.
5. Tests added for validation and key UI parts.

### Extras added beyond base requirement

1. Reusable carousel controls (`components/carousel-controls.tsx`) used in explorer and admin.
2. Reusable confirmation dialog (`components/confirm-dialog.tsx`) for destructive actions and unsaved navigation.
3. Global save UX: `Save All Changes`, unsaved-change banner, and draft summary.
4. Blank top-insert behavior:
   - New category added blank at top.
   - New product added blank at top of product list.
5. Field-level UX hardening:
   - Duplicate category/product ID checks on blur (defocus).
   - Inline red border + error text + focus return to invalid ID field.
   - Required fields shown with inline `*`.
6. Validation timing split:
   - Duplicate ID checks at defocus for ID fields.
   - Remaining validation enforced on save.
7. Form UX improvements:
   - Required/optional helper hints near inputs.
   - Better inline guidance for ID naming and product naming.
8. Product image upload in admin:
   - Upload image file from local machine (stored as data URL).
   - Keep manual image path option for existing assets.
   - Inline preview + clear image action.
9. API contract validation upgraded with Zod schema in `app/api/catalog/route.ts`.
10. E2E test coverage added with Playwright.
11. CI pipeline added for lint, unit tests, build, and E2E tests.
12. Admin API call migrated from `fetch` to shared Axios client (`lib/api-client.ts`).
13. Vitest configured to exclude Playwright E2E specs from unit test runs.
14. `next.config.ts` includes `allowedDevOrigins: [\"localhost\"]` to avoid dev-origin warnings.

## 2) Architecture Diagram

[![Architecture Diagram](docs/diagrams/architecture.svg)](docs/diagrams/architecture.svg)

## 3) Workflow Diagram (Admin)

[![Workflow Diagram](docs/diagrams/workflow-admin.svg)](docs/diagrams/workflow-admin.svg)

## 4) Engineering Diagram (State + Validation Responsibilities)

[![Engineering Diagram](docs/diagrams/engineering.svg)](docs/diagrams/engineering.svg)

## 5) Component Chart

[![Component Chart](docs/diagrams/component-chart.svg)](docs/diagrams/component-chart.svg)

## 6) Data Rules (Current)

### Required

- Category:
  - `id`
  - `title`
- Product:
  - `id`
  - `name`

### Optional

- Category:
  - `description`
- Product:
  - `description` (if provided, max length rule applies)
  - `image`

### ID behavior

- Normalized to lowercase kebab-case style.
- Duplicate IDs are blocked during blur (not only at save).

## 7) Key Files

- `app/page.tsx`
- `app/admin/page.tsx`
- `app/api/catalog/route.ts`
- `components/catalog-explorer.tsx`
- `components/admin-catalog-editor.tsx`
- `components/carousel-controls.tsx`
- `components/confirm-dialog.tsx`
- `components/truncated-preview.tsx`
- `lib/catalog.ts`
- `lib/api-client.ts`
- `lib/catalog-validation.ts`
- `types/catalog.ts`
- `playwright.config.ts`
- `tests/e2e/catalog-admin.spec.ts`
- `.github/workflows/ci.yml`

## 8) Developer Notes

1. Keep duplicate ID checks in field blur handlers for ID inputs.
2. Keep global validation in save path.
3. Keep `Save All Changes` semantics global to full catalog.
4. Keep API payload shape validation in Zod schema and business validation in `validateCatalog`.
5. Keep image input flexible: upload (data URL) and path entry should both work.
6. Keep CI green for merge readiness: lint + unit + build + e2e.
7. Keep API client calls centralized through `lib/api-client.ts` for consistent timeout and error handling.
8. Ensure Playwright tests run only via `npm run test:e2e` and not via `npm test`.
9. If adding fields:
   - update `types/catalog.ts`
   - update `lib/catalog-validation.ts`
   - update Zod schema in `app/api/catalog/route.ts`
   - update admin UI
   - update unit/e2e tests.
