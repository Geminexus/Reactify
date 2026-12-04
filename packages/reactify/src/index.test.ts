import { describe, expect, it } from "vitest";

// Import estático: carregar o kit inteiro pela raiz conta na coleta do arquivo,
// não no tempo de cada teste.
import * as root from "./index";

describe("ponto de entrada do pacote", () => {
  it("expõe componentes, helpers e setup pela raiz", () => {
    for (const name of [
      "Button",
      "DataTable",
      "FormBuilder",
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

  it("não expõe os blocos do Storybook nem os primitivos", () => {
    expect(root).not.toHaveProperty("ThemedDocsContainer");
    // O `Badge` só existe como primitivo: pela raiz, ele não aparece.
    expect(root).not.toHaveProperty("Badge");
  });
});
