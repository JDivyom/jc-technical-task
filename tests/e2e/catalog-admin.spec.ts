import { expect, test } from "@playwright/test";

test("catalog and admin main actions are visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Moneybox" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Explore Accounts" })).toBeVisible();

  await page.getByRole("link", { name: "/admin" }).click();
  await expect(page.getByRole("heading", { name: "Moneybox Admin" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save All Catalog Changes" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add Category" })).toBeVisible();
});

test("admin can create a category and a product draft", async ({ page }) => {
  await page.goto("/admin");

  await page.getByRole("button", { name: "Add Category" }).click();
  await expect(page.getByLabel("Category ID for Untitled category")).toBeVisible();

  await page.getByRole("button", { name: "Add Product" }).first().click();
  await expect(page.getByLabel("Product ID for Untitled product")).toBeVisible();
});

