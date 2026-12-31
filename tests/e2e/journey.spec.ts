import { expect, test } from "@playwright/test";

test("paste, review, answer, edit and copy", async ({ page, context, isMobile }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const read = () => page.evaluate(() => navigator.clipboard.readText());
  await page.goto("/");
  await page.getByRole("button", { name: "Check this message" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "paste a message" })).toBeVisible();
  await page.getByRole("button", { name: "Bakery website" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("5 confirmed, 4 unclear, 4 missing");

  await page.getByRole("button", { name: /online ordering, unclear/ }).click();
  await expect(page.locator(".point.on")).toContainText("Online ordering");

  if (isMobile) expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.getByRole("tab", { name: /Questions/ }).click();
  await page.getByRole("button", { name: "Add the client’s reply" }).nth(1).click();
  await page.getByPlaceholder("Paste the client’s reply").fill("Ready by 10 February 2027");
  await page.getByRole("button", { name: "Save reply" }).click();
  await expect(page.getByText("Answered by the client")).toBeVisible();
  await page.getByRole("button", { name: "Copy questions" }).click();
  expect(await read()).toContain("1. Do you want online ordering");

  await page.getByRole("tab", { name: "Brief" }).click();
  const budget = page.getByRole("region", { name: "Budget" });
  await budget.getByRole("textbox").fill("₹30,000");
  await expect(budget.getByText("Added by you")).toBeVisible();
  await page.getByRole("button", { name: "Copy brief" }).click();
  const brief = await read();
  expect(brief).toContain("client replied: “Ready by 10 February 2027”");
  expect(brief).toContain("₹30,000 (our note, not from the client)");

  await page.getByRole("tab", { name: "Checklist" }).click();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Copy checklist" }).click();
  expect(await read()).toContain("[x] Home page");
  if (isMobile) expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("still works when the server cannot be reached", async ({ page }) => {
  await page.route("**/api/analyse", (r) => r.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "One line only" }).click();
  await expect(page.getByRole("status")).toContainText("ran in your browser");
});

test("pasted code is shown as text and never runs", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste your client’s message").fill('We need a website <img src=x onerror="window.hacked=1"> with a contact form.');
  await page.getByRole("button", { name: "Check this message" }).click();
  await expect(page.getByText("<img src=x", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
});
