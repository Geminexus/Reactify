import { describe, expect, it } from "vitest";

import { docBlocks } from "./doc-blocks";

describe("docBlocks", () => {
  it("separa parágrafos pela linha em branco e junta as linhas quebradas", () => {
    expect(docBlocks("Primeira linha\ncontinua.\n\nSegundo.")).toEqual([
      { kind: "paragraph", text: "Primeira linha continua." },
      { kind: "paragraph", text: "Segundo." },
    ]);
  });

  it("faz lista dos itens `- `, com a continuação no item, depois do texto de abertura", () => {
    expect(
      docBlocks(
        "Estilo da superfície.\n- `flat`: fundo sólido,\n  texto próprio.\n- `tonal`: suave.",
      ),
    ).toEqual([
      { kind: "paragraph", text: "Estilo da superfície." },
      { kind: "list", items: ["`flat`: fundo sólido, texto próprio.", "`tonal`: suave."] },
    ]);
  });
});
