import { expect, test } from "./fixtures";

// Jornada: navegar pela casca da doc, no desktop e no celular, e cair numa
// página que não existe.

test("desktop: menu lateral, sumário e anterior/próxima", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("conceitos/customizacao/");

  // O grupo da página aberta vem aberto; o de outra seção abre no clique.
  const docNav = page.getByRole("navigation", { name: "Navegação da doc" });
  await docNav.getByRole("button", { name: "Começar" }).click();
  await docNav.getByRole("link", { name: "Instalação" }).click();
  await expect(page).toHaveURL(/\/Reactify\/comecar\/instalacao\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Instalação" })).toBeVisible();

  await page
    .getByRole("navigation", { name: "Nesta página" })
    .getByRole("link", { name: "Monte o provider" })
    .click();
  await expect(page).toHaveURL(/#monte-o-provider$/);
  await expect(page.getByRole("heading", { level: 2, name: "Monte o provider" })).toBeInViewport();

  const pager = page.getByRole("navigation", { name: "Página anterior e próxima" });
  await pager.getByRole("link", { name: /Próxima/ }).click();
  await expect(page).toHaveURL(/\/Reactify\/conceitos\/customizacao\/?$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Customização em camadas" }),
  ).toBeVisible();
  await pager.getByRole("link", { name: /Anterior/ }).click();
  await expect(page).toHaveURL(/\/Reactify\/comecar\/instalacao\/?$/);
});

test("celular: o menu abre pela barra do topo e leva à página", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("comecar/instalacao/");
  const docNav = page.getByRole("navigation", { name: "Navegação da doc" });
  await expect(docNav).toBeHidden();

  await page.getByRole("button", { name: "Abrir menu" }).click();
  await docNav.getByRole("button", { name: "Estilos" }).click();
  await docNav.getByRole("link", { name: "Cor" }).click();
  await expect(page).toHaveURL(/\/Reactify\/estilos\/cor\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Cor" })).toBeVisible();
  // O menu fecha ao navegar, e o sumário fica no painel recolhido do topo.
  await expect(docNav).toBeHidden();
  await page.getByRole("button", { name: "Nesta página" }).click();
  await expect(page.getByRole("navigation", { name: "Nesta página" })).toBeVisible();
});

// Em "Todos os componentes", cada cartão é uma parada de Tab; a miniatura é
// `inert`, e nada dentro dela recebe o foco.
test("todos os componentes: o Tab passa só pelos cartões", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("componentes/");
  // Seletor por marcação, não por papel: a conferência precisa de `closest("[inert]")`.
  const cardSelector = "section[aria-labelledby^='catalogo-'] li > a";
  const cards = page.locator(cardSelector);
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);

  await cards.first().focus();
  for (let step = 0; step < count; step++) {
    const focused = await page.evaluate((selector) => {
      const element = document.activeElement;
      return {
        insideInert: element?.closest("[inert]") !== null,
        card: element !== null && element.closest(selector) === element,
      };
    }, cardSelector);
    expect(focused, `parada ${step + 1} de ${count}`).toEqual({ insideInert: false, card: true });
    await page.keyboard.press("Tab");
  }
});

// O `404.html` é o que o Pages serve a todo endereço sem arquivo: o site
// abre nele, na base, a página "não encontrada" com a volta ao início.
test("endereço sem página mostra o não encontrado do site", async ({ page }) => {
  await page.goto("404.html");
  await expect(
    page.getByRole("heading", { level: 1, name: "Página não encontrada" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Voltar ao início" }).click();
  await expect(page).toHaveURL(/\/Reactify\/$/);
});
