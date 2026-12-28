import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Claims proibidos pelo briefing (LP 05): não podem aparecer em texto nenhum da página.
const forbidden = [
  /exclusiv[oa]/i,
  /distribuidor[a]? autorizad[oa]/i,
  /representante oficial/i,
  /vazões excepcionalmente altas/i,
  /(?<!nem )todo elemento pode ser regenerado(?!\?)/i,
  /3-?A/,
  /economia/i,
  /whatsapp/i,
];

test("página completa, SEO, palavra-chave e links internos", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/filtro de vapor culinário/i);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText(/filtro de vapor\s*culinário/i);
  await expect(page.locator("#solucoes")).toHaveCount(1);
  await expect(page.locator("#cotacao")).toHaveCount(1);
  await expect(page.locator(".solution-card")).toHaveCount(3);
  await expect(page.locator(".spec-table tbody tr")).toHaveCount(9);
  const badAnchors = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute("href")!)
        .filter((href) => !document.getElementById(href.slice(1))),
    );
  expect(badAnchors).toEqual([]);
  expect(
    await page
      .locator('script[type="application/ld+json"]')
      .evaluate((el) => JSON.parse(el.textContent || "{}")["@graph"].length),
  ).toBe(2);
  expect(
    await page.locator('link[rel="canonical"]').getAttribute("href"),
  ).toMatch(/^https:\/\//);
  await expect(page.locator(".cookie-banner")).toBeHidden();
  expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
  expect(errors).toEqual([]);
});

test("sem claims proibidos, telefone ou WhatsApp na página", async ({ page }) => {
  await page.goto("/");
  const text = await page.locator("body").innerText();
  for (const pattern of forbidden) expect(text).not.toMatch(pattern);
  expect(await page.locator('a[href^="tel:"], a[href*="wa.me"]').count()).toBe(0);
  await expect(page.locator('[data-shortcode="formulario-cotacao"]')).toHaveCount(1);
});

test("FAQ e navegação móvel funcionam com teclado", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(page.locator("#mobile-nav")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-nav")).toBeHidden();
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await page.locator("#mobile-nav").getByRole("link", { name: "Elementos" }).click();
    await expect(page.locator("#mobile-nav")).toBeHidden();
    await expect(page).toHaveURL(/#solucoes$/);
  }
  const question = page.locator(".faq-list details").first();
  await question.locator("summary").click();
  await expect(question).toHaveAttribute("open", "");
  await expect(question.locator("p")).toBeVisible();
});

test("CTAs de cotação registram o clique sem dados pessoais", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    (window as any).__events = [];
    document.addEventListener("profiltro:conversion", (event: any) =>
      (window as any).__events.push(event.detail),
    );
  });
  await page.getByRole("link", { name: "Cotar elemento plissado" }).click();
  await expect(page).toHaveURL(/#cotacao$/);
  expect(await page.evaluate(() => (window as any).__events)).toContainEqual({
    event: "quote_cta_click",
    service: "plissado",
  });
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test("análise WCAG da página", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});

test("layout sem rolagem horizontal em telas compactas", async ({ page }) => {
  for (const width of [320, 375, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `overflow em ${width}px`,
    ).toBe(true);
  }
});
