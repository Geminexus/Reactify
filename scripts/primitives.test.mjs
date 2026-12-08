// O miolo do `primitives.mjs` (gerar as cópias e o relatório do `check`), com
// a CLI e o formatador falsos: sem rede. Roda com o test runner do Node, em
// container: `node --test scripts/primitives.test.mjs` (ou `make test:scripts`).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkReport, generateCopies, syncTargets } from "./primitives.mjs";

/** A saída de `shadcn add --dry-run --view <path>` para um arquivo. */
function fakeView(path, content) {
  const lines = content.replace(/\n$/, "").split("\n");
  return [
    "┌ shadcn add x (dry run)",
    "│",
    `├ ${path} (create) ${lines.length} lines`,
    "│ ┌──────",
    ...lines.map((line) => `│ │ ${line}`),
    "│ └──────",
    "│",
    "└ Run without --dry-run to apply.",
  ].join("\n");
}

const identity = async (content) => content;

describe("generateCopies", () => {
  it("devolve a cópia reescrita de cada nome", async () => {
    const runCli = (args) =>
      fakeView(args.at(-1), 'import { cn } from "cn"\nexport const a = 1\n');
    const copies = await generateCopies(["kbd"], { runCli, format: identity });
    assert.equal(copies.get("kbd"), 'import { cn } from "../../lib/utils"\nexport const a = 1\n');
  });

  it("pede à CLI só o arquivo do item, em modo de leitura", async () => {
    const calls = [];
    const runCli = (args) => {
      calls.push(args);
      return fakeView(args.at(-1), "x\n");
    };
    await generateCopies(["kbd"], { runCli, format: identity });
    assert.deepEqual(calls, [["add", "kbd", "--dry-run", "--view", "src/components/ui/kbd.tsx"]]);
  });

  it("formata com o caminho final da cópia", async () => {
    const seen = [];
    const format = async (content, filepath) => {
      seen.push(filepath);
      return content;
    };
    await generateCopies(["kbd"], { runCli: (args) => fakeView(args.at(-1), "x\n"), format });
    assert.match(seen[0], /packages\/reactify\/src\/vendor\/shadcn\/kbd\.tsx$/);
  });

  it("falha inteiro se um item falha (nada a gravar)", async () => {
    const runCli = (args) => {
      if (args.includes("toggle")) throw new Error("rede");
      return fakeView(args.at(-1), "x\n");
    };
    await assert.rejects(
      generateCopies(["kbd", "toggle"], { runCli, format: identity }),
      /toggle: rede/,
    );
  });

  it("falha quando a CLI não mostra o arquivo do item", async () => {
    const runCli = () => fakeView("src/components/ui/outro.tsx", "x\n");
    await assert.rejects(
      generateCopies(["kbd"], { runCli, format: identity }),
      /kbd: .*src\/components\/ui\/kbd\.tsx/,
    );
  });
});

describe("syncTargets", () => {
  const registry = {
    primitives: {
      card: { status: "converted" },
      select: { status: "legacy" },
      calendar: { status: "owned" },
      novo: { status: "kit" },
    },
  };

  it("sem nomes, usa os converted", () => {
    assert.deepEqual(syncTargets(registry, []), ["card"]);
  });

  it("aceita converted, legacy e nome novo", () => {
    assert.deepEqual(syncTargets(registry, ["card", "select", "outro"]), ["card", "select", "outro"]);
  });

  it("recusa owned e kit, dizendo por quê", () => {
    assert.throws(() => syncTargets(registry, ["calendar"]), /calendar.*owned.*fora do sync/);
    assert.throws(() => syncTargets(registry, ["novo"]), /novo.*kit.*sem item no shadcn/);
  });
});

describe("checkReport", () => {
  const registry = {
    shadcn: {},
    primitives: {
      kbd: { status: "converted" },
      card: { status: "converted" },
      "scroll-area": { status: "converted", remounted: ["ScrollArea"] },
      select: { status: "legacy" },
      calendar: { status: "owned" },
      novo: { status: "kit" },
    },
  };

  it("diz sem mudança, mudou (visual), mudou (estrutura) e conferir remontada", () => {
    const vendor = new Map([
      ["kbd", "a\n"],
      ["card", '"rounded-md"\n'],
      ["scroll-area", "x\n"],
    ]);
    const current = new Map([
      ["kbd", "a\n"],
      ["card", '"rounded-lg"\n'],
      ["scroll-area", "y\n"],
    ]);
    const lines = checkReport({ registry, current, vendor }).join("\n");
    assert.match(lines, /kbd: sem mudança/);
    assert.match(lines, /card: mudou \(visual: pede o sim do dono\)/);
    assert.match(lines, /scroll-area: mudou \(estrutura\/comportamento\)\n\s+conferir: .*ScrollArea/);
    assert.match(lines, /legados: 1/);
    assert.match(lines, /próprios: 1/);
    assert.match(lines, /make primitives:sync NAMES="card scroll-area"/);
  });

  it("sem mudança não sugere sync", () => {
    const same = new Map([
      ["kbd", "a\n"],
      ["card", "b\n"],
      ["scroll-area", "c\n"],
    ]);
    const lines = checkReport({ registry, current: same, vendor: same }).join("\n");
    assert.doesNotMatch(lines, /primitives:sync/);
    assert.doesNotMatch(lines, /conferir/);
  });
});
