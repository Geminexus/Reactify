import { expect, test } from "./fixtures";

// Jornada: buscar. O índice do Pagefind é o do build; a paleta abre pelo
// botão e pelo atalho.
test("acha o Button e abre a página dele", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Buscar na doc" }).click();
  const palette = page.getByRole("dialog", { name: "Buscar na doc" });
  await palette.getByRole("combobox").fill("Button");

  const result = palette.getByRole("option", { name: /^Button\b/ }).first();
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(/\/Reactify\/componentes\/button\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Button" })).toBeVisible();
});

// O campo não tem página própria: a busca pelo nome leva à página da família,
// onde ele é uma das peças.
test("acha o AutocompleteField na página dos campos de escolha", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Buscar na doc" }).click();
  const palette = page.getByRole("dialog", { name: "Buscar na doc" });
  await palette.getByRole("combobox").fill("AutocompleteField");

  const result = palette.getByRole("option", { name: /^Campos de escolha\b/ }).first();
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(/\/Reactify\/componentes\/campos-de-escolha\/?$/);
  await expect(page.getByRole("heading", { name: "AutocompleteField" })).toBeVisible();
});

// Em "Todos os componentes", o cartão do campo leva à seção dele na página da família.
test("o cartão do AutocompleteField leva à seção dele nos campos de escolha", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("componentes/");
  await page
    .getByRole("main")
    .getByRole("link", { name: /^AutocompleteField\b/ })
    .click();
  await expect(page).toHaveURL(/\/Reactify\/componentes\/campos-de-escolha\/?#autocomplete-field$/);
  const heading = page.getByRole("heading", { name: "AutocompleteField" });
  await expect(heading).toBeInViewport();
  // O foco chega à seção, para o leitor de tela seguir dali.
  await expect(heading).toBeFocused();
});

test("sem resultado, avisa e oferece todos os componentes", async ({ page }) => {
  await page.goto("comecar/instalacao/");
  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Buscar na doc" });
  await palette.getByRole("combobox").fill("qwjkzzv");

  const empty = palette.getByRole("group", { name: "Nada encontrado" });
  await expect(empty.getByRole("option")).toHaveCount(1);
  // O total vai ao leitor de tela pela região de status, que segue fora do
  // `aria-hidden` que a paleta aberta põe no resto da página (o `getByRole`
  // não acha nó escondido).
  await expect(page.getByRole("status").filter({ hasText: "Nada encontrado para" })).toHaveText(
    "Nada encontrado para “qwjkzzv”",
  );
  await empty.getByRole("option", { name: "Todos os componentes" }).click();
  await expect(page).toHaveURL(/\/Reactify\/componentes\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Todos os componentes" })).toBeVisible();
});
