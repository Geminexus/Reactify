import { expect, test } from "./fixtures";

// Jornada: a densidade global no `<html>`. O jsdom não resolve a cascata, então
// aqui o navegador real confere a ordem das regras de `density.css`:
// `data-kit-density` vence o padrão do `:root`, e `data-density` (a preferência
// da pessoa) vence `data-kit-density`.
const read = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    const get = (name: string) => style.getPropertyValue(name).trim();
    return {
      field: get("--density-field-height"),
      row: get("--density-row-padding-y"),
      defaultRow: get("--density-default-row-padding-y"),
      compactRow: get("--density-compact-row-padding-y"),
      default: get("--density-default-field-height"),
      comfortable: get("--density-comfortable-field-height"),
      compact: get("--density-compact-field-height"),
    };
  });

async function prepare(page: import("@playwright/test").Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("comecar/instalacao/");
  await page.evaluate(() => {
    const html = document.documentElement;
    for (const name of html.getAttributeNames()) {
      if (name.startsWith("data-density") || name.startsWith("data-kit-density")) {
        html.removeAttribute(name);
      }
    }
  });
}

test("data-kit-density vence o padrão e data-density vence data-kit-density", async ({ page }) => {
  await prepare(page, 1440);
  const before = await read(page);
  expect(before.field).toBe(before.default);
  expect(before.compact).not.toBe(before.default);

  await page.evaluate(() => document.documentElement.setAttribute("data-kit-density", "compact"));
  const compact = await read(page);
  expect(compact.field).toBe(compact.compact);

  await page.evaluate(() => document.documentElement.setAttribute("data-density", "comfortable"));
  const preference = await read(page);
  expect(preference.field).toBe(preference.comfortable);
});

test("data-kit-density-md vale a partir do md", async ({ page }) => {
  await prepare(page, 1440);
  await page.evaluate(() => {
    const html = document.documentElement;
    html.setAttribute("data-kit-density", "default");
    html.setAttribute("data-kit-density-md", "compact");
  });
  const wide = await read(page);
  expect(wide.field).toBe(wide.compact);
  expect(wide.row).toBe(wide.compactRow);

  await page.setViewportSize({ width: 390, height: 844 });
  const narrow = await read(page);
  expect(narrow.field).toBe(narrow.default);
  // No celular, a altura do campo é igual nas duas densidades: a linha discrimina.
  expect(narrow.compactRow).not.toBe(narrow.defaultRow);
  expect(narrow.row).toBe(narrow.defaultRow);
});
