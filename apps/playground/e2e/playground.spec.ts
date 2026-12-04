import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

// Mede um estilo computado de uma sonda que usa o token do tema direto, para
// comparar com o do componente: igualdade exata, não "qualquer valor".
async function probe(
  page: Page,
  style: string,
  property: "backgroundColor" | "borderTopLeftRadius",
) {
  return page.evaluate(
    ([css, prop]) => {
      const el = document.createElement("div");
      el.style.cssText = css;
      document.body.append(el);
      const value = getComputedStyle(el)[prop as "backgroundColor"];
      el.remove();
      return value;
    },
    [style, property],
  );
}

test("o botão primário tem fundo do tema", async ({ page }) => {
  const button = page.getByRole("button", { name: "Criar pedido" });
  const background = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
  const expected = await probe(page, "background-color: var(--color-primary)", "backgroundColor");
  expect(expected).not.toBe("rgba(0, 0, 0, 0)");
  expect(background).toBe(expected);
});

test("o card tem raio", async ({ page }) => {
  const card = page.getByRole("region", { name: "Novo pedido" });
  const radius = await card.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  const expected = await probe(page, "border-radius: var(--radius-xl)", "borderTopLeftRadius");
  expect(expected).toBe("16px");
  expect(radius).toBe(expected);
});

test("a regra do kit mostra a mensagem do kit", async ({ page }) => {
  await page.getByLabel("CPF").fill("52998224724");
  await page.getByRole("button", { name: "Criar pedido" }).click();
  await expect(page.getByLabel("CPF")).toHaveAccessibleDescription("Digite um CPF válido.");
});

test("applyMask formata no consumidor", async ({ page }) => {
  await expect(page.getByText("529.982.247-25")).toBeVisible();
});
