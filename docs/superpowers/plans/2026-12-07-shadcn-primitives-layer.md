# Camada de primitivos sobre o shadcn — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** os primitivos convertidos passam a reexportar uma cópia intocada do
shadcn, gerada por `make primitives:sync`, com os nossos ajustes numa camada
separada. `make primitives:check` mostra o que o shadcn mudou, e um registro
com guarda impede editar a cópia à mão.

**Architecture:** três camadas: `src/vendor/shadcn/<x>.tsx` (cópia da CLI,
interna), `src/primitives/<x>.tsx` (nossa camada, pública em
`./primitives`) e `src/components/...` (kit). Os scripts da raiz
(`scripts/primitives*.mjs`) geram a cópia pelo `shadcn add --dry-run --view`
num rascunho temporário fora do repo, sem instalar nada, e mantêm
`src/primitives/registry.json`. Um teste do pacote confere o registro contra
os arquivos.

**Tech Stack:** Node 24 (`node --test`), CLI `shadcn` 4.23.1 (devDependency do
pacote), prettier do repo, Vitest (`import.meta.glob` com `?raw`), React 19,
Base UI, `cva`, o `cn` do kit (`lib/utils`).

**Spec:** `docs/superpowers/specs/2026-12-07-shadcn-primitives-layer-design.md`

## Global Constraints

- Sem node, pnpm ou python no host. Tudo roda por `make` ou pela imagem
  `reactify-tools:$(id -u)-$(id -g)` (`docker run --rm -v "$PWD":/repo -w /repo …`).
- Identificadores, nomes de arquivo e chaves em inglês. Comentários, TSDoc e
  mensagens em pt-BR, com acento.
- O pacote só importa de si mesmo, por caminho relativo, e de pacotes npm. O
  `cn` vem de `lib/utils`, nunca de `"cn"`.
- A API dos componentes do kit e dos exports de `./primitives` não muda
  (nomes, props, tipos, comportamento). Nesta entrega, o visual também não.
- A CLI é a que o pacote declara (`packages/reactify/node_modules/.bin/shadcn`
  ou `node_modules/.bin/shadcn`, 4.23.1). Nada de `dlx` nem `@latest`.
- O `pnpm-lock.yaml` e o `node_modules` da raiz nunca mudam por causa do
  `sync` ou do `check`.
- `src/vendor/shadcn/` nunca se edita à mão.
- Testes seguem `docs/testing-policy.md`: sem teste de classe CSS, marcação ou
  snapshot. Scripts da raiz testados com `node --test`, sem rede.
- Commits em pt-BR, `tipo(escopo) descrição`, até 72 caracteres, sem
  atribuição; `git add` por caminho; nunca `--no-verify`.
- Status válidos no registro: `converted`, `legacy`, `owned`, `kit`.
- Formato do hash: `sha256-<64 hex minúsculos>` do conteúdo do arquivo como
  está no disco (UTF-8).
- Mensagem da guarda para cópia editada, literal: "não edite
  `src/vendor/shadcn/<x>.tsx`; ajuste em `src/primitives/<x>.tsx` pela
  escada, ou rode `make primitives:sync NAMES=<x>`".

## Review Focus

1. **Saída da CLI em formato inesperado** (bloco cortado, cabeçalho
   diferente): o `sync` precisa falhar sem gravar nada, e nunca gravar uma
   cópia truncada. Testes na Task 1 (`parseDryRunView`) e na Task 3
   (`generateCopies` não grava se um item falha).
2. **Item cujo arquivo importa outro primitivo** (`button-group` →
   `separator`): o import precisa apontar para a nossa camada
   (`../../primitives/separator`), mesmo que o outro seja legado. Teste na
   Task 1 (`rewriteImports`).
3. **Import de alias que o mapa não cobre** (`@/hooks/use-mobile`): falha com
   o nome do import, sem gravar. Teste na Task 1.
4. **Rodar o `sync` duas vezes** precisa dar arquivos e hashes idênticos
   (formatação determinística). Verificação na Task 4 (segundo `sync` sem
   diff).
5. **Edição à mão numa cópia, primitivo novo fora do registro, cópia órfã:**
   a guarda acusa cada caso com a mensagem certa, e o `check:fast` a roda
   quando o diff toca `src/vendor/` ou `src/primitives/`. Testes na Task 2,
   verificação do gatilho na Task 4.

---

### Task 1: Funções puras do sync

**Files:**
- Create: `scripts/primitives-lib.mjs`
- Test: `scripts/primitives-lib.test.mjs`

**Interfaces:**
- Produces:
  - `parseDryRunView(output: string): { path: string, content: string }[]`
  - `rewriteImports(source: string, item: string): string`
  - `hashContent(content: string): string`
  - `classifyChange(before: string, after: string): "none" | "visual" | "structure"`
  - `scratchProject(componentsJson: object): Record<string, string>`, com
    caminho relativo → conteúdo

O formato da saída de `shadcn add <x> --dry-run --view <caminho>`, medido na
4.23.1:

```
┌ shadcn add card (dry run)
│
├ src/components/ui/card.tsx (create) 103 lines
│ ┌──────────────────────────────────────────────
│ │ import * as React from "react"
│ │ …uma linha do arquivo por linha, prefixo "│ │ "…
│ └──────────────────────────────────────────────
│
└ Run without --dry-run to apply.
```

- [ ] **Step 1: Escrever os testes que falham** em `scripts/primitives-lib.test.mjs` (`node:test` + `node:assert/strict`, no padrão dos `scripts/*.test.mjs`):

```js
describe("parseDryRunView", () => {
  it("extrai caminho e conteúdo de cada bloco", () => {
    const out = [
      "┌ shadcn add kbd (dry run)", "│",
      "├ src/components/ui/kbd.tsx (create) 2 lines",
      "│ ┌──────", "│ │ import x from \"y\"", "│ │ ", "│ └──────", "│",
      "└ Run without --dry-run to apply.",
    ].join("\n");
    assert.deepEqual(parseDryRunView(out), [
      { path: "src/components/ui/kbd.tsx", content: 'import x from "y"\n\n' },
    ]);
  });
  it("lança erro quando o bloco tem menos linhas que o cabeçalho", () => {
    // cabeçalho diz 3 lines, bloco traz 2
    assert.throws(() => parseDryRunView(truncated), /esperava 3 linhas/);
  });
  it("lança erro quando não acha bloco nenhum", () => {
    assert.throws(() => parseDryRunView("└ nada"), /sem arquivo na saída/);
  });
});

describe("rewriteImports", () => {
  it('troca o cn do pacote "cn" pelo do kit', () => {
    assert.match(rewriteImports('import { cn } from "cn"\n', "kbd"),
      /from "\.\.\/\.\.\/lib\/utils"/);
  });
  it("aponta outro primitivo para a nossa camada", () => {
    assert.match(
      rewriteImports('import { Separator } from "@/components/ui/separator"\n', "button-group"),
      /from "\.\.\/\.\.\/primitives\/separator"/);
  });
  it("mantém pacote npm", () => {
    const src = 'import { Toggle } from "@base-ui/react/toggle"\n';
    assert.equal(rewriteImports(src, "toggle"), src);
  });
  it("lança erro com alias sem mapa, citando o item e o import", () => {
    assert.throws(() => rewriteImports('import { useIsMobile } from "@/hooks/use-mobile"\n', "sidebar"),
      /import sem mapa em sidebar: @\/hooks\/use-mobile/);
  });
});

describe("hashContent", () => {
  it("dá sha256 em hex com prefixo", () => {
    assert.equal(hashContent("abc"),
      "sha256-ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("classifyChange", () => {
  it("igual é none", () => assert.equal(classifyChange("a\n", "a\n"), "none"));
  it("linha de string de classe mudada é visual", () => {
    assert.equal(classifyChange('  "h-9 rounded-md px-2",\n', '  "h-9 rounded-lg px-2",\n'), "visual");
  });
  it("className mudado é visual", () => {
    assert.equal(classifyChange('<div className="a" />\n', '<div className="b" />\n'), "visual");
  });
  it("lógica sem classe é structure", () => {
    assert.equal(classifyChange("const open = false\n", "const open = true\n"), "structure");
  });
});

describe("scratchProject", () => {
  it("leva style, iconLibrary e baseColor do components.json do pacote, com aliases que resolvem", () => {
    const files = scratchProject({ style: "base-vega", iconLibrary: "lucide",
      tailwind: { baseColor: "neutral" }, aliases: { lib: "@geminexus/reactify/lib" } });
    const config = JSON.parse(files["components.json"]);
    assert.equal(config.style, "base-vega");
    assert.equal(config.iconLibrary, "lucide");
    assert.equal(config.tailwind.baseColor, "neutral");
    assert.equal(config.aliases.ui, "@/components/ui");
    assert.deepEqual(JSON.parse(files["tsconfig.json"]).compilerOptions.paths, { "@/*": ["./src/*"] });
    assert.ok(files["package.json"] && files[config.tailwind.css]);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `docker run --rm -v "$PWD":/repo -w /repo reactify-tools:$(id -u)-$(id -g) node --test scripts/primitives-lib.test.mjs`
Expected: FAIL (`primitives-lib.mjs` não existe)

- [ ] **Step 3: Implementar `scripts/primitives-lib.mjs`**, com um comentário de cabeçalho em pt-BR no estilo de `scripts/check-docs.mjs`:
  - `parseDryRunView` aceita linha de conteúdo `│ │ ` e também `│ │` sem espaço final (linha vazia). Confere a contagem com o `N lines` do cabeçalho.
  - `rewriteImports`:
    - `"cn"` → `"../../lib/utils"`;
    - `"@/components/ui/<x>"` → `"../../primitives/<x>"`;
    - qualquer outro `"@/…"` lança erro;
    - o resto passa sem mudança.
  - `classifyChange` compara as linhas como multiconjunto. É `visual` se alguma linha mudada contém `className`, `cn(`, `cva(` ou um literal de string com um token de cara Tailwind: palavra com hífen ou com variante `x:`, como `rounded-md`, `data-[x]:y`, `size-4`. Na dúvida, `visual`.
  - O `scratchProject` gera `package.json` mínimo, `tsconfig.json` com `paths`, `src/styles/app.css` (`@import "tailwindcss";`) e `components.json` com `rsc: false`, `tsx: true` e aliases `@/components`, `@/lib/utils`, `@/components/ui`, `@/lib`, `@/hooks`.

- [ ] **Step 4: Rodar e ver passar**

Run: o mesmo do Step 2.
Expected: PASS em todos

- [ ] **Step 5: Commit**

```bash
git add scripts/primitives-lib.mjs scripts/primitives-lib.test.mjs
git commit -m "feat(primitivos) funções do sync da cópia do shadcn"
```

---

### Task 2: Registro e guarda

**Files:**
- Create: `packages/reactify/src/primitives/registry.json`
- Create: `packages/reactify/src/test/primitives-registry.ts`
- Test: `packages/reactify/src/primitives/registry.test.ts`

**Interfaces:**
- Produces (em `src/test/primitives-registry.ts`, fora do `dist` pelo `tsconfig.build.json`):

```ts
export type PrimitiveStatus = "converted" | "legacy" | "owned" | "kit";
export interface PrimitiveEntry { status: PrimitiveStatus; hash?: string; remounted?: string[] }
export interface PrimitivesRegistry {
  shadcn: { cli: string; style: string; syncedAt: string | null };
  primitives: Record<string, PrimitiveEntry>;
}
/** Problemas do registro; vazio quando está em ordem. */
export function registryProblems(input: {
  registry: PrimitivesRegistry;
  primitiveNames: string[];              // de src/primitives/*.tsx, sem teste nem index
  vendorFiles: Record<string, string>;   // nome → conteúdo de src/vendor/shadcn/<nome>.tsx
}): string[];
```

- O registro inicial tem
  `{"shadcn": {"cli": "4.23.1", "style": "base-vega", "syncedAt": null}, "primitives": {…}}`,
  com os 51 nomes de `src/primitives/*.tsx` (sem `index.ts` nem testes), todos
  `{"status": "legacy"}`, em ordem alfabética.

- [ ] **Step 1: Escrever os testes que falham** em `registry.test.ts`, com uma parte sobre fixtures e uma sobre o repo real:

```ts
const legacy = (names: string[]) => Object.fromEntries(names.map((n) => [n, { status: "legacy" as const }]));
const base = { cli: "4.23.1", style: "base-vega", syncedAt: null };

it("acusa cópia editada à mão, com a mensagem que orienta", () => {
  const registry = { shadcn: base, primitives: { kbd: { status: "converted", hash: hashOf("original") } } };
  expect(registryProblems({ registry, primitiveNames: ["kbd"], vendorFiles: { kbd: "editado" } })).toEqual([
    "não edite `src/vendor/shadcn/kbd.tsx`; ajuste em `src/primitives/kbd.tsx` pela escada, ou rode `make primitives:sync NAMES=kbd`",
  ]);
});
it("acusa converted sem cópia", () => { /* espera a mensagem que cita `make primitives:sync NAMES=kbd` */ });
it("acusa primitivo fora do registro", () => { /* primitiveNames: ["novo"], registro vazio → mensagem cita `src/primitives/novo.tsx` e `registry.json` */ });
it("acusa cópia órfã (sem primitivo converted)", () => { /* vendorFiles: { solto: "x" } → mensagem cita `src/vendor/shadcn/solto.tsx` */ });
it("aceita legacy, owned e kit sem cópia", () => {
  const registry = { shadcn: base, primitives: { a: { status: "legacy" }, b: { status: "owned" }, c: { status: "kit" } } };
  expect(registryProblems({ registry, primitiveNames: ["a", "b", "c"], vendorFiles: {} })).toEqual([]);
});
it("o registro do repo bate com src/primitives e src/vendor/shadcn", () => {
  expect(registryProblems({ registry, primitiveNames, vendorFiles })).toEqual([]);
});
```

`hashOf` no teste é `createHash("sha256")` de `node:crypto`, com o prefixo
`sha256-`. O teste do repo lê tudo pelo grafo de módulos, para o
`vitest related`/`--changed` do `check:fast` rodá-lo quando a cópia, o
registro ou um primitivo mudam:

```ts
// `?raw` + JSON.parse: o tsconfig do pacote não liga `resolveJsonModule`.
const registry = JSON.parse(Object.values(import.meta.glob("./registry.json", { query: "?raw", import: "default", eager: true }))[0] as string);
const primitiveModules = import.meta.glob("./*.tsx", { query: "?raw", import: "default", eager: true });
const vendorModules = import.meta.glob("../vendor/shadcn/*.tsx", { query: "?raw", import: "default", eager: true });
```

Tire de `primitiveModules` os `*.test.tsx`. Os nomes saem do caminho sem a
extensão.

- [ ] **Step 2: Rodar e ver falhar**

Run: `make test:unit` (ou, mais curto, `docker run --rm -v "$PWD":/repo -w /repo reactify-tools:$(id -u)-$(id -g) pnpm --filter @geminexus/reactify exec vitest run --project unit src/primitives/registry.test.ts`)
Expected: FAIL (`registryProblems` não existe)

- [ ] **Step 3: Implementar `registryProblems` e criar o `registry.json`.**
  - Mensagens literais:
    - cópia editada: a da Global Constraints;
    - converted sem cópia: "`<x>` está `converted` no registro, mas falta `src/vendor/shadcn/<x>.tsx`: rode `make primitives:sync NAMES=<x>`";
    - fora do registro: "`src/primitives/<x>.tsx` não está no registro (`src/primitives/registry.json`): marque o status";
    - cópia órfã: "`src/vendor/shadcn/<x>.tsx` não pertence a um primitivo `converted`".
  - Se `import.meta.glob` ou `?raw` não tipar no projeto, adicione a referência de tipos do `vite/client` só no teste (`/// <reference types="vite/client" />`).
  - O glob de `../vendor/shadcn/*.tsx` sem arquivo nenhum devolve `{}`.

- [ ] **Step 4: Rodar e ver passar**

Run: o mesmo do Step 2.
Expected: PASS (o caso do repo passa: tudo `legacy`, sem cópia)

- [ ] **Step 5: Commit**

```bash
git add packages/reactify/src/primitives/registry.json packages/reactify/src/test/primitives-registry.ts packages/reactify/src/primitives/registry.test.ts
git commit -m "feat(primitivos) registro dos primitivos e guarda da cópia"
```

---

### Task 3: `make primitives:sync` e `make primitives:check`

**Files:**
- Create: `scripts/primitives.mjs`
- Test: `scripts/primitives.test.mjs`
- Modify: `Makefile` (dois alvos novos, mais o `.PHONY` das linhas 54–62)
- Modify: `packages/reactify/eslint.config.js:55` (ignorar `src/vendor/**`)

**Interfaces:**
- Consumes: tudo da Task 1, e o formato do registro da Task 2.
- Produces:
  - CLI: `node scripts/primitives.mjs sync [nome…]` e `node scripts/primitives.mjs check [--name <x>]`
  - `generateCopies(names: string[], deps: { runCli(args: string[], cwd: string): string, format(content: string, filepath: string): Promise<string> }): Promise<Map<string, string>>`
    devolve nome → conteúdo final (com import reescrito e formatado). Não grava nada. Lança erro no primeiro item que falha.
  - `checkReport(input: { registry, current: Map<string,string>, vendor: Map<string,string> }): string[]`
    devolve as linhas do relatório.
- Alvos:
  - `primitives\:sync` (`## Gera a cópia do shadcn em src/vendor/shadcn (NAMES="card input"; sem NAMES, os converted)`)
  - `primitives\:check` (`## Mostra o que o shadcn mudou desde a cópia (NAME=x: diff do legado)`)
  - Os dois rodam `$(RUN) $(TOOLS_IMAGE) node scripts/primitives.mjs …`, fora da fila de pesados e com rede.

- [ ] **Step 1: Escrever os testes que falham** em `scripts/primitives.test.mjs`, com `runCli` e `format` falsos e sem rede:

```js
it("generateCopies devolve a cópia reescrita de cada nome", async () => {
  const runCli = (args) => fakeView(args.at(-1), 'import { cn } from "cn"\nexport const a = 1\n');
  const copies = await generateCopies(["kbd"], { runCli, format: async (c) => c });
  assert.match(copies.get("kbd"), /\.\.\/\.\.\/lib\/utils/);
});
it("generateCopies falha inteiro se um item falha (nada a gravar)", async () => {
  const runCli = (args) => { if (args.includes("toggle")) throw new Error("rede"); return fakeView(args.at(-1), "x\n"); };
  await assert.rejects(generateCopies(["kbd", "toggle"], { runCli, format: async (c) => c }), /toggle/);
});
it("checkReport diz sem mudança, mudou (visual) e conferir remontada", () => {
  const registry = { shadcn: {}, primitives: {
    kbd: { status: "converted" }, card: { status: "converted" },
    "scroll-area": { status: "converted", remounted: ["ScrollArea"] }, select: { status: "legacy" } } };
  const vendor = new Map([["kbd", "a\n"], ["card", '"rounded-md"\n'], ["scroll-area", "x\n"]]);
  const current = new Map([["kbd", "a\n"], ["card", '"rounded-lg"\n'], ["scroll-area", "y\n"]]);
  const lines = checkReport({ registry, current, vendor }).join("\n");
  assert.match(lines, /kbd: sem mudança/);
  assert.match(lines, /card: mudou \(visual: pede o sim do dono\)/);
  assert.match(lines, /scroll-area: mudou \(estrutura\/comportamento\)[\s\S]*conferir: .*ScrollArea/);
  assert.match(lines, /legados: 1/);
  assert.match(lines, /próprios: 0/);
});
```

`fakeView(path, content)` monta, no próprio teste, uma saída no formato da
Task 1.

- [ ] **Step 2: Rodar e ver falhar**

Run: `docker run --rm -v "$PWD":/repo -w /repo reactify-tools:$(id -u)-$(id -g) node --test scripts/primitives.test.mjs`
Expected: FAIL (`primitives.mjs` não existe)

- [ ] **Step 3: Implementar `scripts/primitives.mjs`**
  - Separe o miolo testável (`generateCopies`, `checkReport`, exportados) da execução, que só roda quando o arquivo é chamado direto (`import.meta.main`).
  - Cada chamada de `generateCopies` cria o rascunho com `mkdtempSync(path.join(os.tmpdir(), "reactify-shadcn-"))`, **fora de `/repo`**, escreve o `scratchProject(<components.json do pacote>)` e apaga o rascunho no fim (`finally`).
  - `runCli` real: `spawnSync` da CLI do pacote com `["add", name, "--dry-run", "--view", `src/components/ui/${name}.tsx`]`, `cwd` = rascunho. Código de saída diferente de 0 vira erro com o stderr.
  - `format` real: a API do `prettier` do repo (`resolveConfig` + `format`, com `filepath` no destino final).
  - `sync`:
    - sem nomes, usa os `converted` do registro;
    - gera tudo em memória e só então grava `packages/reactify/src/vendor/shadcn/<x>.tsx`;
    - marca cada nome como `converted` com o `hash` novo, mantendo `remounted`;
    - grava `shadcn.cli` (de `shadcn --version`) e `shadcn.syncedAt` (data ISO, `AAAA-MM-DD`);
    - escreve o registro formatado pelo prettier.
  - `check`:
    - gera as cópias atuais dos `converted` e imprime o `checkReport`;
    - o relatório termina com `legados: N` e `próprios: N`. O `owned` não
      tem cópia de base, então o caminho para ver o que mudou nele é o
      `--name`, e o relatório diz isso. O `kit` fica fora da contagem;
    - com `--name <x>`, imprime o diff unificado entre `src/primitives/<x>.tsx` e a cópia atual do shadcn (`diff -u`, sem falhar no código 1 do `diff`);
    - sai com 0 quando não há erro.
  - ESLint: acrescente `"src/vendor"` ao `ignores` da linha 55 do `packages/reactify/eslint.config.js`, com um comentário em pt-BR: cópia do shadcn, não se edita nem se corrige.

- [ ] **Step 4: Rodar e ver passar**

Run: o mesmo do Step 2, e depois `make test:scripts`
Expected: PASS

- [ ] **Step 5: Verificar o alvo de ponta a ponta, sem converter nada ainda**

Run: `make primitives:check`
Expected: lista vazia de convertidos, `legados: 51`, código 0. Depois: `git status --short` sem `pnpm-lock.yaml` e sem nada novo fora do que esta task criou.

- [ ] **Step 6: Commit**

```bash
git add scripts/primitives.mjs scripts/primitives.test.mjs Makefile packages/reactify/eslint.config.js
git commit -m "feat(primitivos) alvos primitives:sync e primitives:check"
```

---

### Task 4: Linha de base e os 8 primitivos que só reexportam

**Files:**
- Create (pelo `sync`): `packages/reactify/src/vendor/shadcn/{card,avatar,button-group,label,marker,message,table,separator}.tsx`
- Modify: `packages/reactify/src/primitives/{card,avatar,button-group,label,marker,message,table,separator}.tsx`
- Modify (pelo `sync`): `packages/reactify/src/primitives/registry.json`

**Interfaces:**
- Consumes: `make primitives:sync NAMES=…` (Task 3) e a guarda (Task 2).
- Produces: a forma da reexportação, decidida no Step 3 e usada pelas Tasks 5 e 6.

- [ ] **Step 1: Capturar a linha de base, antes de mexer em qualquer primitivo**

```bash
docker run --rm -v "$PWD":/repo -w /repo reactify-tools:$(id -u)-$(id -g) pnpm --filter @geminexus/reactify-docs run api
mkdir -p .cache/primitives-baseline && rm -rf .cache/primitives-baseline/api && cp -r apps/docs/public/api/primitives .cache/primitives-baseline/api
make docs:shots STATIC=1 PAGES="/primitivos/acoes /primitivos/conteudo /primitivos/conversa /primitivos/entradas /primitivos/estado /componentes/campos-de-texto /componentes/campos-de-data /componentes/skeleton /componentes/data-table /componentes/metric /componentes/command-palette"
rm -rf .cache/primitives-baseline/shots && cp -r .cache/shots .cache/primitives-baseline/shots
```

Expected: `.cache/primitives-baseline/api/*.json` e
`.cache/primitives-baseline/shots/*.png` preenchidos. O `.cache/` está no
`.gitignore`.

- [ ] **Step 2: Gerar a cópia do `card`**

Run: `make primitives:sync NAMES=card`
Expected: `packages/reactify/src/vendor/shadcn/card.tsx` criado, `card` como `converted` com `hash` no registro, `git diff --quiet pnpm-lock.yaml` verdadeiro.

- [ ] **Step 3: Converter o `card` e decidir a forma da reexportação**
  - `src/primitives/card.tsx` passa a importar da cópia (`../vendor/shadcn/card`) e a exportar os mesmos sete nomes da linha 97 de hoje (`Card`, `CardHeader`, `CardFooter`, `CardTitle`, `CardAction`, `CardDescription`, `CardContent`), com o bloco TSDoc atual sobre o `Card`.
  - Comece por `export { CardHeader, … } from "../vendor/shadcn/card"` e, para o `Card`, `import { Card as ShadcnCard }` + `/** TSDoc */ export const Card = ShadcnCard;`.
  - Rode `docker run … pnpm --filter @geminexus/reactify-docs run api` e compare com `diff -r .cache/primitives-baseline/api apps/docs/public/api/primitives` **só nos JSON do card** (`Card*.json`).
  - Se houver diferença (props sumidas, descrição vazia ou peça não achada), troque pela forma de função que repassa: `export function Card(props: React.ComponentProps<typeof ShadcnCard>) { return <ShadcnCard {...props} />; }`. Use-a em todas as partes que o docgen precisar e repita a comparação.
  - Anote no topo de `src/primitives/card.tsx` um comentário curto em pt-BR: a camada reexporta a cópia de `vendor` e o motivo da forma escolhida, se for a de função.
  - Expected: `diff` vazio nos `Card*.json`.

- [ ] **Step 4: Converter os outros 7 na mesma forma**
  - Run: `make primitives:sync NAMES="avatar button-group label marker message table separator"`
  - Para cada um, `src/primitives/<x>.tsx` reexporta da cópia os mesmos nomes de hoje, com o TSDoc atual.
  - `table.tsx` e `separator.tsx` mantêm a primeira linha `"use client";`; os outros seguem sem ela, como hoje.
  - A cópia do `button-group` importa `../../primitives/separator`, que já é a nossa camada.
  - Expected: `diff -r .cache/primitives-baseline/api apps/docs/public/api/primitives` vazio para os JSON desses 8 primitivos, depois de regerar a API.

- [ ] **Step 5: Conferir idempotência e o gatilho da guarda**
  - Rode `make primitives:sync` (sem nomes) de novo. `git status --short packages/reactify/src/vendor packages/reactify/src/primitives/registry.json` deve sair igual ao de antes (só a data `syncedAt` pode mudar se o dia virou).
  - Acrescente um espaço no fim de uma linha de `packages/reactify/src/vendor/shadcn/card.tsx` e rode `make check:fast`. A guarda tem de falhar com a mensagem "não edite `src/vendor/shadcn/card.tsx`…".
  - Desfaça com `git checkout -- packages/reactify/src/vendor/shadcn/card.tsx`.
  - Se o `check:fast` não rodar a guarda, registre isso para a Task 7 (o guia dirá que a guarda roda no `make test:unit` e no gate) e siga.

- [ ] **Step 6: Visual igual**
  - Rode o mesmo `make docs:shots STATIC=1 PAGES="…"` do Step 1 e compare: `cd .cache && for f in primitives-baseline/shots/*.png; do cmp -s "$f" "shots/$(basename "$f")" || echo "difere: $(basename "$f")"; done`.
  - Abra cada par que diferir e olhe. Diferença só de animação (o pulso do `Skeleton`) é aceitável e vai anotada no PR. Qualquer outra diferença é defeito.
  - Expected: nenhuma diferença fora de animação.

- [ ] **Step 7: Testes e checagens**

Run: `make check:fast` e `make test:unit`
Expected: PASS

- [ ] **Step 8: Commit**

```bash
git add packages/reactify/src/vendor/shadcn packages/reactify/src/primitives/{card,avatar,button-group,label,marker,message,table,separator}.tsx packages/reactify/src/primitives/registry.json
git commit -m "refactor(primitivos) oito primitivos sobre a cópia do shadcn"
```

---

### Task 5: Os 6 com ajuste de classe (degrau 2)

**Files:**
- Create (pelo `sync`): `packages/reactify/src/vendor/shadcn/{input,textarea,kbd,skeleton,bubble,toggle}.tsx`
- Modify: `packages/reactify/src/primitives/{input,textarea,kbd,skeleton,bubble,toggle}.tsx`, `registry.json`

**Interfaces:**
- Consumes: a forma da reexportação da Task 4.
- Produces: `toggleVariants` com a mesma assinatura de hoje (o `toggle-group` legado o importa de `./toggle` e usa `VariantProps<typeof toggleVariants>`).

O ajuste de cada um. As classes vão **antes** do `className` de quem usa, com
`cn(ajuste, className)`:

| Primitivo | Parte | Classes |
|---|---|---|
| `input` | `Input` | `rounded-sm focus-visible:focus-outline-flush` |
| `textarea` | `Textarea` | `rounded-sm focus-visible:focus-outline-flush` |
| `kbd` | `Kbd` | `rounded-xs` |
| `skeleton` | `Skeleton` | `bg-skeleton` |
| `bubble` | `BubbleContent` | `[button,a]:focus-visible:focus-outline-flush` |
| `toggle` | `Toggle` e `toggleVariants` | `focus-visible:focus-outline-flush` |

- [ ] **Step 1: Gerar as cópias**

Run: `make primitives:sync NAMES="input textarea kbd skeleton bubble toggle"`
Expected: 6 cópias novas e o registro atualizado.

- [ ] **Step 2: Escrever a nossa camada dos 6**
  - Para a parte ajustada, use uma função que repassa as props e põe as classes. As outras partes do arquivo reexportam como na Task 4. Mantenha o TSDoc atual.
  - `toggleVariants`: `(props?: Parameters<typeof shadcnToggleVariants>[0]) => cn(shadcnToggleVariants(props), "focus-visible:focus-outline-flush")`. O `className` que vier em `props` continua passando pelo `cva` de lá.

- [ ] **Step 3: API igual**

Run: regerar a API (comando da Task 4, Step 3) e `diff` contra a linha de base dos JSON de `Input`, `Textarea`, `Kbd*`, `Skeleton`, `Bubble*`, `Toggle`.
Expected: vazio.

- [ ] **Step 4: Visual igual**

Run: as capturas e a comparação da Task 4, Step 6.
Expected: nenhuma diferença fora de animação. Confira com atenção o foco do `Input`, do `Toggle` e dos itens do `ToggleGroup` em `/primitivos/acoes` e `/primitivos/entradas`.

- [ ] **Step 5: Testes e checagens**

Run: `make check:fast` e `make test:unit`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add packages/reactify/src/vendor/shadcn/{input,textarea,kbd,skeleton,bubble,toggle}.tsx packages/reactify/src/primitives/{input,textarea,kbd,skeleton,bubble,toggle}.tsx packages/reactify/src/primitives/registry.json
git commit -m "refactor(primitivos) ajustes de classe na camada sobre o shadcn"
```

---

### Task 6: `scroll-area` remontado (degrau 3)

**Files:**
- Create (pelo `sync`): `packages/reactify/src/vendor/shadcn/scroll-area.tsx`
- Modify: `packages/reactify/src/primitives/scroll-area.tsx`, `registry.json`

**Interfaces:**
- Produces: `ScrollArea` e `ScrollBar`, com os nomes e as props de hoje; `"remounted": ["ScrollArea"]` no registro.

- [ ] **Step 1: Gerar a cópia**

Run: `make primitives:sync NAMES=scroll-area`

- [ ] **Step 2: Remontar o `ScrollArea` na nossa camada**
  - O `ScrollArea` sai de `@base-ui/react/scroll-area` (Root, Viewport, Corner) com a mesma estrutura e as mesmas classes da cópia, menos uma troca: na Viewport, `focus-visible:outline-1` vira `focus-visible:focus-outline-flush`.
  - O `ScrollBar` vem da cópia, reexportado.
  - Um comentário em pt-BR explica a remontagem: a classe de foco fica na viewport, que não recebe `className`.
  - Acrescente `"remounted": ["ScrollArea"]` à entrada `scroll-area` do registro, mantendo `status` e `hash`.

- [ ] **Step 3: API e visual iguais**

Run: a API (`ScrollArea*.json`, `ScrollBar*.json`) e as capturas, como na Task 4.
Expected: sem diferença. Confira o foco por teclado na área de rolagem de `/primitivos/conteudo`.

- [ ] **Step 4: O `check` aponta a remontada**

Run: `make primitives:check`
Expected: `scroll-area: sem mudança`, os 15 convertidos, `legados: 36`.

- [ ] **Step 5: Testes e commit**

Run: `make check:fast` e `make test:unit` → PASS

```bash
git add packages/reactify/src/vendor/shadcn/scroll-area.tsx packages/reactify/src/primitives/scroll-area.tsx packages/reactify/src/primitives/registry.json
git commit -m "refactor(primitivos) scroll-area remontado sobre o shadcn"
```

---

### Task 7: Guias, licença, changeset e verificação final

**Files:**
- Modify: `docs/agents/componente-novo.md` (nova seção e o passo 2)
- Modify: `AGENTS.md` (uma linha na tabela de guias, `vendor/` no mapa do `src/`, a frase do `shadcn add`, a lista gerada de skills)
- Create: `.claude/skills/shadcn-sync/SKILL.md`
- Modify: `docs/agents/release.md` (regra do PR de sync com mudança visual)
- Modify: `packages/reactify/LICENSE` (avisos de terceiros)
- Create: `.changeset/shadcn-primitives-layer.md`

- [ ] **Step 1: `docs/agents/componente-novo.md`**
  - Nova seção `## Primitivos e a cópia do shadcn`, depois de "Como adicionar um componente". Ela traz:
    - as três camadas;
    - quem decide o quê;
    - a escada (degraus 1 a 5, com `remounted` e `owned`);
    - os status do registro (`converted`, `legacy`, `owned`, `kit`);
    - "antes de editar um primitivo `legacy`, converta-o";
    - "primitivo novo do shadcn entra por `make primitives:sync NAMES=<x>`";
    - "a cópia em `src/vendor/shadcn/` nunca se edita";
    - a receita `cva` em `<peça>.styles.ts` para peça nova ou reescrita;
    - "PR de sync que o `check` marcou como `visual` leva capturas de antes e depois e só é mesclado com o sim explícito do dono".
  - O texto sai das seções "Arquitetura", "A escada" e "Receitas" da spec. Se a Task 4 (Step 5) mostrou que o `check:fast` não roda a guarda, diga onde ela roda.
  - No passo 2 ("Construa sobre `@base-ui/react`…"), troque por: a peça do kit compõe sobre `src/primitives/`, e vai direto ao `@base-ui/react` só sem primitivo equivalente.

- [ ] **Step 2: `AGENTS.md`** (todo agente lê em toda tarefa: só o mínimo, decisão do dono)
  - Na tabela "Ao mexer em → Leia", uma linha: "Primitivos, cópia do shadcn, atualizar o shadcn" → skill `shadcn-sync` e a seção nova do `docs/agents/componente-novo.md`.
  - Em "Dentro de `packages/reactify/src/`", acrescente `vendor/shadcn/` (cópia do shadcn gerada pelo `make primitives:sync`; não se edita).
  - Troque "Primitivo trazido pelo `shadcn add` chega com `from "cn"`: troque o import antes de commitar." por "Primitivo do shadcn entra por `make primitives:sync NAMES=<x>`, que já reescreve os imports."
  - Nada além disso no `AGENTS.md`: comandos e roteiros moram na skill e no guia.

- [ ] **Step 2b: Skill `.claude/skills/shadcn-sync/SKILL.md`** (curta, no formato da `.claude/skills/release/SKILL.md`)
  - Frontmatter `name: shadcn-sync`, com uma `description` que a dispare em "atualizar o shadcn", "converter primitivo", "primitivo novo do shadcn", `primitives:check` e `primitives:sync`.
  - Três roteiros numerados, sem repetir a escada (aponta para a seção do guia):
    1. **Atualizar:**
       - `make primitives:check`;
       - branch `chore/shadcn-sync-<AAAA-MM-DD>` e `make primitives:sync NAMES="…"` com os que mudaram;
       - portar à mão nas partes `remounted` o que o shadcn mudou;
       - testes e comparação da API gerada;
       - se algum saiu `visual`: capturas de antes e depois (`make docs:shots`), PR, e **parar até o sim explícito do dono**.
    2. **Converter um legado antes de editá-lo:**
       - `make primitives:check NAME=<x>`;
       - classificar cada diferença num degrau;
       - `make primitives:sync NAMES=<x>`;
       - escrever a nossa camada;
       - API e capturas iguais;
       - só então a mudança da tarefa.
    3. **Primitivo novo do shadcn:** `make primitives:sync NAMES=<x>`, a nossa camada, o export em `src/primitives/index.ts` e a página da família no site.
  - Rode `make docs:refs ARGS=--write` para a skill entrar na lista gerada do `AGENTS.md` e confira com `make docs:refs`.

- [ ] **Step 3: `docs/agents/release.md`**
  - Ao lado da regra do PR "Version Packages", acrescente a regra do PR de sync com mudança `visual`: capturas de antes e depois (`make docs:shots`), mesclado só com o sim explícito do dono, dado na hora; a permissão geral de mesclar não o cobre.

- [ ] **Step 4: Licença**
  - Baixe o texto da licença do shadcn/ui: `curl -fsSL https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md`.
  - Acrescente ao fim de `packages/reactify/LICENSE`:
    - uma linha em branco;
    - o título `Avisos de terceiros`;
    - uma frase em pt-BR dizendo que partes de `dist/vendor/shadcn` e de `dist/primitives` derivam do shadcn/ui;
    - o texto MIT dele, literal.

- [ ] **Step 5: Changeset** em `.changeset/shadcn-primitives-layer.md`:

```markdown
---
"@geminexus/reactify": patch
---

Primitivos passam a ser uma camada sobre a cópia do shadcn, sem mudança de API nem de visual.
```

- [ ] **Step 6: Verificação final**

Run, nesta ordem:
- `make docs:refs`
- `make check:fast`
- `make test:unit`
- `make test:scripts`
- `make test:exports`
- `make test:pack`
- `make test:types-consumer`
- `make test:stories`
- `make docs:build`
- `git diff --quiet main -- pnpm-lock.yaml && echo lock-intocado`

Expected: tudo PASS e `lock-intocado`.

- [ ] **Step 7: Commit**

```bash
git add docs/agents/componente-novo.md AGENTS.md docs/agents/release.md .claude/skills/shadcn-sync/SKILL.md packages/reactify/LICENSE .changeset/shadcn-primitives-layer.md
git commit -m "docs(primitivos) camadas, escada e sync do shadcn nos guias"
```
