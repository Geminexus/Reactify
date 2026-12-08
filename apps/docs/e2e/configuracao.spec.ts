import { expect, test } from "./fixtures";

// Jornada: a configuração do kit em tempo de execução. Os exemplos da página
// moram em iframes; o tamanho gravado vale para a página inteira.
const page_ = "recursos/configuracao/";

test("tamanho escolhido sobrevive ao recarregar sem salto", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(page_);
  const example = page.getByTitle("Tema, tamanho e densidade, na largura Desktop").contentFrame();
  await example.getByRole("button", { name: "Maior", exact: true }).click();
  await expect(example.locator("html")).toHaveAttribute("data-size", "large");

  // O valor lido no `DOMContentLoaded` é o que o script do `<head>` deixou:
  // o React ainda não hidratou, então uma troca tardia apareceria como salto.
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      if (window.top === window) {
        (window as unknown as { __sizeAtLoad: string }).__sizeAtLoad =
          document.documentElement.dataset.size ?? "";
      }
    });
  });
  await page.reload();
  const atLoad = await page.evaluate(
    () => (window as unknown as { __sizeAtLoad: string }).__sizeAtLoad,
  );
  expect(atLoad).toBe("large");
});

test("x-large em 390 não cria rolagem lateral", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("kit-size", "x-large"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(page_);
  await expect(page.locator("html")).toHaveAttribute("data-size", "x-large");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("marca do cliente troca a cor primária", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(page_);
  const example = page.getByTitle("Marca do cliente, na largura Desktop").contentFrame();
  const brand = () =>
    example.locator("html").evaluate((html) => getComputedStyle(html).getPropertyValue("--brand"));
  const before = await brand();
  await example.getByRole("button", { name: "Mercado Boa Safra" }).click();
  await expect.poll(brand).not.toBe(before);
  expect((await brand()).trim()).toBe("#15803d");
});
