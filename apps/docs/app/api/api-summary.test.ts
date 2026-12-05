import { describe, expect, it } from "vitest";

import { apiSummary, type ApiDoc } from "./api-doc";

const doc = (fields: Partial<ApiDoc>): ApiDoc => ({
  name: "Chip",
  description: "",
  import: "@geminexus/reactify",
  props: [],
  events: [],
  slots: [],
  parts: [],
  inherits: [],
  ...fields,
});

describe("apiSummary", () => {
  it("leva só a primeira frase da descrição, numa linha", () => {
    const summary = apiSummary(
      doc({
        description:
          "Rótulo curto num tom: estado,\nfiltro. Com `onClose`, fecha.\n\nOutro parágrafo.",
      }),
    );
    expect(summary.description).toBe("Rótulo curto num tom: estado, filtro.");
  });

  it("lê os padrões que são JSON e deixa fora o literal de JS", () => {
    const summary = apiSummary(
      doc({
        props: [
          { name: "variant", type: "", default: '"tonal"', description: "", required: false },
          { name: "max", type: "", default: "3", description: "", required: false },
          { name: "items", type: "", default: "[] as Item[]", description: "", required: false },
          { name: "label", type: "", description: "", required: true },
        ],
      }),
    );
    expect(summary.defaults).toEqual({ variant: "tonal", max: 3 });
  });

  it("deixa a descrição vazia quando a peça não tem TSDoc", () => {
    expect(apiSummary(doc({})).description).toBe("");
  });
});
