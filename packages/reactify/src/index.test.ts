import { describe, expect, it } from "vitest";

// Import estático: carregar o kit inteiro pela raiz conta na coleta do arquivo,
// não no tempo de cada teste.
import * as root from "./index";
import * as actionMenu from "./components/actions/action-menu/action-menu";
import * as nav from "./components/shell/nav/nav";

describe("ponto de entrada do pacote", () => {
  it("expõe componentes, helpers e setup pela raiz", () => {
    for (const name of [
      "Button",
      "DataTable",
      "FormBuilder",
      "FormSections",
      "KitProvider",
      "useFormat",
      "findActiveNavId",
      "useControllableState",
      "useDisplay",
      "themeScript",
    ]) {
      expect(root, name).toHaveProperty(name);
    }
  });

  it("no conflito de nome, `disabledReason` da raiz é o das ações", () => {
    expect(root.disabledReason).toBe(actionMenu.disabledReason);
    expect(root.disabledReason).not.toBe(nav.disabledReason);
  });

  it("não expõe os blocos do Storybook nem os primitivos", () => {
    expect(root).not.toHaveProperty("ThemedDocsContainer");
    // O `Badge` só existe como primitivo: pela raiz, ele não aparece.
    expect(root).not.toHaveProperty("Badge");
  });

  it("não expõe os utilitários internos da seção repetível", () => {
    for (const name of ["cloneValue", "withItemKeys", "buildRepeatItem"]) {
      expect(root, name).not.toHaveProperty(name);
    }
  });
});
