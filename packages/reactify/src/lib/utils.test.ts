import { describe, expect, it } from "vitest";

import { cn } from "./utils";

describe("cn do kit", () => {
  it("trata a escala tipográfica por papel como tamanho, sem apagar a cor do texto", () => {
    expect(cn("text-ui", "text-primary-foreground")).toBe("text-ui text-primary-foreground");
    expect(cn("text-body text-foreground", "text-destructive")).toBe("text-body text-destructive");
  });

  it("resolve o conflito entre dois papéis da escala ficando com o último", () => {
    expect(cn("text-ui", "text-title")).toBe("text-title");
    expect(cn("text-sm", "text-caption")).toBe("text-caption");
  });

  it("os papéis `label`, `count` e `code` entram no grupo do tamanho", () => {
    expect(cn("text-label", "text-ui")).toBe("text-ui");
    expect(cn("text-meta", "text-count")).toBe("text-count");
    expect(cn("text-count text-muted-foreground")).toBe("text-count text-muted-foreground");
    expect(cn("text-code", "text-primary")).toBe("text-code text-primary");
  });

  it("o tamanho arbitrário depois do papel `code` convive com ele (código em linha)", () => {
    expect(cn("text-code [font-size:0.875em]")).toBe("text-code [font-size:0.875em]");
  });
});

describe("cn do kit — contorno de foco", () => {
  it("o contorno sem estilo, na mesma variante, apaga o contorno de foco do kit, e vice-versa", () => {
    expect(cn("focus-visible:focus-outline-flush", "focus-visible:outline-none")).toBe(
      "focus-visible:outline-none",
    );
    expect(cn("focus-visible:outline-none", "focus-visible:focus-outline")).toBe(
      "focus-visible:focus-outline",
    );
  });

  it("variantes diferentes não se apagam", () => {
    expect(cn("outline-none", "focus-visible:focus-outline")).toBe(
      "outline-none focus-visible:focus-outline",
    );
  });

  it("as três formas do contorno de foco se substituem", () => {
    expect(cn("focus-visible:focus-outline", "focus-visible:focus-outline-inset")).toBe(
      "focus-visible:focus-outline-inset",
    );
  });
});
