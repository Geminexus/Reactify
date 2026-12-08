import { expect, test } from "./fixtures";

// Jornada: a escala da UI. O texto do corpo (`text-body`, 15px) sobe para 16px
// abaixo de `md` e volta a 15px daí em diante; o degrau `x-large` da pessoa
// multiplica por cima sem mover o breakpoint.
const bodyFontSize = (page: import("@playwright/test").Page) =>
  page
    .locator("main p.text-body")
    .first()
    .evaluate((paragraph) => Number.parseFloat(getComputedStyle(paragraph).fontSize));

test("texto do corpo é 16px em 390 e 15px em 1440", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("comecar/instalacao/");
  expect(await bodyFontSize(page)).toBeCloseTo(16, 1);

  await page.setViewportSize({ width: 1440, height: 900 });
  expect(await bodyFontSize(page)).toBeCloseTo(15, 1);
});

test("o tamanho x-large não move o breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("comecar/instalacao/");
  await page.evaluate(() => {
    document.documentElement.dataset.size = "x-large";
  });

  expect(await page.evaluate(() => matchMedia("(min-width: 48rem)").matches)).toBe(true);
  expect(await bodyFontSize(page)).toBeCloseTo(18.75, 1);
});
