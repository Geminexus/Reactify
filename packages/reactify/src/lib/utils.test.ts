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
});
