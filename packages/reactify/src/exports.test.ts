import { execFileSync } from "node:child_process";
import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { z } from "zod";

// Teste de fronteira do pacote: lê o `exports` do package.json, expande cada
// `*` sobre os arquivos de `dist` e importa cada subcaminho pelo nome do pacote,
// como um consumidor faria. Roda só depois do build (`make test:exports`); fica
// fora do projeto `unit`, que não depende de `dist`.

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(packageDir, "dist");

// `default` e não `import`: o resolvedor que não conhece a condição `import`
// (`require` do Node com ESM, ferramentas que só leem `default`) também acha o
// arquivo. `types` vem antes, porque o TypeScript para na primeira condição que casa.
const jsTarget = z.object({ types: z.string(), default: z.string() }).strict();
const manifestSchema = z.object({
  name: z.literal("@geminexus/reactify"),
  exports: z.record(z.string(), z.union([z.string(), jsTarget])),
});
const manifest = manifestSchema.parse(
  JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8")),
);

interface PublicFile {
  specifier: string;
  file: string;
}

// Expande um par `chave → alvo` do `exports`. Sem `*`, devolve o próprio alvo;
// com `*`, procura em `dist` os arquivos que casam o alvo e deriva o subcaminho.
function expand(key: string, target: string): PublicFile[] {
  const subpath = key.slice(1);
  if (!key.includes("*")) {
    return [{ specifier: manifest.name + subpath, file: path.join(packageDir, target) }];
  }
  const [prefix, suffix] = target.slice(2).split("*");
  return globSync(`${prefix}**/*${suffix}`, { cwd: packageDir }).map((relative) => {
    const capture = relative.slice(prefix.length, relative.length - suffix.length);
    return {
      specifier: manifest.name + subpath.replace("*", capture),
      file: path.join(packageDir, relative),
    };
  });
}

const entries = Object.entries(manifest.exports);
const jsFiles = entries.flatMap(([key, target]) =>
  typeof target === "string"
    ? []
    : expand(key, target.default).map((entry) => ({
        ...entry,
        types: expand(key, target.types).find(
          (candidate) => candidate.specifier === entry.specifier,
        ),
      })),
);
const cssFiles = entries.flatMap(([key, target]) =>
  typeof target === "string" && target.endsWith(".css") ? expand(key, target) : [],
);

// Resolve os subcaminhos com o resolvedor do próprio Node (autorreferência pelo
// nome do pacote), num processo à parte: é o que um consumidor ESM enxerga, sem
// o resolvedor do Vite no meio.
function resolveWithNode(specifiers: string[]): string[] {
  const script = `for (const s of JSON.parse(process.argv[1])) console.log(import.meta.resolve(s));`;
  const output = execFileSync(
    "node",
    ["--input-type=module", "-e", script, JSON.stringify(specifiers)],
    {
      cwd: packageDir,
      encoding: "utf8",
    },
  );
  return output
    .trim()
    .split("\n")
    .map((url) => fileURLToPath(url));
}

function relativeToDist(files: PublicFile[]) {
  return files.map((entry) => path.relative(distDir, entry.file)).sort();
}

/**
 * Percorre o grafo de imports estáticos de um módulo do `dist` e devolve os
 * arquivos alcançados e os pacotes de fora que casam `heavy` (com quem os
 * importa). Só import e export estáticos: o `import(...)` carrega sob demanda e
 * fica de fora; `import type` não chega ao `dist`.
 */
function walkStaticImports(entry: string, heavy: RegExp) {
  const staticImport = /(?:^|[\s;])(?:import|export)\s*(?:[^"'();]*?\sfrom\s*)?["']([^"']+)["']/g;
  const seen = new Set<string>();
  const offenders: string[] = [];
  const pending = [path.join(distDir, entry)];

  while (pending.length > 0) {
    const file = pending.pop() as string;
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const [, specifier] of source.matchAll(staticImport)) {
      if (specifier.startsWith(".")) {
        if (specifier.endsWith(".js")) pending.push(path.resolve(path.dirname(file), specifier));
      } else if (heavy.test(specifier)) {
        offenders.push(`${path.relative(distDir, file)} → ${specifier}`);
      }
    }
  }
  return { seen, offenders };
}

describe("fronteira do pacote (dist)", () => {
  it("cada entrada JS do exports põe `types` antes de `default`", () => {
    const orders = entries.flatMap(([, target]) =>
      typeof target === "string" ? [] : [Object.keys(target)],
    );
    expect(orders.length).toBeGreaterThan(0);
    for (const order of orders) expect(order).toEqual(["types", "default"]);
  });

  it("os .d.ts não importam CSS (o consumidor de tipos não resolve `.css`)", () => {
    const withCss = globSync("dist/**/*.d.ts", { cwd: packageDir }).filter((file) =>
      /\bimport\s*["'][^"']+\.css["']/.test(readFileSync(path.join(packageDir, file), "utf8")),
    );
    expect(withCss).toEqual([]);
  });

  it("cada subcaminho JS público resolve e tem .d.ts", async () => {
    expect(jsFiles.length).toBeGreaterThan(0);
    const specifiers = jsFiles.map((entry) => entry.specifier);
    expect(resolveWithNode(specifiers)).toEqual(jsFiles.map((entry) => entry.file));
    for (const entry of jsFiles) {
      await expect(
        import(/* @vite-ignore */ entry.specifier),
        entry.specifier,
      ).resolves.toBeDefined();
      expect(entry.types?.file, `${entry.specifier} sem .d.ts`).toBe(
        entry.file.replace(/\.js$/, ".d.ts"),
      );
      expect(existsSync(entry.types?.file ?? ""), `${entry.specifier} sem .d.ts`).toBe(true);
    }
    // Timeout explícito: o primeiro `import()` (a raiz) carrega o kit inteiro e
    // leva ~3,4 s no Node puro com a máquina carregada (carga ~12), igual antes
    // do script de primeira pintura (3,4-3,5 s no `e5ffae08` e hoje; os outros 195
    // subcaminhos somam ~0,3 s). O padrão de 5 s não deixa folga.
  }, 30_000);

  it("os subcaminhos que o consumidor escreve hoje entregam o módulo do dist", async () => {
    expect(
      resolveWithNode([
        "@geminexus/reactify",
        "@geminexus/reactify/components/actions/button/button",
        "@geminexus/reactify/helpers",
        "@geminexus/reactify/lib/kit-provider",
        "@geminexus/reactify/primitives",
        "@geminexus/reactify/primitives/badge",
        "@geminexus/reactify/storybook/decorators",
      ]).map((file) => path.relative(distDir, file)),
    ).toEqual([
      "index.js",
      "components/actions/button/button.js",
      "helpers.js",
      "lib/kit-provider.js",
      "primitives/index.js",
      "primitives/badge.js",
      "storybook/decorators.js",
    ]);

    const button = await import("@geminexus/reactify/components/actions/button/button");
    expect("SUCCESS_VISIBLE_MS" in button).toBe(false);
    expect(button.buttonParts).toEqual([
      "prependIcon",
      "appendIcon",
      "spinner",
      "success",
      "feedbackContent",
      "feedbackEffect",
    ]);

    const helpers = await import("@geminexus/reactify/helpers");
    expect(helpers.applyMask("52998224725", "cpf")).toBe("529.982.247-25");

    const provider = await import("@geminexus/reactify/lib/kit-provider");
    expect(typeof provider.KitProvider).toBe("function");

    // A raiz entrega o mesmo módulo do subcaminho, não uma cópia.
    const root = await import("@geminexus/reactify");
    expect(root.Button).toBe(button.Button);
    expect(root.KitProvider).toBe(provider.KitProvider);
    // A config do kit sai da raiz e do subcaminho do provider, o mesmo módulo.
    expect(typeof provider.createKit).toBe("function");
    expect(root.createKit).toBe(provider.createKit);
    expect(root.useKitConfig).toBe(provider.useKitConfig);
    expect(root.useKitPreferences).toBe(provider.useKitPreferences);
    const theme = await import("@geminexus/reactify/lib/theme");
    expect(root.kitScript).toBe(theme.kitScript);
    expect(root.KitScript).toBe(theme.KitScript);
    expect(root.applyMask).toBe(helpers.applyMask);
    expect(typeof helpers.useContainerDisplay).toBe("function");
    expect(root.useContainerDisplay).toBe(helpers.useContainerDisplay);
    expect(typeof helpers.useCollection).toBe("function");
    expect(root.queryItems).toBe(helpers.queryItems);

    const primitives = await import("@geminexus/reactify/primitives");
    const badge = await import("@geminexus/reactify/primitives/badge");
    expect(primitives.Badge).toBe(badge.Badge);
  });

  it("a raiz não puxa o renderizador de Markdown nem o realce de código", () => {
    const { seen, offenders } = walkStaticImports(
      "index.js",
      /^(react-markdown|remark-gfm|shiki)(\/|$)/,
    );

    // Prova de que o percurso andou: a raiz alcança o Button e o Markdown.
    expect(seen).toContain(path.join(distDir, "components/actions/button/button.js"));
    expect(seen).toContain(path.join(distDir, "components/content/markdown/markdown.js"));
    expect(offenders).toEqual([]);
  });

  it("toda peça da tabela do guia do consumidor sai do import que ela promete", async () => {
    // A tabela "Qual componente usar para quê" é gerada das páginas do site
    // (`make docs:agent-guide`): cada linha diz a peça e o import. A raiz do
    // `dist` é o que o consumidor recebe; a peça listada tem de estar lá.
    const guide = readFileSync(path.join(packageDir, "AGENTS.md"), "utf8");
    const rows = [
      ...guide.matchAll(/^\| `([A-Za-z][\w]*)` \|[^\n]*\| `(@geminexus\/reactify[^`]*)` \|$/gm),
    ].map(([, name, from]) => ({ name, from }));
    const modules = new Map<string, Record<string, unknown>>();
    const missing: string[] = [];
    for (const { name, from } of rows) {
      if (!modules.has(from)) modules.set(from, await import(/* @vite-ignore */ from));
      if (modules.get(from)?.[name] === undefined) missing.push(`${name} (${from})`);
    }

    // Prova de que a tabela foi lida inteira: toda linha de peça (começa por
    // "| `") casou o formato. Uma linha em outro formato sumiria em silêncio.
    const generated = guide.slice(
      guide.indexOf("<!-- guia-do-agente:inicio -->"),
      guide.indexOf("<!-- guia-do-agente:fim -->"),
    );
    const pieceLines = generated.split("\n").filter((line) => line.startsWith("| `"));
    expect(rows.length).toBeGreaterThan(40);
    expect(rows.length).toBe(pieceLines.length);
    expect(missing).toEqual([]);
  });

  it("a raiz não exporta peças @internal", async () => {
    // As peças que só o kit usa (renderizadores de campo, cartão do toast, host
    // do confirm, conteúdo de célula) seguem nos subcaminhos `components/…`, mas
    // não entram na API da raiz: tirá-las depois seria quebra.
    const internalNames = [
      "DEFAULT_DEBOUNCE_MS",
      "DEFAULT_SUCCESS_MS",
      "SUCCESS_VISIBLE_MS",
      "NAV_BADGE_MAX",
      "badgeText",
      // Saíram da raiz na E8: a guarda impede a volta por um `export *`.
      "useIsClipped",
      "useSaveBarPlacement",
      "visibleCount",
      "navItemName",
      "TEXT_FILTER_DELAY_MS",
      "getDismissDirection",
      "ListItemReason",
      "ListItemContext",
      "ListRowContext",
      "listItemGridClass",
      "TextFieldRenderer",
      "TextareaFieldRenderer",
      "NumberFieldRenderer",
      "CurrencyFieldRenderer",
      "SecretFieldRenderer",
      "OtpFieldRenderer",
      "DateFieldRenderer",
      "TimeFieldRenderer",
      "DateTimeFieldRenderer",
      "TagsFieldRenderer",
      "ColorFieldRenderer",
      "SelectFieldRenderer",
      "AutocompleteFieldRenderer",
      "RadioFieldRenderer",
      "CheckboxFieldRenderer",
      "SwitchFieldRenderer",
      "SliderFieldRenderer",
      "FileFieldRenderer",
      "ToastCard",
      "ConfirmHost",
      "CellContent",
    ];
    const root = (await import("@geminexus/reactify")) as Record<string, unknown>;
    expect(internalNames.filter((name) => name in root)).toEqual([]);
    // Renderizador de campo novo não vaza por esquecimento: nenhuma chave da
    // raiz termina em `FieldRenderer`.
    expect(Object.keys(root).filter((key) => /FieldRenderer$/.test(key))).toEqual([]);
    // Os tipos também ficam de fora: o `.d.ts` da raiz não cita nome interno
    // nem o `ToastCardProps` (o `\b` evita casar `TextField` em `TextFieldRenderer`).
    const rootTypes = readFileSync(path.join(distDir, "index.d.ts"), "utf8");
    expect(
      [...internalNames, "ToastCardProps"].filter((name) =>
        new RegExp(`\\b${name}\\b`).test(rootTypes),
      ),
    ).toEqual([]);
    // O que é público dos mesmos arquivos segue na raiz.
    expect(typeof root.TextField).toBe("function");
    expect(typeof root.confirm).toBe("function");
    expect(typeof root.toast).toBe("function");
    expect(typeof root.Toaster).toBe("function");
    expect(typeof root.cellValue).toBe("function");
    // Os subcaminhos seguem servindo o site e a bancada.
    const toastModule = await import("@geminexus/reactify/components/feedback/toast/toast");
    expect(typeof toastModule.ToastCard).toBe("function");
  });

  it("o KitProvider não puxa o Zod: página que não valida não paga por ele", () => {
    const { seen, offenders } = walkStaticImports("lib/kit-provider.js", /^zod(\/|$)/);

    // Prova de que o percurso andou: o provider alcança os dois catálogos.
    expect(seen).toContain(path.join(distDir, "lib/messages.js"));
    expect(seen).toContain(path.join(distDir, "lib/messages/en-US.js"));
    expect(offenders).toEqual([]);
  });

  it("`kit-init.js` é um script clássico (IIFE) e aplica a primeira pintura", () => {
    const target = manifest.exports["./kit-init.js"];
    expect(target).toBe("./dist/kit-init.js");
    const file = path.join(distDir, "kit-init.js");
    expect(resolveWithNode([`${manifest.name}/kit-init.js`])).toEqual([file]);
    const source = readFileSync(file, "utf8");
    expect(source).not.toMatch(/^\s*(import|export)\b/m);
    expect(source).not.toMatch(
      /\bimport\s*[("'{*]|\bexport\s*[{*]|\bexport\s+(default|const|function)\b/,
    );

    // Roda num documento mínimo, como o navegador roda uma tag `<script>` clássica.
    const attrs: Record<string, string> = {
      "data-default-size": "large",
      "data-config": JSON.stringify({ brand: "#7c3aed", radius: "lg" }),
    };
    const written: Record<string, string> = {};
    const style = { setProperty: (name: string, value: string) => (written[name] = value) };
    const classes = new Set<string>();
    const root = {
      style,
      classList: {
        remove: (...names: string[]) => names.forEach((name) => classes.delete(name)),
        add: (name: string) => classes.add(name),
      },
      setAttribute: (name: string, value: string) => (written[name] = value),
      removeAttribute: () => {},
    };
    const currentScript = {
      getAttribute: (name: string) => attrs[name] ?? null,
      hasAttribute: (name: string) => name in attrs,
    };
    runInNewContext(source, {
      document: { currentScript, documentElement: root },
      localStorage: { getItem: () => null },
    });
    expect([...classes]).toEqual(["light"]);
    expect(written).toMatchObject({
      "--brand": "#7c3aed",
      "data-radius": "lg",
      "data-size": "large",
    });
  });

  it("`kit-init.js` descarta opção inválida dos data-* e segue", () => {
    const attrs: Record<string, string> = {
      "data-default-size": "huge",
      "data-mobile-breakpoint": "huge",
      "data-config": JSON.stringify({
        radius: "huge",
        scale: { mobile: 1.1, base: 9 },
        density: "nope",
        font: { sans: 1 },
      }),
    };
    const written: Record<string, string> = {};
    const root = {
      style: { setProperty: (name: string, value: string) => (written[name] = value) },
      classList: { remove: () => {}, add: () => {} },
      setAttribute: (name: string, value: string) => (written[name] = value),
      removeAttribute: () => {},
    };
    runInNewContext(readFileSync(path.join(distDir, "kit-init.js"), "utf8"), {
      document: {
        currentScript: {
          getAttribute: (name: string) => attrs[name] ?? null,
          hasAttribute: (name: string) => name in attrs,
        },
        documentElement: root,
      },
      localStorage: { getItem: () => null },
    });
    // O breakpoint inválido cai em `md`: a escala `mobile` vale até o `sm` e volta a 1.
    expect(written).toEqual({
      "--kit-scale-base": "1.1",
      "--kit-scale-sm": "1.1",
      "--kit-scale-md": "1",
      "--kit-scale-lg": "1",
      "--kit-scale-xl": "1",
    });
  });

  it("o `kitScript` do dist é autocontido: sem helper injetado e compila solto", async () => {
    const { kitScript } = await import("@geminexus/reactify/lib/theme");
    const script = kitScript({ config: { brand: "#7c3aed" }, defaultSize: "large" });
    expect(script).not.toContain("__name");
    expect(script).not.toMatch(/\bimport\b/);
    expect(() => new Function(script)).not.toThrow();

    // E roda de verdade: num documento mínimo, o `<html>` recebe os atributos.
    const written: Record<string, string> = {};
    const root = {
      style: { setProperty: (name: string, value: string) => (written[name] = value) },
      classList: { remove: () => {}, add: () => {} },
      setAttribute: (name: string, value: string) => (written[name] = value),
      removeAttribute: () => {},
    };
    runInNewContext(script, {
      document: { documentElement: root },
      localStorage: { getItem: () => null },
    });
    expect(written).toMatchObject({ "--brand": "#7c3aed", "data-size": "large" });
  });

  it("os CSS públicos existem e não importam shadcn, tw-animate-css nem sonner", () => {
    expect(relativeToDist(cssFiles)).toEqual([
      "foundations/breakpoints.css",
      "foundations/density.css",
      "foundations/focus.css",
      "foundations/motion.css",
      "foundations/patterns.css",
      "foundations/scale.css",
      "foundations/scroll.css",
      "foundations/shell.css",
      "foundations/tokens.css",
      "foundations/typography.css",
      "styles/base.css",
      "styles/theme.css",
    ]);
    const theme = readFileSync(path.join(distDir, "styles/theme.css"), "utf8");
    expect(theme).not.toContain('@import "shadcn');
    expect(theme).not.toContain('@import "tw-animate-css');
    expect(theme).not.toContain('@import "sonner');
    // A folha do sonner e a regra do Base UI vêm no build, sem `<style>` injetado (CSP).
    expect(theme).toContain("[data-sonner-toaster]");
    expect(theme).toContain(".base-ui-disable-scrollbar");
    // O conteúdo dos pacotes de terceiros veio embutido, e as diretivas do Tailwind seguem cruas.
    expect(theme).toContain("@custom-variant data-open");
    expect(theme).toContain("@property --tw-animation-delay");
    expect(theme).toContain('@import "../foundations/tokens.css";');
    expect(theme).toContain('@import "../foundations/shell.css";');
    expect(theme).toContain('@import "../foundations/typography.css";');
    // A família de título lê o `--font-display` no próprio elemento (fallback do
    // `var()`), não um token resolvido no `:root`: trocá-lo num contêiner muda o título.
    const typography = readFileSync(path.join(distDir, "foundations/typography.css"), "utf8");
    expect(typography).toContain("var(--text-display--font-family, var(--font-display))");
    expect(typography).toContain("var(--text-heading--font-family, var(--font-display))");
    // A camada base é opcional: o `theme.css` não a importa. Vai em `@layer base`,
    // com especificidade de elemento ou mais (desempata com o preflight pela
    // ordem); o elemento com papel na classe (o título de uma peça) fica de fora.
    expect(theme).not.toContain("base.css");
    const base = readFileSync(path.join(distDir, "styles/base.css"), "utf8");
    expect(base).toContain("@layer base");
    expect(base).toMatch(/\bh1:not\([^{]*\[class\*="text-display"\]/);
    expect(base).toMatch(/\bh2:not\([^{]*\[class\*="text-title"\]/);
    expect(base).toContain("var(--text-heading--font-family, var(--font-display))");
    expect(base).toContain("a:not([class]) {");
    expect(base).toContain("var(--color-text-highlight)");
    const tokens = readFileSync(path.join(distDir, "foundations/tokens.css"), "utf8");
    expect(tokens).not.toMatch(/--text-(display|heading|code)--font-family:/);
    // O `@source` do `dist` inteiro vem do próprio arquivo: o app não escreve caminho.
    expect(theme).toContain('@source "../";');
  });

  it("o aviso de dev fica para o bundler do consumidor decidir", () => {
    const withViteEnv = globSync("dist/**/*.js", { cwd: packageDir }).filter((file) =>
      readFileSync(path.join(packageDir, file), "utf8").includes("import.meta.env"),
    );
    expect(withViteEnv).toEqual([]);
    // Os avisos de dev passam pelo `warnOnce`: ele leva a guarda ao dist como
    // `process.env.NODE_ENV`, e a tabela o importa em vez de avisar direto.
    const devWarning = readFileSync(path.join(distDir, "lib/dev-warning.js"), "utf8");
    expect(devWarning).toContain('process.env.NODE_ENV === "production"');
    expect(devWarning).toContain("console.error");
    const model = readFileSync(
      path.join(distDir, "components/data/data-table/use-data-table-model.js"),
      "utf8",
    );
    expect(model).toContain('from "../../../lib/dev-warning.js"');
  });

  it("o dist não leva CSS pré-compilado", () => {
    expect(existsSync(path.join(distDir, "styles.css"))).toBe(false);
  });

  it("o dist não leva stories, testes, exemplos nem docs", () => {
    const leaked = globSync("dist/**/*", { cwd: packageDir }).filter((file) =>
      /\.stories\.|\.test\.|-examples\.|\.fixtures?\.|\/docs\/|\/test\//.test(file),
    );
    expect(leaked).toEqual([]);
  });
});
