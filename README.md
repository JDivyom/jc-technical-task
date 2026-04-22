# Moneybox Product Catalog

A Next.js + TypeScript implementation of the technical task: a single page that groups Moneybox products by category, with content managed from a single data source and exposed via API for reuse by other platforms.

## Tech Stack

- Next.js (App Router)
- React + TypeScript
- CSS (custom responsive styling)
- Vitest + Testing Library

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

## Tests

Run unit/component tests:

```bash
npm test
```

## Content Management (Business User Updates)

All catalog content is managed in one file:

- `data/catalog.json`

A business user can update:

- categories
- products inside each category
- product names/descriptions
- product image paths

No React component changes are required when adding a new category or product.

## API Access for Other Platforms

Catalog data is available at:

- `GET /api/catalog`

This allows mobile apps or other clients to consume the same product/category content as the web page.

## Accessibility

- semantic page structure (`main`, `section`, headings)
- color choices with readable contrast
- keyboard-visible focus treatment
- descriptive image alt text

## Project Structure

- `app/page.tsx`: product catalog page
- `app/api/catalog/route.ts`: API endpoint for catalog data
- `data/catalog.json`: source-of-truth content
- `components/`: reusable UI blocks
- `types/`: typed catalog contracts

## Notes

- Existing task assets are reused from `public/assets`.
- The provided `Wireframe.png` remains in the repository for reference.