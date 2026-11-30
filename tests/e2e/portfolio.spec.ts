import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("carrega o artefato, mantém links válidos e evita conexões externas", async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("requestfailed", (request) =>
    errors.push(request.method() + " " + request.url()),
  );
  page.on("response", (response) => {
    if (response.status() >= 400 || new URL(response.url()).origin !== origin)
      errors.push(response.url());
  });
  const response = await page.goto("./");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await expect(
    page.locator('meta[http-equiv="Content-Security-Policy"]'),
  ).toHaveAttribute("content", /script-src 'self'/);
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
    "content",
    "no-referrer",
  );
  const invalid = await page.locator("a[href]").evaluateAll((links) =>
    links
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => {
        if (href.startsWith("#"))
          return !document.getElementById(href.slice(1));
        if (href.startsWith(location.pathname)) return !href.endsWith(".pdf");
        return !/^(https:\/\/|mailto:)/.test(href);
      }),
  );
  expect(invalid).toEqual([]);
  await page.evaluate(() => document.fonts.ready);
  expect(errors).toEqual([]);
});

test("navega por teclado e preserva o tema após recarregar", async ({
  page,
}) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Pular para o conteúdo" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Ativar tema escuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test("mantém o layout dentro de " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(
      await page
        .locator("html")
        .evaluate((html) => getComputedStyle(html).scrollBehavior),
    ).toBe("auto");

    if (width < 736) {
      const menu = page.getByRole("button", { name: "Abrir menu" });
      await menu.click();
      await expect(
        page.getByRole("navigation", { name: "Principal" }),
      ).toBeVisible();
      await page.getByRole("link", { name: "Contato", exact: true }).focus();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await menu.click();
      await page.getByRole("link", { name: "Contato", exact: true }).click();
      await expect(page).toHaveURL(/#contato$/);
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    }
  });
}

for (const theme of ["dark", "light"]) {
  test("acessibilidade automatizada no tema " + theme, async ({ page }) => {
    await page.goto("./");
    if (theme === "light")
      await page.getByRole("button", { name: "Ativar tema claro" }).click();
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(report.violations).toEqual([]);
  });
}
