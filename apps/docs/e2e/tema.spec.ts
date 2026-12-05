import { expect, test } from "./fixtures";

// Jornada: trocar o tema. A escolha vale para a página inteira e continua
// depois de recarregar (o script do `<head>` a aplica antes de hidratar).
test("alterna claro e escuro e mantém a escolha ao recarregar", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("estilos/cor/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/\bdark\b/);
  const lightBackground = await page
    .locator("body")
    .evaluate((body) => getComputedStyle(body).backgroundColor);

  await page.getByRole("button", { name: "Alternar tema claro e escuro" }).click();
  await expect(html).toHaveClass(/\bdark\b/);
  await expect
    .poll(() => page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor))
    .not.toBe(lightBackground);

  await page.reload();
  await expect(html).toHaveClass(/\bdark\b/);

  await page.getByRole("button", { name: "Alternar tema claro e escuro" }).click();
  await expect(html).not.toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(html).not.toHaveClass(/\bdark\b/);
});
