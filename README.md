# Moneybox Product Catalog

A Next.js + TypeScript implementation of the technical task: a single page that shows products grouped by category, with a business-friendly admin editor and API access for other platforms.

## Tech Stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- Vitest + Testing Library
- Playwright (E2E)
- Axios (API client in admin UI)
- Zod (API payload schema validation)

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)
4. Open [http://localhost:3000/admin](http://localhost:3000/admin) to update categories/products without code

## Tests

Run unit/component tests:

```bash
npm test
```

Run E2E tests:

```bash
npx playwright install chromium
npm run test:e2e
```

## Business User Updates (No Developer Input)

A business user can manage content from:

- `/admin`

The admin page supports:

- editing category title/description
- adding categories
- adding products
- editing product name/description/image path
- saving changes to `data/catalog.json`

No component code changes are needed to add a category or product.

## API Access for Other Platforms

Catalog data is available at:

- `GET /api/catalog`
- `PUT /api/catalog` (used by `/admin` to save updates)

This allows mobile apps or other clients to consume the same product/category content as the web page.

Note:
- API route uses Zod schema validation for payload shape.

## Accessibility

- semantic page structure (`main`, `section`, headings)
- color choices with readable contrast
- keyboard-visible focus treatment
- descriptive image alt text

## Project Structure

- `app/page.tsx`: product catalog page
- `app/admin/page.tsx`: business editor page
- `app/api/catalog/route.ts`: read/write API endpoint for catalog data
- `lib/api-client.ts`: shared Axios API client for admin requests
- `data/catalog.json`: source-of-truth content
- `components/admin-catalog-editor.tsx`: admin editor UI
- `components/catalog-explorer.tsx`: wireframe-style explorer UI
- `components/`: reusable UI blocks
- `types/`: typed catalog contracts

## Notes

- Existing task assets are reused from `public/assets`.
- The provided `Wireframe.png` remains in the repository for reference.
- Playwright artifacts are ignored via `test-results/` in `.gitignore`.
