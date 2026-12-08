// A cópia do shadcn que os primitivos reexportam (`src/vendor/shadcn/`).
//
// - `sync [nome…]`: gera a cópia pela CLI do shadcn que o pacote declara e
//   grava em `src/vendor/shadcn/`, marcando cada nome como `converted` no
//   registro (`src/primitives/registry.json`), com o hash. Sem nomes, refaz
//   os `converted`. Não escreve a nossa camada: ela é escrita à mão.
// - `check [--name <x>]`: compara a cópia com o shadcn atual e diz o que mudou
//   (visual pede o sim do dono). Com `--name`, o diff entre o primitivo local
//   e o shadcn atual, para converter um legado.
//
// A CLI roda em modo de leitura (`add --dry-run --view`), num rascunho
// temporário fora do repositório: dentro dele, o pnpm trataria o rascunho
// como pacote do workspace e mexeria no lock. Roda pelo `make primitives:sync`
// e `make primitives:check`, em container, com rede.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  classifyChange,
  hashContent,
  parseDryRunView,
  rewriteImports,
  scratchProject,
} from "./primitives-lib.mjs";

const root = path.resolve(import.meta.dirname, "..");
const packageDir = path.join(root, "packages/reactify");
const vendorDir = path.join(packageDir, "src/vendor/shadcn");
const primitivesDir = path.join(packageDir, "src/primitives");
const registryPath = path.join(primitivesDir, "registry.json");

/**
 * A cópia de cada nome, pronta para gravar: o arquivo do item como a CLI o
 * entrega, com os imports do pacote e formatado. Não grava nada e lança erro
 * no primeiro item que falha, para o sync nunca gravar pela metade.
 *
 * @param {string[]} names
 * @param {{ runCli(args: string[], cwd: string): string,
 *   format(content: string, filepath: string): Promise<string> }} deps
 * @returns {Promise<Map<string, string>>}
 */
export async function generateCopies(names, { runCli, format }) {
  const scratch = mkdtempSync(path.join(os.tmpdir(), "reactify-shadcn-"));
  try {
    const config = JSON.parse(readFileSync(path.join(packageDir, "components.json"), "utf8"));
    for (const [relative, content] of Object.entries(scratchProject(config))) {
      mkdirSync(path.dirname(path.join(scratch, relative)), { recursive: true });
      writeFileSync(path.join(scratch, relative), content);
    }
    const copies = new Map();
    for (const name of names) {
      try {
        const file = `src/components/ui/${name}.tsx`;
        const blocks = parseDryRunView(runCli(["add", name, "--dry-run", "--view", file], scratch));
        const own = blocks.find((block) => block.path === file);
        if (!own) throw new Error(`a CLI não mostrou ${file}`);
        const target = path.join(vendorDir, `${name}.tsx`);
        copies.set(name, await format(rewriteImports(own.content, name), target));
      } catch (error) {
        throw new Error(`${name}: ${error.message}`, { cause: error });
      }
    }
    return copies;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

const sorted = (entries) => [...entries].sort(([a], [b]) => a.localeCompare(b));

/**
 * O relatório do `check`: uma linha por primitivo `converted` (sem mudança,
 * mudou visual ou mudou estrutura), o aviso das partes remontadas, o comando
 * para trazer o que mudou e a contagem de legados e próprios.
 *
 * @param {{ registry: { primitives: Record<string, { status: string, remounted?: string[] }> },
 *   current: Map<string, string>, vendor: Map<string, string> }} input
 * @returns {string[]}
 */
export function checkReport({ registry, current, vendor }) {
  const lines = [];
  const changed = [];
  const entries = sorted(Object.entries(registry.primitives));
  for (const [name, entry] of entries) {
    if (entry.status !== "converted") continue;
    const kind = classifyChange(vendor.get(name) ?? "", current.get(name) ?? "");
    if (kind === "none") {
      lines.push(`${name}: sem mudança`);
      continue;
    }
    changed.push(name);
    lines.push(
      kind === "visual"
        ? `${name}: mudou (visual: pede o sim do dono)`
        : `${name}: mudou (estrutura/comportamento)`,
    );
    if (entry.remounted?.length) {
      lines.push(
        `  conferir: o shadcn mexeu em ${name}, e a nossa camada remonta ${entry.remounted.join(", ")}`,
      );
    }
  }
  if (lines.length === 0) lines.push("nenhum primitivo convertido");
  if (changed.length > 0) {
    lines.push("", `para trazer: make primitives:sync NAMES="${changed.join(" ")}"`);
  }
  const count = (status) => entries.filter(([, entry]) => entry.status === status).length;
  const owned = count("owned");
  lines.push("", `legados: ${count("legacy")}`, `próprios: ${owned}`);
  if (owned > 0) {
    lines.push("  o próprio não tem cópia de base: veja o que mudou com make primitives:check NAME=<x>");
  }
  return lines;
}

// ── execução ────────────────────────────────────────────────────────────────

function cliPath() {
  const candidates = [
    path.join(root, "node_modules/.bin/shadcn"),
    path.join(packageDir, "node_modules/.bin/shadcn"),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error("CLI do shadcn não encontrada: rode make deps:install");
  return found;
}

function runCli(args, cwd) {
  const result = spawnSync(cliPath(), args, { cwd, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || "a CLI do shadcn falhou").trim());
  }
  return `${result.stdout}\n${result.stderr}`;
}

async function format(content, filepath) {
  const prettier = await import("prettier");
  const options = (await prettier.resolveConfig(filepath)) ?? {};
  return prettier.format(content, { ...options, filepath });
}

const deps = { runCli, format };

function readRegistry() {
  return JSON.parse(readFileSync(registryPath, "utf8"));
}

async function writeRegistry(registry) {
  registry.primitives = Object.fromEntries(sorted(Object.entries(registry.primitives)));
  writeFileSync(registryPath, await format(JSON.stringify(registry), registryPath));
}

/**
 * Os nomes que o sync regenera: os dados, ou os `converted` sem nomes. Recusa
 * `owned` (nosso, fora do sync) e `kit` (sem item no shadcn): marcá-los como
 * `converted` faria o registro mentir sobre uma camada que não reexporta a cópia.
 *
 * @param {{ primitives: Record<string, { status: string }> }} registry
 * @param {string[]} names
 * @returns {string[]}
 */
export function syncTargets(registry, names) {
  if (names.length === 0) {
    return sorted(Object.entries(registry.primitives))
      .filter(([, entry]) => entry.status === "converted")
      .map(([name]) => name);
  }
  for (const name of names) {
    const status = registry.primitives[name]?.status;
    if (status === "owned") {
      throw new Error(`${name} é owned no registro: nosso, fora do sync (veja o diff com make primitives:check NAME=${name})`);
    }
    if (status === "kit") {
      throw new Error(`${name} é kit no registro: feito pelo kit, sem item no shadcn`);
    }
  }
  return names;
}

async function sync(names) {
  const registry = readRegistry();
  const targets = syncTargets(registry, names);
  if (targets.length === 0) {
    console.log('nenhum primitivo convertido: passe os nomes (make primitives:sync NAMES="card")');
    return;
  }
  const copies = await generateCopies(targets, deps);
  mkdirSync(vendorDir, { recursive: true });
  for (const [name, content] of copies) {
    writeFileSync(path.join(vendorDir, `${name}.tsx`), content);
    const { remounted } = registry.primitives[name] ?? {};
    registry.primitives[name] = {
      status: "converted",
      hash: hashContent(content),
      ...(remounted ? { remounted } : {}),
    };
    console.log(`gravado: src/vendor/shadcn/${name}.tsx`);
  }
  registry.shadcn.cli = spawnSync(cliPath(), ["--version"], { encoding: "utf8" }).stdout.trim();
  registry.shadcn.syncedAt = new Date().toISOString().slice(0, 10);
  await writeRegistry(registry);
  console.log("registro atualizado: src/primitives/registry.json");
}

async function check(name) {
  const registry = readRegistry();
  if (name) {
    const copies = await generateCopies([name], deps);
    const scratch = mkdtempSync(path.join(os.tmpdir(), "reactify-shadcn-diff-"));
    try {
      const upstream = path.join(scratch, `${name}.tsx`);
      writeFileSync(upstream, copies.get(name));
      const local = path.join(primitivesDir, `${name}.tsx`);
      const result = spawnSync(
        "diff",
        ["-u", "--label", `src/primitives/${name}.tsx`, "--label", `shadcn atual (${name})`, local, upstream],
        { encoding: "utf8" },
      );
      // `diff` sai com 1 quando há diferença: só o 2 é erro.
      if (result.status === 2) throw new Error(result.stderr.trim());
      console.log(result.stdout || `${name}: igual ao shadcn atual`);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
    return;
  }
  const converted = sorted(Object.entries(registry.primitives))
    .filter(([, entry]) => entry.status === "converted")
    .map(([key]) => key);
  const current = converted.length ? await generateCopies(converted, deps) : new Map();
  const vendor = new Map(
    converted.map((key) => {
      const file = path.join(vendorDir, `${key}.tsx`);
      return [key, existsSync(file) ? readFileSync(file, "utf8") : ""];
    }),
  );
  console.log(checkReport({ registry, current, vendor }).join("\n"));
}

async function main([command, ...args]) {
  if (command === "sync") return sync(args.filter(Boolean));
  if (command === "check") {
    const index = args.indexOf("--name");
    return check(index >= 0 ? args[index + 1] : undefined);
  }
  console.error("uso: node scripts/primitives.mjs sync [nome…] | check [--name <x>]");
  process.exit(2);
}

if (import.meta.main) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`primitives: ${error.message}`);
    process.exit(1);
  });
}
