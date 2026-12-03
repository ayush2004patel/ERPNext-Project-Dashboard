import { expect, test } from "@playwright/test";
import { mockERPNext } from "./fixtures/erpnext.js";

test.beforeEach(async ({ page }) => {
  await mockERPNext(page);
});

test("loads the dashboard and navigates between primary routes", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Good to see you/ })).toBeVisible();

  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  await expect(page.getByText("Alpha Launch").first()).toBeVisible();

  await page.getByRole("link", { name: "Analytics" }).click();
  await expect(page).toHaveURL(/\/analytics$/);
  await expect(page.getByRole("heading", { name: /Analytics/ })).toBeVisible();
});

test("mobile navigation opens, closes, and routes to My Tasks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByRole("button", { name: "Close navigation" })).toBeVisible();
  await page.getByRole("link", { name: "My Tasks" }).click();

  await expect(page).toHaveURL(/\/my-tasks$/);
  await expect(page.getByRole("button", { name: "Close navigation" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "My Tasks" })).toBeVisible();
});

test("project search and view mode stay in the URL", async ({ page }) => {
  await page.goto("/projects");
  await page.getByPlaceholder("Search projects…").fill("Alpha");
  await expect(page).toHaveURL(/search=Alpha/);

  await page.getByRole("button", { name: "Table view" }).click();
  await expect(page).toHaveURL(/view=table/);
  await expect(page.getByRole("columnheader", { name: "Project" })).toBeVisible();

  await page.reload();
  await expect(page.getByPlaceholder("Search projects…")).toHaveValue("Alpha");
  await expect(page.getByRole("columnheader", { name: "Project" })).toBeVisible();
});

test("accessibility preferences persist after reload", async ({ page }) => {
  await page.goto("/settings");
  const reduceMotion = page.getByText("Reduce motion").locator("../..").getByRole("switch");
  await reduceMotion.click();
  await expect(reduceMotion).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("html")).toHaveClass(/reduce-motion/);

  await page.reload();
  await expect(page.getByText("Reduce motion").locator("../..").getByRole("switch")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("html")).toHaveClass(/reduce-motion/);
});

test("expired ERPNext sessions show a recovery action", async ({ page }) => {
  await page.unroute(/\/api\/(?:method|resource)\//);
  await mockERPNext(page, { expireSession: true });
  await page.goto("/settings");

  await expect(page.getByRole("alert")).toContainText("Your ERPNext session has expired");
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toHaveAttribute("href", /\/login/);
});
