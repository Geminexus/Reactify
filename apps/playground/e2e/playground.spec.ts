import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("o botão primário tem fundo do tema", async ({ page }) => {
  const button = page.getByRole("button", { name: "Criar pedido" });
  const background = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).not.toBe("rgba(0, 0, 0, 0)");
});

test("o card tem raio", async ({ page }) => {
  const card = page.getByRole("region", { name: "Novo pedido" });
  const radius = await card.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  expect(radius).not.toBe("0px");
});

test("a regra do kit mostra a mensagem do kit", async ({ page }) => {
  await page.getByLabel("CPF").fill("52998224724");
  await page.getByRole("button", { name: "Criar pedido" }).click();
  await expect(page.getByLabel("CPF")).toHaveAccessibleDescription("Digite um CPF válido.");
});

test("applyMask formata no consumidor", async ({ page }) => {
  await expect(page.getByText("529.982.247-25")).toBeVisible();
});
