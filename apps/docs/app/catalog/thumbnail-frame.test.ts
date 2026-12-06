import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ThumbnailFrame } from "./thumbnail-frame";

describe("ThumbnailFrame", () => {
  it("deixa a miniatura fora do Tab e do leitor de tela (inert e aria-hidden)", () => {
    const html = renderToStaticMarkup(
      createElement(ThumbnailFrame, null, createElement("button", null, "Aprovar pedido")),
    );
    const frame = /^<div[^>]*>/.exec(html)?.[0] ?? "";
    expect(frame).toContain("inert");
    expect(frame).toContain('aria-hidden="true"');
    // O conteúdo segue no HTML pré-renderizado: a miniatura aparece no 1º quadro.
    expect(html).toContain("<button>Aprovar pedido</button>");
  });
});
