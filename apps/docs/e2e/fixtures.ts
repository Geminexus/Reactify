import { expect, test as base } from "@playwright/test";

/**
 * O `test` das jornadas:
 *
 * - `page.goto` e `page.reload` só voltam depois de a casca hidratar
 *   (`data-hydrated` no `<html>`): o HTML pré-renderizado mostra os botões
 *   antes de eles responderem, e um clique cedo demais se perderia;
 * - toda página aberta junta os erros do console e as exceções sem
 *   tratamento (hidratação que não bate, módulo que não carrega), e a jornada
 *   reprova se houver algum no fim.
 */
export const test = base.extend<{ pageErrors: string[] }>({
  // `provide` é o `use` dos exemplos do Playwright: o nome `use` cai na regra
  // de hooks do React do lint.
  page: async ({ page }, provide) => {
    const hydrated = () => page.locator("html[data-hydrated]").waitFor({ state: "attached" });
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = async (...args) => {
      const response = await goto(...args);
      await hydrated();
      return response;
    };
    page.reload = async (...args) => {
      const response = await reload(...args);
      await hydrated();
      return response;
    };
    await provide(page);
  },
  pageErrors: [
    async ({ page }, provide) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await provide(errors);
      expect(errors, "erros no console ou exceções na página").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
export type { Page } from "@playwright/test";
