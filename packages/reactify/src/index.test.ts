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
    // O `Spinner` só existe como primitivo: pela raiz, ele não aparece. (O
    // `Badge` da raiz é a peça do kit, o selo sobreposto; o primitivo de
    // mesmo nome segue só em `./primitives`.)
    expect(root).not.toHaveProperty("Spinner");
  });

  it("não expõe os utilitários internos da seção repetível", () => {
    for (const name of ["cloneValue", "withItemKeys", "buildRepeatItem"]) {
      expect(root, name).not.toHaveProperty(name);
    }
  });

  it("não expõe as tabelas flex nem os hooks internos dos padrões", () => {
    for (const name of [
      "useFlexGap",
      "flexAlignTables",
      "flexJustifyTables",
      "classStateComponents",
      "useHideFromDefaults",
    ]) {
      expect(root, name).not.toHaveProperty(name);
    }
    // O que já era público pela `row` continua lá.
    for (const name of ["alignClasses", "justifyClasses", "gapStyle"]) {
      expect(root, name).toHaveProperty(name);
    }
  });
});
