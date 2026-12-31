import * as kit from "@geminexus/reactify";
import { describe, expect, it } from "vitest";

import { partsByKey } from "./parts";

describe("partsByKey", () => {
  it("cobre toda lista de partes que a raiz do kit exporta", () => {
    const listed = new Set<unknown>(Object.values(partsByKey).map((entry) => entry.parts));
    const orphans = Object.entries(kit)
      // A lista vazia é de peça só de raiz (`textParts`): a linha dela leva `parts: null`.
      .filter(([name, value]) => name.endsWith("Parts") && Array.isArray(value) && value.length > 0)
      .filter(([, value]) => !listed.has(value))
      .map(([name]) => name);
    expect(orphans).toEqual([]);
  });
});
