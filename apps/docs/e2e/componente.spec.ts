import { expect, test } from "./fixtures";

// Jornada: a página de componente (o Button), no desktop e no celular.

test("playground reage, código copiado importa do pacote, Celular e API", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("componentes/button/");

  // Uso: a opção muda o componente ao vivo e o código embaixo.
  const live = page
    .getByRole("group", { name: "Componente ao vivo" })
    .getByRole("button", { name: "Aprovar pedido" });
  await expect(live).toHaveAttribute("data-variant", "flat");
  await page.getByRole("group", { name: "variant" }).getByRole("button", { name: "tonal" }).click();
  await expect(live).toHaveAttribute("data-variant", "tonal");
  await expect(page.getByRole("group", { name: "Código" })).toContainText('variant="tonal"');

  // O código copiado de um exemplo importa do pacote publicado.
  const orderActions = page.getByRole("toolbar", { name: "Exemplo: Ações do pedido" });
  await orderActions.getByRole("button", { name: "Copiar código" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('from "@geminexus/reactify"');
  expect(copied).not.toMatch(/from "(\.\.\/|@geminexus\/reactify\/)/);

  // Celular: o exemplo vai para um `iframe` de 390, com o layout do celular
  // (a principal por cima e os dois botões na largura toda).
  const footer = page.getByRole("toolbar", { name: "Exemplo: Rodapé no celular" });
  await footer.getByRole("button", { name: "Celular, 390" }).click();
  const frameElement = page.getByTitle("Rodapé no celular, na largura Celular");
  const frame = frameElement.contentFrame();
  await expect(frame.getByRole("button", { name: "Confirmar coleta" })).toBeVisible();
  expect(await frameElement.evaluate((el) => (el as HTMLIFrameElement).clientWidth)).toBe(390);
  const confirm = await frame.getByRole("button", { name: "Confirmar coleta" }).boundingBox();
  const reschedule = await frame.getByRole("button", { name: "Reagendar" }).boundingBox();
  expect(confirm && reschedule).toBeTruthy();
  expect(confirm!.y).toBeLessThan(reschedule!.y);
  expect(confirm!.width).toBe(reschedule!.width);

  // API: o link da seção (o nome e o resumo da peça) leva à página de API,
  // com a tabela de props.
  await page
    .getByRole("main")
    .getByRole("link", { name: /^Button\s+\S/ })
    .click();
  await expect(page).toHaveURL(/\/Reactify\/api\/Button\/?$/);
  await expect(page.getByRole("cell", { name: "variant", exact: true })).toBeVisible();

  // O tipo do kit na tabela é um link: o mouse mostra a definição numa
  // prévia, e o link abre a página do tipo, com a definição inteira.
  const kitVariant = page.getByRole("table").getByRole("link", { name: "KitVariant" });
  await kitVariant.hover();
  await expect(page.locator('[data-slot="tooltip"]')).toContainText('"tonal"');
  await kitVariant.click();
  await expect(page).toHaveURL(/\/Reactify\/api\/tipos\/KitVariant\/?$/);
  await expect(page.getByRole("group", { name: "Definição" })).toContainText(
    'type KitVariant = "flat" | "tonal" | "outlined" | "text" | "plain" | "solo";',
  );
});

// O tema do exemplo fica no exemplo: com o site no escuro, o exemplo no claro
// vai para um `iframe` claro (os portais dele também), e o site segue escuro,
// inclusive depois de recarregar (o `iframe` não grava o tema do site).
test("tema do exemplo isolado do tema do site", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("componentes/button/");
  const html = page.locator("html");
  await page.getByRole("button", { name: "Alternar tema claro e escuro" }).click();
  await expect(html).toHaveClass(/\bdark\b/);
  const stored = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
  const before = await stored();

  const orderActions = page.getByRole("toolbar", { name: "Exemplo: Ações do pedido" });
  await orderActions.getByRole("button", { name: "Ver este exemplo no claro" }).click();
  const frame = page.getByTitle("Ações do pedido, na largura Desktop").contentFrame();
  await frame.locator("html[data-hydrated]").waitFor({ state: "attached" });
  await expect(frame.locator("html")).toHaveClass(/\blight\b/);
  await expect(frame.locator("html")).not.toHaveClass(/\bdark\b/);
  // O menu (portal no `<body>`) abre dentro do `iframe`, no tema dele.
  await frame.getByRole("button", { name: /^Mais ações do pedido/ }).click();
  await expect(frame.getByRole("menuitem", { name: "Duplicar pedido" })).toBeVisible();
  await expect(html).toHaveClass(/\bdark\b/);
  expect(await stored()).toBe(before);

  // "Abrir em nova aba" leva ao exemplo sozinho, no tema escolhido nele.
  const open = orderActions.getByRole("link", { name: "Abrir em nova aba" });
  await expect(open).toHaveAttribute("target", "_blank");
  await expect(open).toHaveAttribute("href", /\/Reactify\/_exemplo\/[^/]+\/\?tema=light&/);
  const [tab] = await Promise.all([page.waitForEvent("popup"), open.click()]);
  await tab.locator("html[data-hydrated]").waitFor({ state: "attached" });
  await expect(tab.locator("html")).toHaveClass(/\blight\b/);
  await expect(tab.getByRole("button", { name: /^Mais ações do pedido/ })).toBeVisible();
  await tab.close();

  await page.reload();
  await expect(html).toHaveClass(/\bdark\b/);
});

// As larguras somem abaixo de `md`: a barra do exemplo segue com uma parada
// de Tab, num botão à vista, mesmo quando a da vez era uma largura.
test("celular: a barra do exemplo fica com uma parada de Tab à vista", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("componentes/button/");
  const toolbar = page.getByRole("toolbar", { name: "Exemplo: Rodapé no celular" });
  const stop = toolbar.locator('[tabindex="0"]');
  // Hidratada, a barra tem uma parada só.
  await expect(stop).toHaveCount(1);
  await toolbar.getByRole("button", { name: "Tablet, 820" }).focus();
  await expect(stop).toHaveAccessibleName("Tablet, 820");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(toolbar.getByRole("button", { name: "Tablet, 820" })).toBeHidden();
  await expect(stop).toHaveCount(1);
  await expect(stop).toBeVisible();

  // A seta anda entre os botões à vista e leva a parada junto.
  const nameOf = () => stop.evaluate((el) => el.getAttribute("aria-label") ?? el.textContent);
  await stop.focus();
  const first = await nameOf();
  await page.keyboard.press("ArrowRight");
  await expect(stop).toHaveCount(1);
  await expect(stop).toBeFocused();
  await expect(stop).toBeVisible();
  const second = await nameOf();
  expect(second).not.toBe(first);

  // Tab sai da barra; Shift+Tab volta ao mesmo botão.
  await page.keyboard.press("Tab");
  expect(await toolbar.evaluate((bar) => bar.contains(document.activeElement))).toBe(false);
  await page.keyboard.press("Shift+Tab");
  await expect(stop).toBeFocused();
  expect(await nameOf()).toBe(second);
});
