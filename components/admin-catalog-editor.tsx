"use client";

import { useMemo, useState } from "react";
import { TruncatedPreview } from "@/components/truncated-preview";
import { PRODUCT_DESCRIPTION_MAX_LENGTH, validateCatalog } from "@/lib/catalog-validation";
import type { Catalog } from "@/types/catalog";

interface AdminCatalogEditorProps {
  initialCatalog: Catalog;
}

interface CategoryTheme {
  bg: string;
  border: string;
  chip: string;
}

const categoryThemes: CategoryTheme[] = [
  { border: "border-[#2f5f8f]", bg: "bg-[#f1f6fb]", chip: "bg-[#2f5f8f]" },
  { border: "border-[#2d6f64]", bg: "bg-[#eef8f6]", chip: "bg-[#2d6f64]" },
  { border: "border-[#6d5a2e]", bg: "bg-[#faf6ec]", chip: "bg-[#6d5a2e]" },
  { border: "border-[#6b3d79]", bg: "bg-[#f7eefb]", chip: "bg-[#6b3d79]" }
];

const categoryNameSuggestions = ["Savings", "Investments", "Retirement", "Cash", "ISA"];

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function nextUniqueId(base: string, usedIds: Set<string>): string {
  const normalizedBase = base || "item";
  if (!usedIds.has(normalizedBase)) {
    return normalizedBase;
  }

  let index = 2;
  let candidate = `${normalizedBase}-${index}`;
  while (usedIds.has(candidate)) {
    index += 1;
    candidate = `${normalizedBase}-${index}`;
  }
  return candidate;
}

function nextUniqueLabel(base: string, usedValuesLower: Set<string>): string {
  const normalizedBase = base.trim() || "New Item";
  if (!usedValuesLower.has(normalizedBase.toLowerCase())) {
    return normalizedBase;
  }

  let index = 2;
  let candidate = `${normalizedBase} ${index}`;
  while (usedValuesLower.has(candidate.toLowerCase())) {
    index += 1;
    candidate = `${normalizedBase} ${index}`;
  }
  return candidate;
}

function productEditKey(categoryIndex: number, productIndex: number): string {
  return `${categoryIndex}:${productIndex}`;
}

function normalizeProductId(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/--+/g, "-");
}

function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

function IconPlus() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconPencil() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path
        d="M4 13.5V16h2.5L15 7.5 12.5 5 4 13.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M11.8 5.7 14.3 8.2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path
        d="M4.5 10.5 8.2 14l7.3-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path
        d="M5.5 6.5h9l-.7 9.2a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5.5 6.5Zm2-2h5l.5 1.2h2V7H5V5.7h2l.5-1.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function AdminCatalogEditor({ initialCatalog }: AdminCatalogEditorProps) {
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [editingCategoryIndexes, setEditingCategoryIndexes] = useState<Set<number>>(new Set());
  const [editingProductKeys, setEditingProductKeys] = useState<Set<string>>(new Set());

  const validation = useMemo(() => validateCatalog(catalog), [catalog]);

  const categoryIdCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const category of catalog.categories) {
      const key = category.id.trim();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [catalog]);

  const productIdCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const category of catalog.categories) {
      for (const product of category.products) {
        const key = product.id.trim();
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return counts;
  }, [catalog]);

  function toggleCategoryEdit(categoryIndex: number) {
    setEditingCategoryIndexes((current) => {
      const next = new Set(current);
      if (next.has(categoryIndex)) {
        next.delete(categoryIndex);
      } else {
        next.add(categoryIndex);
      }
      return next;
    });
  }

  function toggleProductEdit(categoryIndex: number, productIndex: number) {
    const key = productEditKey(categoryIndex, productIndex);
    setEditingProductKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  function updateCategory(
    categoryIndex: number,
    field: "id" | "title" | "description",
    value: string
  ) {
    setCatalog((current) => {
      const categories = [...current.categories];
      categories[categoryIndex] = {
        ...categories[categoryIndex],
        [field]: value
      };
      return { ...current, categories };
    });
  }

  function updateProduct(
    categoryIndex: number,
    productIndex: number,
    field: "id" | "name" | "description" | "image",
    value: string
  ) {
    setCatalog((current) => {
      const categories = [...current.categories];
      const products = [...categories[categoryIndex].products];
      products[productIndex] = {
        ...products[productIndex],
        [field]: value
      };
      categories[categoryIndex] = { ...categories[categoryIndex], products };
      return { ...current, categories };
    });
  }

  function addCategory() {
    const newCategoryIndex = catalog.categories.length;

    setCatalog((current) => {
      const usedCategoryIds = new Set(current.categories.map((category) => category.id));
      const usedCategoryTitles = new Set(
        current.categories.map((category) => category.title.toLowerCase())
      );

      const suggestedBase =
        categoryNameSuggestions.find((name) => !usedCategoryTitles.has(name.toLowerCase())) ??
        "Custom Category";

      const newTitle = nextUniqueLabel(suggestedBase, usedCategoryTitles);
      const newCategoryId = nextUniqueId(toSlug(newTitle), usedCategoryIds);

      return {
        ...current,
        categories: [
          ...current.categories,
          {
            id: newCategoryId,
            title: newTitle,
            description: `Products for ${newTitle.toLowerCase()}.`,
            products: []
          }
        ]
      };
    });

    setEditingCategoryIndexes((current) => {
      const next = new Set(current);
      next.add(newCategoryIndex);
      return next;
    });

    setStatusMessage("New category added. Click Edit to customize details.");
  }

  function addProduct(categoryIndex: number) {
    const newProductIndex = catalog.categories[categoryIndex].products.length;

    setCatalog((current) => {
      const usedProductIds = new Set(
        current.categories.flatMap((category) => category.products.map((product) => product.id))
      );

      const category = current.categories[categoryIndex];
      const usedProductNames = new Set(category.products.map((product) => product.name.toLowerCase()));

      const baseName = `${category.title || "Catalog"} Product`;
      const newName = nextUniqueLabel(baseName, usedProductNames);
      const newProductId = nextUniqueId(toSlug(newName), usedProductIds);

      const categories = [...current.categories];
      categories[categoryIndex] = {
        ...category,
        products: [
          ...category.products,
          {
            id: newProductId,
            name: newName,
            description: `Describe ${newName}.`,
            image: "/assets/simple_saver.svg"
          }
        ]
      };
      return { ...current, categories };
    });

    setEditingProductKeys((current) => {
      const next = new Set(current);
      next.add(productEditKey(categoryIndex, newProductIndex));
      return next;
    });

    setStatusMessage("New product added. Click Edit to customize details.");
  }

  function deleteCategory(categoryIndex: number) {
    const category = catalog.categories[categoryIndex];
    const confirmed = window.confirm(
      `Delete category "${category.title}" and all its products?`
    );

    if (!confirmed) {
      return;
    }

    setCatalog((current) => ({
      ...current,
      categories: current.categories.filter((_, index) => index !== categoryIndex)
    }));

    setEditingCategoryIndexes(new Set());
    setEditingProductKeys(new Set());
  }

  function deleteProduct(categoryIndex: number, productIndex: number) {
    const product = catalog.categories[categoryIndex].products[productIndex];
    const confirmed = window.confirm(`Delete product "${product.name}"?`);

    if (!confirmed) {
      return;
    }

    setCatalog((current) => {
      const categories = [...current.categories];
      const products = categories[categoryIndex].products.filter(
        (_, index) => index !== productIndex
      );
      categories[categoryIndex] = { ...categories[categoryIndex], products };
      return { ...current, categories };
    });

    setEditingProductKeys(new Set());
  }

  async function saveChanges() {
    setIsSaving(true);
    setStatusMessage("");
    try {
      const response = await fetch("/api/catalog", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(catalog)
      });

      if (!response.ok) {
        const payload = (await response.json()) as { errors?: string[]; message?: string };
        const apiError = payload.errors?.[0] ?? payload.message ?? "Save request failed";
        throw new Error(apiError);
      }

      setStatusMessage("Catalog saved successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save changes.";
      setStatusMessage(message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="w-full rounded-xl border border-slate-300 bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-2xl font-bold text-slate-800">Admin Catalog Editor</h2>
        <button
          type="button"
          onClick={addCategory}
          aria-label="Add Category"
          title="Add Category"
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
        >
          <IconPlus />
          <span className="hidden sm:inline">Add Category</span>
        </button>
      </div>

      {!validation.isValid && (
        <div className="mb-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          <p className="m-0 font-semibold">Please resolve validation issues before saving:</p>
          <ul className="mb-0 mt-1 list-disc pl-5">
            {validation.errors.slice(0, 6).map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4">
        {catalog.categories.map((category, categoryIndex) => {
          const theme = categoryThemes[categoryIndex % categoryThemes.length];
          const categoryIdDuplicate =
            category.id.trim().length > 0 && (categoryIdCounts.get(category.id.trim()) ?? 0) > 1;
          const categoryName = category.title.trim() || category.id.trim() || "Untitled category";
          const isCategoryEditing = editingCategoryIndexes.has(categoryIndex);

          return (
            <article
              key={`${category.id}-${categoryIndex}`}
              className={`rounded-lg border-2 p-4 ${theme.border} ${theme.bg}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p
                  className={`m-0 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide text-white ${theme.chip}`}
                >
                  Category: {categoryName}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCategoryEdit(categoryIndex)}
                    aria-label={isCategoryEditing ? "Done Editing Category" : "Edit Category"}
                    title={isCategoryEditing ? "Done Editing Category" : "Edit Category"}
                    className="inline-flex items-center gap-1 rounded-md border border-blue-300 bg-white px-2 py-1 text-xs font-semibold text-blue-700"
                  >
                    {isCategoryEditing ? <IconCheck /> : <IconPencil />}
                    <span className="hidden sm:inline">{isCategoryEditing ? "Done" : "Edit"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(categoryIndex)}
                    aria-label="Delete Category"
                    title="Delete Category"
                    className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-2 py-1 text-xs font-semibold text-red-700"
                  >
                    <IconTrash />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <label className="grid gap-1 text-sm font-semibold text-slate-700">
                  Category ID
                  <input
                    value={category.id}
                    disabled={!isCategoryEditing}
                    aria-label={`Category ID for ${categoryName}`}
                    onChange={(event) => updateCategory(categoryIndex, "id", event.target.value)}
                    className={`rounded-md border px-3 py-2 ${
                      categoryIdDuplicate ? "border-red-500" : "border-slate-300"
                    } ${!isCategoryEditing ? "bg-slate-100 text-slate-600" : "bg-white"}`}
                  />
                  {categoryIdDuplicate && (
                    <span className="text-xs text-red-600">Duplicate category id.</span>
                  )}
                </label>

                <label className="grid gap-1 text-sm font-semibold text-slate-700 md:col-span-2">
                  Category Title
                  <input
                    value={category.title}
                    disabled={!isCategoryEditing}
                    aria-label={`Category Title for ${categoryName}`}
                    onChange={(event) =>
                      updateCategory(categoryIndex, "title", event.target.value)
                    }
                    className={`rounded-md border border-slate-300 px-3 py-2 ${
                      !isCategoryEditing ? "bg-slate-100 text-slate-600" : "bg-white"
                    }`}
                  />
                </label>
              </div>

              <label className="mt-3 grid gap-1 text-sm font-semibold text-slate-700">
                Category Description
                <input
                  value={category.description}
                  disabled={!isCategoryEditing}
                  aria-label={`Category Description for ${categoryName}`}
                  onChange={(event) =>
                    updateCategory(categoryIndex, "description", event.target.value)
                  }
                  className={`rounded-md border border-slate-300 px-3 py-2 ${
                    !isCategoryEditing ? "bg-slate-100 text-slate-600" : "bg-white"
                  }`}
                />
              </label>

              <div className="mt-3 grid gap-3">
                {category.products.map((product, productIndex) => {
                  const productIdDuplicate =
                    product.id.trim().length > 0 && (productIdCounts.get(product.id.trim()) ?? 0) > 1;
                  const key = productEditKey(categoryIndex, productIndex);
                  const isProductEditing = editingProductKeys.has(key);
                  const productName = product.name.trim() || product.id.trim() || "Untitled product";

                  return (
                    <div
                      key={`${product.id}-${productIndex}`}
                      className="rounded-md border border-slate-300 bg-white p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="m-0 text-sm font-bold text-slate-700">Product: {productName}</p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleProductEdit(categoryIndex, productIndex)}
                            aria-label={isProductEditing ? "Done Editing Product" : "Edit Product"}
                            title={isProductEditing ? "Done Editing Product" : "Edit Product"}
                            className="inline-flex items-center gap-1 rounded-md border border-blue-300 bg-white px-2 py-1 text-xs font-semibold text-blue-700"
                          >
                            {isProductEditing ? <IconCheck /> : <IconPencil />}
                            <span className="hidden sm:inline">{isProductEditing ? "Done" : "Edit"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(categoryIndex, productIndex)}
                            aria-label="Delete Product"
                            title="Delete Product"
                            className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-2 py-1 text-xs font-semibold text-red-700"
                          >
                            <IconTrash />
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                        <label className="grid min-w-0 gap-1 text-sm font-semibold text-slate-700">
                          Product ID
                          <input
                            value={product.id}
                            disabled={!isProductEditing}
                            aria-label={`Product ID for ${productName}`}
                            onChange={(event) =>
                              updateProduct(
                                categoryIndex,
                                productIndex,
                                "id",
                                normalizeProductId(event.target.value)
                              )
                            }
                            className={`w-full min-w-0 rounded-md border px-3 py-2 ${
                              productIdDuplicate ? "border-red-500" : "border-slate-300"
                            } ${!isProductEditing ? "bg-slate-100 text-slate-600" : "bg-white"}`}
                          />
                          {productIdDuplicate && (
                            <span className="text-xs text-red-600">Duplicate product id.</span>
                          )}
                        </label>

                        <label className="grid min-w-0 gap-1 text-sm font-semibold text-slate-700">
                          Product Name
                          <input
                            value={product.name}
                            disabled={!isProductEditing}
                            aria-label={`Product Name for ${productName}`}
                            onChange={(event) =>
                              updateProduct(
                                categoryIndex,
                                productIndex,
                                "name",
                                toTitleCase(event.target.value)
                              )
                            }
                            className={`w-full min-w-0 rounded-md border border-slate-300 px-3 py-2 ${
                              !isProductEditing ? "bg-slate-100 text-slate-600" : "bg-white"
                            }`}
                          />
                        </label>

                        <label className="grid min-w-0 gap-1 text-sm font-semibold text-slate-700 md:col-span-2 xl:col-span-1">
                          Product Image Path
                          <input
                            value={product.image}
                            disabled={!isProductEditing}
                            aria-label={`Product Image Path for ${productName}`}
                            onChange={(event) =>
                              updateProduct(categoryIndex, productIndex, "image", event.target.value)
                            }
                            className={`w-full min-w-0 rounded-md border border-slate-300 px-3 py-2 ${
                              !isProductEditing ? "bg-slate-100 text-slate-600" : "bg-white"
                            }`}
                          />
                        </label>

                        <label className="grid min-w-0 gap-1 text-sm font-semibold text-slate-700 md:col-span-2 xl:col-span-3">
                          <span className="flex items-center justify-between">
                            <span>Product Description</span>
                            <span className="text-xs font-normal text-slate-500">
                              {product.description.length}/{PRODUCT_DESCRIPTION_MAX_LENGTH}
                            </span>
                          </span>
                          {isProductEditing ? (
                            <input
                              value={product.description}
                              maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH}
                              disabled={!isProductEditing}
                              aria-label={`Product Description for ${productName}`}
                              onChange={(event) =>
                                updateProduct(
                                  categoryIndex,
                                  productIndex,
                                  "description",
                                  event.target.value
                                )
                              }
                              className="h-12 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2"
                            />
                          ) : (
                            <TruncatedPreview
                              text={product.description}
                              ariaLabel={`Product Description for ${productName}.`}
                            />
                          )}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => addProduct(categoryIndex)}
                aria-label="Add Product"
                title="Add Product"
                className="mt-3 inline-flex items-center gap-2 rounded-md border border-slate-700 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
              >
                <IconPlus />
                <span className="hidden sm:inline">Add Product</span>
              </button>
            </article>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={saveChanges}
          aria-label="Save Catalog Changes"
          title="Save Catalog Changes"
          disabled={isSaving || !validation.isValid}
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
        <p className="m-0 text-sm text-slate-700" role="status">
          {statusMessage}
        </p>
      </div>
    </section>
  );
}
