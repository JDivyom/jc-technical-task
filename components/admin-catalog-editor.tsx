"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CarouselControls } from "@/components/carousel-controls";
import { ConfirmDialog } from "@/components/confirm-dialog";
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

interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
}

interface IconActionButtonProps {
  ariaLabel: string;
  title: string;
  label: string;
  onClick: () => void;
  tone: "blue" | "red";
  icon: ReactNode;
}

interface DirtySummary {
  changedCategoryLabels: string[];
  removedCategoryCount: number;
}

const categoryThemes: CategoryTheme[] = [
  { border: "border-[#2f5f8f]", bg: "bg-[#f1f6fb]", chip: "bg-[#2f5f8f]" },
  { border: "border-[#2d6f64]", bg: "bg-[#eef8f6]", chip: "bg-[#2d6f64]" },
  { border: "border-[#6d5a2e]", bg: "bg-[#faf6ec]", chip: "bg-[#6d5a2e]" },
  { border: "border-[#6b3d79]", bg: "bg-[#f7eefb]", chip: "bg-[#6b3d79]" }
];

function productEditKey(categoryIndex: number, productIndex: number): string {
  return `${categoryIndex}:${productIndex}`;
}

function categoryFieldKey(categoryIndex: number, field: "id" | "title"): string {
  return `category:${categoryIndex}:${field}`;
}

function productFieldKey(
  categoryIndex: number,
  productIndex: number,
  field: "id" | "name"
): string {
  return `product:${categoryIndex}:${productIndex}:${field}`;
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

function summarizeDirtyCategories(currentCatalog: Catalog, baselineCatalog: Catalog): DirtySummary {
  const baselineById = new Map(baselineCatalog.categories.map((category) => [category.id, category]));
  const changedCategoryLabels: string[] = [];

  for (const category of currentCatalog.categories) {
    const baseline = baselineById.get(category.id);
    const changed =
      !baseline ||
      baseline.title !== category.title ||
      baseline.description !== category.description ||
      JSON.stringify(baseline.products) !== JSON.stringify(category.products);

    if (changed) {
      changedCategoryLabels.push(category.title || category.id || "Untitled category");
    }
  }

  const currentIds = new Set(currentCatalog.categories.map((category) => category.id));
  let removedCategoryCount = 0;
  for (const category of baselineCatalog.categories) {
    if (!currentIds.has(category.id)) {
      removedCategoryCount += 1;
    }
  }

  return { changedCategoryLabels, removedCategoryCount };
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

function IconUpload() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path
        d="M10 13V4m0 0L6.8 7.2M10 4l3.2 3.2M4.5 13.5v1.3c0 .9.7 1.7 1.7 1.7h7.6c.9 0 1.7-.7 1.7-1.7v-1.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconActionButton({
  ariaLabel,
  title,
  label,
  onClick,
  tone,
  icon
}: IconActionButtonProps) {
  const toneClasses =
    tone === "red"
      ? "border-red-300 text-red-700"
      : "border-blue-300 text-blue-700";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      className={`inline-flex items-center gap-1 rounded-md border bg-white px-2 py-1 text-xs font-semibold ${toneClasses}`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export function AdminCatalogEditor({ initialCatalog }: AdminCatalogEditorProps) {
  const baselineCatalogRef = useRef<Catalog>(initialCatalog);
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveAttempted, setSaveAttempted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [categoryIdDrafts, setCategoryIdDrafts] = useState<Record<number, string>>({});
  const [productIdDrafts, setProductIdDrafts] = useState<Record<string, string>>({});
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    open: false,
    title: "",
    message: "",
    confirmLabel: "Yes",
    cancelLabel: "No"
  });
  const [editingCategoryIndexes, setEditingCategoryIndexes] = useState<Set<number>>(new Set());
  const [editingProductKeys, setEditingProductKeys] = useState<Set<string>>(new Set());
  const pendingConfirmActionRef = useRef<null | (() => void)>(null);
  const categoryIdInputRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const productIdInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    setActiveCategoryIndex((current) => {
      if (catalog.categories.length === 0) {
        return 0;
      }
      return Math.min(current, catalog.categories.length - 1);
    });
  }, [catalog.categories.length]);

  useEffect(() => {
    setCategoryIdDrafts((current) => {
      const next = { ...current };
      catalog.categories.forEach((category, categoryIndex) => {
        if (!(categoryIndex in next)) {
          next[categoryIndex] = category.id;
        }
      });
      for (const key of Object.keys(next)) {
        const categoryIndex = Number(key);
        if (Number.isNaN(categoryIndex) || categoryIndex >= catalog.categories.length) {
          delete next[categoryIndex];
        }
      }
      return next;
    });

    setProductIdDrafts((current) => {
      const next = { ...current };
      catalog.categories.forEach((category, categoryIndex) => {
        category.products.forEach((product, productIndex) => {
          const key = productEditKey(categoryIndex, productIndex);
          if (!(key in next)) {
            next[key] = product.id;
          }
        });
      });

      for (const key of Object.keys(next)) {
        const [categoryPart, productPart] = key.split(":");
        const categoryIndex = Number(categoryPart);
        const productIndex = Number(productPart);
        if (
          Number.isNaN(categoryIndex) ||
          Number.isNaN(productIndex) ||
          categoryIndex >= catalog.categories.length ||
          productIndex >= catalog.categories[categoryIndex].products.length
        ) {
          delete next[key];
        }
      }

      return next;
    });
  }, [catalog.categories]);

  const validation = useMemo(() => validateCatalog(catalog), [catalog]);
  const dirtySummary = useMemo(
    () => summarizeDirtyCategories(catalog, baselineCatalogRef.current),
    [catalog]
  );



  function openConfirmDialog(
    dialog: Omit<ConfirmDialogState, "open">,
    onConfirm: () => void
  ) {
    pendingConfirmActionRef.current = onConfirm;
    setConfirmDialog({
      open: true,
      ...dialog
    });
  }

  function closeConfirmDialog() {
    pendingConfirmActionRef.current = null;
    setConfirmDialog((current) => ({ ...current, open: false }));
  }

  function runConfirmAction() {
    const action = pendingConfirmActionRef.current;
    closeConfirmDialog();
    if (action) {
      action();
    }
  }

  useEffect(() => {
    const handleLinkNavigation = (event: MouseEvent) => {
      if (!hasUnsavedChanges) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;

      if (!anchor) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) {
        return;
      }

      if (anchor.target === "_blank" || event.metaKey || event.ctrlKey) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      openConfirmDialog(
        {
          title: "Unsaved Changes",
          message: "You have unsaved changes. Do you want to leave this page?",
          confirmLabel: "Yes, Leave",
          cancelLabel: "Stay Here"
        },
        () => {
          window.location.assign(anchor.href);
        }
      );
    };

    document.addEventListener("click", handleLinkNavigation, true);
    return () => {
      document.removeEventListener("click", handleLinkNavigation, true);
    };
  }, [hasUnsavedChanges]);

  function markUnsavedChanges() {
    setHasUnsavedChanges(true);
  }

  function setFieldError(fieldKey: string, message: string) {
    setFieldErrors((current) => ({ ...current, [fieldKey]: message }));
  }

  function clearFieldError(fieldKey: string) {
    setFieldErrors((current) => {
      if (!(fieldKey in current)) {
        return current;
      }
      const next = { ...current };
      delete next[fieldKey];
      return next;
    });
  }

  function hasDuplicateCategoryId(candidate: string, excludeCategoryIndex: number): boolean {
    const normalizedCandidate = candidate.trim().toLowerCase();
    if (!normalizedCandidate) {
      return false;
    }

    return catalog.categories.some((category, index) => {
      if (index === excludeCategoryIndex) {
        return false;
      }
      const effectiveId = normalizeProductId(categoryIdDrafts[index] ?? category.id ?? "");
      return effectiveId === normalizedCandidate;
    });
  }

  function hasDuplicateProductId(
    candidate: string,
    excludeCategoryIndex: number,
    excludeProductIndex: number
  ): boolean {
    const normalizedCandidate = candidate.trim().toLowerCase();
    if (!normalizedCandidate) {
      return false;
    }

    return catalog.categories.some((category, categoryIndex) =>
      category.products.some((product, productIndex) => {
        if (categoryIndex === excludeCategoryIndex && productIndex === excludeProductIndex) {
          return false;
        }

        const draftKey = productEditKey(categoryIndex, productIndex);
        const effectiveId = normalizeProductId(productIdDrafts[draftKey] ?? product.id ?? "");
        return effectiveId === normalizedCandidate;
      })
    );
  }

  function commitCategoryId(categoryIndex: number) {
    const key = categoryFieldKey(categoryIndex, "id");
    const draft = categoryIdDrafts[categoryIndex] ?? catalog.categories[categoryIndex]?.id ?? "";
    const normalized = normalizeProductId(draft);

    setCategoryIdDrafts((current) => ({ ...current, [categoryIndex]: normalized }));

    if (!normalized) {
      setFieldError(key, "Category ID is required.");
      window.requestAnimationFrame(() => {
        categoryIdInputRefs.current[categoryIndex]?.focus();
      });
      return;
    }

    if (hasDuplicateCategoryId(normalized, categoryIndex)) {
      setFieldError(key, "Category ID already exists. Use a unique ID.");
      window.requestAnimationFrame(() => {
        categoryIdInputRefs.current[categoryIndex]?.focus();
      });
      return;
    }

    clearFieldError(key);
    updateCategory(categoryIndex, "id", normalized);
  }

  function commitProductId(categoryIndex: number, productIndex: number) {
    const inputKey = productEditKey(categoryIndex, productIndex);
    const key = productFieldKey(categoryIndex, productIndex, "id");
    const draft =
      productIdDrafts[inputKey] ?? catalog.categories[categoryIndex]?.products[productIndex]?.id ?? "";
    const normalized = normalizeProductId(draft);

    setProductIdDrafts((current) => ({ ...current, [inputKey]: normalized }));

    if (!normalized) {
      setFieldError(key, "Product ID is required.");
      window.requestAnimationFrame(() => {
        productIdInputRefs.current[inputKey]?.focus();
      });
      return;
    }

    if (hasDuplicateProductId(normalized, categoryIndex, productIndex)) {
      setFieldError(key, "Product ID already exists. Use a unique ID.");
      window.requestAnimationFrame(() => {
        productIdInputRefs.current[inputKey]?.focus();
      });
      return;
    }

    clearFieldError(key);
    updateProduct(categoryIndex, productIndex, "id", normalized);
  }

  function applyIdDraftsToCatalog(sourceCatalog: Catalog): Catalog {
    const categories = sourceCatalog.categories.map((category, categoryIndex) => {
      const normalizedCategoryId = normalizeProductId(
        categoryIdDrafts[categoryIndex] ?? category.id ?? ""
      );

      const products = category.products.map((product, productIndex) => {
        const key = productEditKey(categoryIndex, productIndex);
        const normalizedProductId = normalizeProductId(productIdDrafts[key] ?? product.id ?? "");
        return {
          ...product,
          id: normalizedProductId
        };
      });

      return {
        ...category,
        id: normalizedCategoryId,
        products
      };
    });

    return {
      ...sourceCatalog,
      categories
    };
  }

  function validateIdDuplicatesNow(preparedCatalog: Catalog): boolean {
    const nextFieldErrors: Record<string, string> = {};

    preparedCatalog.categories.forEach((category, categoryIndex) => {
      const categoryId = normalizeProductId(category.id);
      if (!categoryId) {
        return;
      }

      const duplicateCategory = preparedCatalog.categories.some(
        (otherCategory, otherIndex) =>
          otherIndex !== categoryIndex &&
          normalizeProductId(otherCategory.id) === categoryId
      );

      if (duplicateCategory) {
        nextFieldErrors[categoryFieldKey(categoryIndex, "id")] =
          "Category ID already exists. Use a unique ID.";
      }
    });

    preparedCatalog.categories.forEach((category, categoryIndex) => {
      category.products.forEach((product, productIndex) => {
        const productId = normalizeProductId(product.id);
        if (!productId) {
          return;
        }

        const duplicateProduct = preparedCatalog.categories.some((otherCategory, otherCategoryIndex) =>
          otherCategory.products.some(
            (otherProduct, otherProductIndex) =>
              !(otherCategoryIndex === categoryIndex && otherProductIndex === productIndex) &&
              normalizeProductId(otherProduct.id) === productId
          )
        );

        if (duplicateProduct) {
          nextFieldErrors[productFieldKey(categoryIndex, productIndex, "id")] =
            "Product ID already exists. Use a unique ID.";
        }
      });
    });

    if (Object.keys(nextFieldErrors).length === 0) {
      return true;
    }

    setFieldErrors((current) => ({ ...current, ...nextFieldErrors }));

    const firstCategoryError = Object.keys(nextFieldErrors).find((key) => key.startsWith("category:"));
    if (firstCategoryError) {
      const [, categoryIndexPart] = firstCategoryError.split(":");
      const categoryIndex = Number(categoryIndexPart);
      if (!Number.isNaN(categoryIndex)) {
        setActiveCategoryIndex(categoryIndex);
        window.requestAnimationFrame(() => {
          categoryIdInputRefs.current[categoryIndex]?.focus();
        });
      }
      return false;
    }

    const firstProductError = Object.keys(nextFieldErrors).find((key) => key.startsWith("product:"));
    if (firstProductError) {
      const [, categoryIndexPart, productIndexPart] = firstProductError.split(":");
      const categoryIndex = Number(categoryIndexPart);
      const productIndex = Number(productIndexPart);
      if (!Number.isNaN(categoryIndex) && !Number.isNaN(productIndex)) {
        setActiveCategoryIndex(categoryIndex);
        window.requestAnimationFrame(() => {
          productIdInputRefs.current[productEditKey(categoryIndex, productIndex)]?.focus();
        });
      }
    }

    return false;
  }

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
      if (current.categories[categoryIndex][field] === value) {
        return current;
      }
      markUnsavedChanges();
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
      if (current.categories[categoryIndex].products[productIndex][field] === value) {
        return current;
      }
      markUnsavedChanges();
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

  function uploadProductImage(categoryIndex: number, productIndex: number, file: File) {
    const maxSizeBytes = 1024 * 1024 * 2;
    if (file.size > maxSizeBytes) {
      setStatusMessage("Image is too large. Please upload a file up to 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        setStatusMessage("Could not read the selected image.");
        return;
      }

      updateProduct(categoryIndex, productIndex, "image", result);
      setStatusMessage("Image uploaded for this product. Save all changes to persist.");
    };
    reader.onerror = () => {
      setStatusMessage("Could not upload image. Please try again.");
    };
    reader.readAsDataURL(file);
  }

  function addCategory() {
    setCatalog((current) => {
      return {
        ...current,
        categories: [
          {
            id: "",
            title: "",
            description: "",
            products: []
          },
          ...current.categories
        ]
      };
    });

    setEditingCategoryIndexes((current) => {
      const next = new Set<number>();
      for (const index of current) {
        next.add(index + 1);
      }
      next.add(0);
      return next;
    });

    setEditingProductKeys((current) => {
      const next = new Set<string>();
      for (const key of current) {
        const [categoryPart, productPart] = key.split(":");
        const categoryId = Number(categoryPart);
        const productId = Number(productPart);
        if (Number.isNaN(categoryId) || Number.isNaN(productId)) {
          next.add(key);
          continue;
        }
        next.add(productEditKey(categoryId + 1, productId));
      }
      return next;
    });

    setCategoryIdDrafts((current) => {
      const next: Record<number, string> = { 0: "" };
      for (const [key, value] of Object.entries(current)) {
        const index = Number(key);
        if (Number.isNaN(index)) {
          continue;
        }
        next[index + 1] = value;
      }
      return next;
    });

    setProductIdDrafts((current) => {
      const next: Record<string, string> = {};
      for (const [key, value] of Object.entries(current)) {
        const [categoryPart, productPart] = key.split(":");
        const categoryIndex = Number(categoryPart);
        const productIndex = Number(productPart);
        if (Number.isNaN(categoryIndex) || Number.isNaN(productIndex)) {
          continue;
        }
        next[productEditKey(categoryIndex + 1, productIndex)] = value;
      }
      return next;
    });

    setActiveCategoryIndex(0);
    setSaveAttempted(false);

    setStatusMessage("New blank category added at the top. Fill details and save all changes.");
    markUnsavedChanges();
  }

  function addProduct(categoryIndex: number) {
    setCatalog((current) => {
      const category = current.categories[categoryIndex];
      const categories = [...current.categories];
      categories[categoryIndex] = {
        ...category,
        products: [
          {
            id: "",
            name: "",
            description: "",
            image: ""
          },
          ...category.products
        ]
      };
      return { ...current, categories };
    });

    setEditingProductKeys((current) => {
      const next = new Set<string>();
      for (const key of current) {
        const [categoryPart, productPart] = key.split(":");
        const parsedCategoryIndex = Number(categoryPart);
        const parsedProductIndex = Number(productPart);
        if (Number.isNaN(parsedCategoryIndex) || Number.isNaN(parsedProductIndex)) {
          next.add(key);
          continue;
        }

        if (parsedCategoryIndex === categoryIndex) {
          next.add(productEditKey(parsedCategoryIndex, parsedProductIndex + 1));
        } else {
          next.add(key);
        }
      }
      next.add(productEditKey(categoryIndex, 0));
      return next;
    });

    setProductIdDrafts((current) => {
      const next: Record<string, string> = {};
      for (const [key, value] of Object.entries(current)) {
        const [categoryPart, productPart] = key.split(":");
        const parsedCategoryIndex = Number(categoryPart);
        const parsedProductIndex = Number(productPart);
        if (Number.isNaN(parsedCategoryIndex) || Number.isNaN(parsedProductIndex)) {
          continue;
        }

        if (parsedCategoryIndex === categoryIndex) {
          next[productEditKey(parsedCategoryIndex, parsedProductIndex + 1)] = value;
        } else {
          next[key] = value;
        }
      }
      next[productEditKey(categoryIndex, 0)] = "";
      return next;
    });

    setSaveAttempted(false);

    setStatusMessage("New blank product added at the top. Fill details and save all changes.");
    markUnsavedChanges();
  }

  function moveCategory(direction: "previous" | "next") {
    if (catalog.categories.length <= 1) {
      return;
    }

    setActiveCategoryIndex((current) => {
      if (direction === "previous") {
        return (current - 1 + catalog.categories.length) % catalog.categories.length;
      }
      return (current + 1) % catalog.categories.length;
    });
  }

  function deleteCategory(categoryIndex: number) {
    const category = catalog.categories[categoryIndex];
    openConfirmDialog(
      {
        title: "Delete Category",
        message: `Delete category "${category.title}" and all its products?`,
        confirmLabel: "Yes, Delete",
        cancelLabel: "Cancel"
      },
      () => {
        let nextCategoryCount = 0;
        setCatalog((current) => ({
          ...current,
          categories: current.categories.filter((_, index) => index !== categoryIndex)
        }));

        nextCategoryCount = catalog.categories.length - 1;
        setActiveCategoryIndex((current) =>
          nextCategoryCount <= 0 ? 0 : Math.min(current, nextCategoryCount - 1)
        );

        setEditingCategoryIndexes(new Set());
        setEditingProductKeys(new Set());
        setCategoryIdDrafts({});
        setProductIdDrafts({});
        setFieldErrors({});
        markUnsavedChanges();
      }
    );
  }

  function deleteProduct(categoryIndex: number, productIndex: number) {
    const product = catalog.categories[categoryIndex].products[productIndex];
    openConfirmDialog(
      {
        title: "Delete Product",
        message: `Delete product "${product.name}"?`,
        confirmLabel: "Yes, Delete",
        cancelLabel: "Cancel"
      },
      () => {
        setCatalog((current) => {
          const categories = [...current.categories];
          const products = categories[categoryIndex].products.filter(
            (_, index) => index !== productIndex
          );
          categories[categoryIndex] = { ...categories[categoryIndex], products };
          return { ...current, categories };
        });

        setEditingProductKeys(new Set());
        setProductIdDrafts({});
        setFieldErrors({});
        markUnsavedChanges();
      }
    );
  }

  async function saveChanges() {
    setSaveAttempted(true);
    setStatusMessage("");

    const preparedCatalog = applyIdDraftsToCatalog(catalog);
    setCatalog(preparedCatalog);

    if (!validateIdDuplicatesNow(preparedCatalog)) {
      setStatusMessage("Please fix duplicate IDs in highlighted fields.");
      return;
    }

    const validationResult = validateCatalog(preparedCatalog);
    if (!validationResult.isValid) {
      setStatusMessage("Please fix required fields and validation errors, then save again.");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/catalog", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(preparedCatalog)
      });

      if (!response.ok) {
        const payload = (await response.json()) as { errors?: string[]; message?: string };
        const apiError = payload.errors?.[0] ?? payload.message ?? "Save request failed";
        throw new Error(apiError);
      }

      setStatusMessage("Catalog saved successfully.");
      setHasUnsavedChanges(false);
      setSaveAttempted(false);
      setFieldErrors({});
      baselineCatalogRef.current = preparedCatalog;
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={saveChanges}
            aria-label="Save All Catalog Changes"
            title="Save All Catalog Changes"
            disabled={isSaving}
            className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save All Changes"}
          </button>
          <button
            type="button"
            onClick={addCategory}
            aria-label="Add Category"
            title="Add Category"
            className="inline-flex items-center gap-2 rounded-md bg-[#2f5f8f] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#264f78]"
          >
            <IconPlus />
            <span className="hidden sm:inline">Add Category</span>
          </button>
        </div>
      </div>

      <p className="mb-3 text-xs text-slate-600">
        Fields marked with <span className="font-bold text-red-600">*</span> are required. Category
        and Product IDs must be unique and are checked when you leave the ID field.
      </p>

      {hasUnsavedChanges && (
        <div
          className="mb-4 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
          role="status"
        >
          You have unsaved changes across the catalog.{" "}
          <strong>Save All Changes</strong> will save updates from every category, not just this one.
        </div>
      )}

      {hasUnsavedChanges && (
        <div className="mb-4 rounded-md border border-blue-300 bg-blue-50 px-3 py-2 text-sm text-blue-900">
          <p className="m-0 font-semibold">
            Draft summary: {dirtySummary.changedCategoryLabels.length} category(ies) changed
            {dirtySummary.removedCategoryCount > 0
              ? `, ${dirtySummary.removedCategoryCount} removed`
              : ""}
            .
          </p>
          {dirtySummary.changedCategoryLabels.length > 0 && (
            <p className="mb-0 mt-1">
              Edited: {dirtySummary.changedCategoryLabels.slice(0, 6).join(", ")}
              {dirtySummary.changedCategoryLabels.length > 6 ? ", ..." : ""}
            </p>
          )}
        </div>
      )}

      {saveAttempted && !validation.isValid && (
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
        {catalog.categories.length > 1 && (
          <CarouselControls
            heading={`Edit Categories (${activeCategoryIndex + 1}/${catalog.categories.length})`}
            previousAriaLabel="Previous category in admin"
            nextAriaLabel="Next category in admin"
            onPrevious={() => moveCategory("previous")}
            onNext={() => moveCategory("next")}
            className="mb-1 max-w-3xl"
          />
        )}

        {catalog.categories.length === 0 ? (
          <article className="rounded-lg border border-slate-300 bg-slate-50 p-4 text-sm text-slate-700">
            No categories yet. Click <strong>Add Category</strong> to start.
          </article>
        ) : (
          (() => {
            const category = catalog.categories[activeCategoryIndex];
            const categoryIndex = activeCategoryIndex;
            const theme = categoryThemes[categoryIndex % categoryThemes.length];
            const categoryName = category.title.trim() || category.id.trim() || "Untitled category";
            const isCategoryEditing = editingCategoryIndexes.has(categoryIndex);
            const categoryIdError = fieldErrors[categoryFieldKey(categoryIndex, "id")];
            const categoryTitleRequiredError =
              saveAttempted && !category.title.trim()
                ? "Category Title is required."
                : "";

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
                    <IconActionButton
                      ariaLabel="Add Product"
                      title="Add Product"
                      label="Add Product"
                      onClick={() => addProduct(categoryIndex)}
                      tone="blue"
                      icon={<IconPlus />}
                    />
                    <IconActionButton
                      ariaLabel={isCategoryEditing ? "Done Editing Category" : "Edit Category"}
                      title={isCategoryEditing ? "Done Editing Category" : "Edit Category"}
                      label={isCategoryEditing ? "Done" : "Edit"}
                      onClick={() => toggleCategoryEdit(categoryIndex)}
                      tone="blue"
                      icon={isCategoryEditing ? <IconCheck /> : <IconPencil />}
                    />
                    <IconActionButton
                      ariaLabel="Delete Category"
                      title="Delete Category"
                      label="Delete"
                      onClick={() => deleteCategory(categoryIndex)}
                      tone="red"
                      icon={<IconTrash />}
                    />
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <label className="grid gap-1 text-sm font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <span>Category ID</span>
                      <span className="text-red-600">*</span>
                    </span>
                    <input
                      ref={(node) => {
                        categoryIdInputRefs.current[categoryIndex] = node;
                      }}
                      value={categoryIdDrafts[categoryIndex] ?? category.id}
                      disabled={!isCategoryEditing}
                      aria-label={`Category ID for ${categoryName}`}
                      onChange={(event) => {
                        setCategoryIdDrafts((current) => ({
                          ...current,
                          [categoryIndex]: event.target.value
                        }));
                        clearFieldError(categoryFieldKey(categoryIndex, "id"));
                      }}
                      onBlur={() => commitCategoryId(categoryIndex)}
                      className={`rounded-md border px-3 py-2 ${
                        categoryIdError || (saveAttempted && !category.id.trim())
                          ? "border-red-500"
                          : "border-slate-300"
                      } ${!isCategoryEditing ? "bg-slate-100 text-slate-600" : "bg-white"}`}
                    />
                    {categoryIdError && (
                      <span className="text-xs text-red-600">{categoryIdError}</span>
                    )}
                    {!categoryIdError && saveAttempted && !category.id.trim() && (
                      <span className="text-xs text-red-600">Category ID is required.</span>
                    )}
                    <span className="text-xs font-normal text-slate-500">
                      Example: <code>savings</code>
                    </span>
                  </label>

                  <label className="grid gap-1 text-sm font-semibold text-slate-700 md:col-span-2">
                    <span className="inline-flex items-center gap-1">
                      <span>Category Title</span>
                      <span className="text-red-600">*</span>
                    </span>
                    <input
                      value={category.title}
                      disabled={!isCategoryEditing}
                      aria-label={`Category Title for ${categoryName}`}
                      onChange={(event) => updateCategory(categoryIndex, "title", event.target.value)}
                      className={`rounded-md border px-3 py-2 ${
                        categoryTitleRequiredError ? "border-red-500" : "border-slate-300"
                      } ${
                        !isCategoryEditing ? "bg-slate-100 text-slate-600" : "bg-white"
                      }`}
                    />
                    {categoryTitleRequiredError && (
                      <span className="text-xs text-red-600">{categoryTitleRequiredError}</span>
                    )}
                    <span className="text-xs font-normal text-slate-500">
                      Business-friendly name shown to customers.
                    </span>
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
                <span className="text-xs font-normal text-slate-500">
                  Optional: short explanation for this category.
                </span>
                </label>

                <div className="mt-3 grid gap-3">
                  {category.products.map((product, productIndex) => {
                    const key = productEditKey(categoryIndex, productIndex);
                    const isProductEditing = editingProductKeys.has(key);
                    const productName =
                      product.name.trim() || product.id.trim() || "Untitled product";
                    const productIdError = fieldErrors[productFieldKey(categoryIndex, productIndex, "id")];
                    const productNameRequiredError =
                      saveAttempted && !product.name.trim()
                        ? "Product Name is required."
                        : "";

                    return (
                      <div
                        key={`${product.id}-${productIndex}`}
                        className="rounded-md border border-slate-300 bg-white p-3"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <p className="m-0 text-sm font-bold text-slate-700">Product: {productName}</p>
                          <div className="flex items-center gap-2">
                            <IconActionButton
                              ariaLabel={isProductEditing ? "Done Editing Product" : "Edit Product"}
                              title={isProductEditing ? "Done Editing Product" : "Edit Product"}
                              label={isProductEditing ? "Done" : "Edit"}
                              onClick={() => toggleProductEdit(categoryIndex, productIndex)}
                              tone="blue"
                              icon={isProductEditing ? <IconCheck /> : <IconPencil />}
                            />
                            <IconActionButton
                              ariaLabel="Delete Product"
                              title="Delete Product"
                              label="Delete"
                              onClick={() => deleteProduct(categoryIndex, productIndex)}
                              tone="red"
                              icon={<IconTrash />}
                            />
                          </div>
                        </div>

                        <div className="grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                          <label className="grid min-w-0 gap-1 text-sm font-semibold text-slate-700">
                            <span className="inline-flex items-center gap-1">
                              <span>Product ID</span>
                              <span className="text-red-600">*</span>
                            </span>
                            <input
                              ref={(node) => {
                                productIdInputRefs.current[key] = node;
                              }}
                              value={productIdDrafts[key] ?? product.id}
                              disabled={!isProductEditing}
                              aria-label={`Product ID for ${productName}`}
                              onChange={(event) => {
                                setProductIdDrafts((current) => ({
                                  ...current,
                                  [key]: event.target.value
                                }));
                                clearFieldError(productFieldKey(categoryIndex, productIndex, "id"));
                              }}
                              onBlur={() => commitProductId(categoryIndex, productIndex)}
                              className={`w-full min-w-0 rounded-md border px-3 py-2 ${
                                productIdError || (saveAttempted && !product.id.trim())
                                  ? "border-red-500"
                                  : "border-slate-300"
                              } ${!isProductEditing ? "bg-slate-100 text-slate-600" : "bg-white"}`}
                            />
                            {productIdError && (
                              <span className="text-xs text-red-600">{productIdError}</span>
                            )}
                            {!productIdError && saveAttempted && !product.id.trim() && (
                              <span className="text-xs text-red-600">Product ID is required.</span>
                            )}
                            <span className="text-xs font-normal text-slate-500">
                              Example: <code>simple-saver</code>
                            </span>
                          </label>

                          <label className="grid min-w-0 gap-1 text-sm font-semibold text-slate-700">
                            <span className="inline-flex items-center gap-1">
                              <span>Product Name</span>
                              <span className="text-red-600">*</span>
                            </span>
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
                              className={`w-full min-w-0 rounded-md border px-3 py-2 ${
                                productNameRequiredError ? "border-red-500" : "border-slate-300"
                              } ${
                                !isProductEditing ? "bg-slate-100 text-slate-600" : "bg-white"
                              }`}
                            />
                            {productNameRequiredError && (
                              <span className="text-xs text-red-600">{productNameRequiredError}</span>
                            )}
                            <span className="text-xs font-normal text-slate-500">
                              Customer-facing product name.
                            </span>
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
                            <span className="text-xs font-normal text-slate-500">
                              Optional: paste asset path or upload image below.
                            </span>
                            {isProductEditing && (
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                                  <IconUpload />
                                  <span>Upload Image</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    aria-label={`Upload Product Image for ${productName}`}
                                    onChange={(event) => {
                                      const file = event.target.files?.[0];
                                      if (!file) {
                                        return;
                                      }
                                      uploadProductImage(categoryIndex, productIndex, file);
                                      event.currentTarget.value = "";
                                    }}
                                  />
                                </label>
                                {product.image && (
                                  <button
                                    type="button"
                                    onClick={() => updateProduct(categoryIndex, productIndex, "image", "")}
                                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
                                  >
                                    Clear Image
                                  </button>
                                )}
                              </div>
                            )}
                            {product.image && (
                              <div className="mt-1 inline-flex max-w-full items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2 py-1">
                                <Image
                                  src={product.image}
                                  alt={`${productName} preview`}
                                  width={32}
                                  height={32}
                                  unoptimized
                                  className="h-8 w-8 rounded object-cover"
                                />
                                <span className="truncate text-xs font-normal text-slate-600">
                                  {product.image.startsWith("data:")
                                    ? "Uploaded image preview"
                                    : "Using path reference"}
                                </span>
                              </div>
                            )}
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
                            <span className="text-xs font-normal text-slate-500">
                              Optional: this text appears when the product row is expanded.
                            </span>
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })()
        )}
      </div>

      <p className="mt-4 text-sm text-slate-700" role="status">
        {statusMessage}
      </p>

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        cancelLabel={confirmDialog.cancelLabel}
        onConfirm={runConfirmAction}
        onCancel={closeConfirmDialog}
      />
    </section>
  );
}
