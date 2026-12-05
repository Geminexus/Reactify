import { expect, test, type Page } from "./fixtures";

// O seletor de idioma é carregado sob demanda: o botão vem no HTML
// pré-renderizado e só responde quando o trecho dele hidrata, depois da
// casca. Clica de novo enquanto o menu não abre.
async function chooseLanguage(page: Page, trigger: string, language: string) {
  const button = page.getByRole("button", { name: trigger });
  const option = page.getByRole("menuitem", { name: language });
  await expect(async () => {
    if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
    await expect(option).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await option.click();
}

// Jornada: trocar o idioma. O build do e2e liga o idioma de teste `en`, sem
// conteúdo traduzido: o seletor aparece, leva à mesma página no outro idioma,
// que cai no pt-BR com o aviso, e volta.
test("troca para o idioma de teste, mostra o aviso de fallback e volta", async ({ page }) => {
  await page.goto("comecar/instalacao/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

  await chooseLanguage(page, "Idioma", "English");
  await expect(page).toHaveURL(/\/Reactify\/en\/comecar\/instalacao\/?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("This page has not been translated yet")).toBeVisible();
  // O conteúdo é o do pt-BR.
  await expect(page.getByRole("heading", { level: 1, name: "Instalação" })).toBeVisible();

  await chooseLanguage(page, "Language", "Português (Brasil)");
  await expect(page).toHaveURL(/\/Reactify\/comecar\/instalacao\/?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByText("This page has not been translated yet")).toHaveCount(0);
});

test("o endereço em /en sem tradução abre a página do pt-BR com o aviso", async ({ page }) => {
  await page.goto("en/componentes/button/");
  await expect(page.getByRole("heading", { level: 1, name: "Button" })).toBeVisible();
  await expect(page.getByText("This page has not been translated yet")).toBeVisible();
  // A interface segue o idioma pedido.
  await expect(page.getByRole("button", { name: "Language" })).toBeVisible();
});
