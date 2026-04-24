# User Guide (Non-Technical)

This guide is for business users who want to update categories and products without changing code.

## 1) Open the App

1. Product page: `http://localhost:3000`
2. Admin editor: `http://localhost:3000/admin`

Use the admin page to add/edit/delete categories and products.

## 2) Understand the Buttons

- `Save All Changes`: saves every unsaved change across all categories.
- `Add Category`: adds a new blank category at the top.
- `Add Product`: adds a new blank product at the top of the current category.
- `Edit` / `Done`: intentionally enable/finish editing.
- `Delete`: removes a category or product after confirmation.

## 3) Required Fields

Fields marked with `*` are required:

- Category:
  - `Category ID *`
  - `Category Title *`
- Product:
  - `Product ID *`
  - `Product Name *`

Optional:

- Category Description
- Product Description
- Product Image Path or Upload Image

## 4) ID Rules (Important)

1. IDs must be unique.
2. Duplicate check happens when you leave the ID field.
3. If duplicate exists:
   - field turns red,
   - error message appears,
   - cursor is brought back to that ID field.

Tip: Use short, meaningful IDs (for example: `savings`, `simple-saver`).

## 5) Save Behavior

1. You can edit multiple categories before saving.
2. Click `Save All Changes` once to save all updates together.
3. If required fields are missing, save will show what to fix.

## 6) Category Navigation

- Use left/right arrows to move between categories.
- You are editing one category view at a time, but save applies globally.

## 7) Unsaved Changes

- The page shows an unsaved-changes banner and draft summary.
- If you try to navigate away using links, you will get a confirmation dialog.

## 8) Recommended Editing Order

1. Add category/product.
2. Fill required fields first (`ID`, `Title/Name`).
3. Add optional description/image.
4. Click `Save All Changes`.

## 9) Upload Product Image

1. Open product in edit mode.
2. Use `Upload Image` to pick a local image file.
3. You can also paste a `Product Image Path` if you prefer asset paths.
4. Use `Clear Image` if you want to remove current image before saving.

## 10) Quick Troubleshooting

1. Red border on ID:
   - check for duplicate ID in another category/product.
2. Save fails:
   - check required fields with `*`.
3. Image upload fails:
   - check file size and try a smaller image.
4. Old screen behavior after updates:
   - refresh the browser once.

