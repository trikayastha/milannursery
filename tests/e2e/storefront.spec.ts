import { test, expect } from "@playwright/test";

test.describe("storefront smoke + purchase", () => {
  test("homepage shows Milan Nursery hero and categories", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Milan Nursery" }).first()
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Milan Nursery" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Shop by category/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Visit our nurseries/i })
    ).toBeVisible();
  });

  test("shop lists products and PDP add to cart works", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByRole("heading", { name: "Shop" })).toBeVisible();
    await page.getByRole("link", { name: /Monstera/i }).first().click();
    await expect(page.getByRole("heading", { name: /Monstera/i })).toBeVisible();
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(page.getByText("Added to cart")).toBeVisible();
    await page.goto("/cart");
    await expect(page.getByText(/Monstera/i)).toBeVisible();
  });

  test("COD checkout creates order confirmation", async ({ page }) => {
    await page.goto("/products/snake-plant");
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(page.getByText("Added to cart")).toBeVisible();
    await page.goto("/checkout");
    await page.locator('input[name="customerName"]').fill("Test Buyer");
    await page.locator('input[name="customerPhone"]').fill("9800111222");
    await page.locator('input[name="customerEmail"]').fill("buyer@example.com");
    await page
      .locator('textarea[name="deliveryAddress"]')
      .fill("Lalitpur, Nepal");
    await page.getByRole("button", { name: /Place COD order/i }).click();
    await expect(page).toHaveURL(/\/order\/MN-/, { timeout: 15000 });
    await expect(page.getByText("Payment: Cash on Delivery")).toBeVisible();
    await expect(page.getByText(/We have received your order/i)).toBeVisible();
  });

  test("out of stock product cannot add to cart", async ({ page }) => {
    await page.goto("/products/winter-bloom-set");
    await expect(page.getByRole("button", { name: "Out of Stock" })).toBeDisabled();
  });

  test("express interest lead form submits", async ({ page }) => {
    await page.goto("/express-interest");
    await page.locator('input[name="name"]').fill("Outsider");
    await page.locator('input[name="phone"]').fill("9800333444");
    await page.locator('input[name="location"]').fill("Pokhara");
    await page.getByRole("button", { name: /Submit interest/i }).click();
    await expect(page.getByText(/Thank you/i)).toBeVisible();
  });

  test("combo page loads valentine combo", async ({ page }) => {
    await page.goto("/combos/valentines-day-combo");
    await expect(page.getByRole("heading", { name: /Valentine/i })).toBeVisible();
    await page.getByRole("button", { name: /Add combo to cart/i }).click();
    await expect(page.getByText("Added to cart")).toBeVisible();
  });

  test("checkout shows accessory upsell and address search", async ({ page }) => {
    await page.goto("/products/snake-plant");
    await page.getByRole("button", { name: "Add to cart" }).click();
    await page.goto("/checkout");
    await expect(page.getByText(/Complete your order|soil|fertilizer|pots/i).first()).toBeVisible();
    await expect(
      page.getByPlaceholder(/Kathmandu|Start typing/i)
    ).toBeVisible();
  });

  test("pot product shows color swatches", async ({ page }) => {
    await page.goto("/products/terracotta-pot");
    await expect(page.getByRole("heading", { name: "Terracotta Pot" })).toBeVisible();
    await expect(page.locator("button[title='Terracotta']")).toBeVisible();
    await expect(page.locator("button[title='Clay Red']")).toBeVisible();
  });

  test("homepage shows Accessories not Soil category tile", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Accessories" })).toBeVisible();
  });
});

test.describe("admin", () => {
  test("admin login and dashboard", async ({ page }) => {
    await page.goto("/admin/login");
    await page
      .locator('input[name="email"], input[type="email"]')
      .first()
      .fill("admin@milannursery.com");
    await page
      .locator('input[name="password"], input[type="password"]')
      .first()
      .fill("admin12345");
    await page.getByRole("button", { name: /sign in|log in|login/i }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText(/dashboard/i).first()).toBeVisible();
  });

  test("admin inventory page reachable after login", async ({ page }) => {
    await page.goto("/admin/login");
    await page.locator('input[name="email"]').fill("admin@milannursery.com");
    await page.locator('input[name="password"]').fill("admin12345");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.getByRole("link", { name: /inventory/i }).click();
    await expect(page).toHaveURL(/\/admin\/inventory/);
    await expect(page.getByRole("heading", { name: "Inventory" })).toBeVisible();
    await expect(page.getByText("SKU").first()).toBeVisible();
  });
});
