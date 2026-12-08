import { createHash } from "node:crypto";

/*
 * O registro dos primitivos (`src/primitives/registry.json`) e a guarda que o
 * confere contra os arquivos. A cópia do shadcn mora em `src/vendor/shadcn/`
 * e nunca se edita: quem a grava é o `make primitives:sync`, que guarda o hash
 * de cada uma aqui. Fica em `src/test` (fora do `dist`): só o teste usa.
 */

/**
 * `converted`: cópia em `vendor`, e a nossa camada reexportando; `legacy`: o
 * arquivo editado de antes; `owned`: nosso a partir de um item do shadcn, fora
 * do sync; `kit`: feito pelo kit, sem item equivalente no shadcn.
 */
export type PrimitiveStatus = "converted" | "legacy" | "owned" | "kit";

export interface PrimitiveEntry {
  status: PrimitiveStatus;
  /** `sha256-<hex>` da cópia em `vendor`, gravado pelo sync. */
  hash?: string;
  /** Partes que a nossa camada remontou (o `check` avisa quando o shadcn as mexe). */
  remounted?: string[];
}

export interface PrimitivesRegistry {
  shadcn: { cli: string; style: string; syncedAt: string | null };
  primitives: Record<string, PrimitiveEntry>;
}

function hashOf(content: string): string {
  return `sha256-${createHash("sha256").update(content, "utf8").digest("hex")}`;
}

/**
 * Problemas do registro; vazio quando está em ordem. Cada mensagem diz o que
 * fazer: a cópia editada à mão, o `converted` sem cópia, o primitivo fora do
 * registro e a cópia que não pertence a um `converted`.
 */
export function registryProblems(input: {
  registry: PrimitivesRegistry;
  /** De `src/primitives/*.tsx`, sem teste nem `index.ts`. */
  primitiveNames: string[];
  /** Nome → conteúdo de `src/vendor/shadcn/<nome>.tsx`. */
  vendorFiles: Record<string, string>;
}): string[] {
  const { registry, primitiveNames, vendorFiles } = input;
  const problems: string[] = [];
  for (const name of primitiveNames) {
    if (!registry.primitives[name]) {
      problems.push(
        `\`src/primitives/${name}.tsx\` não está no registro (\`src/primitives/registry.json\`): marque o status`,
      );
    }
  }
  for (const [name, entry] of Object.entries(registry.primitives)) {
    if (entry.status !== "converted") continue;
    if (!primitiveNames.includes(name)) {
      problems.push(
        `\`${name}\` está \`converted\` no registro, mas falta \`src/primitives/${name}.tsx\`: escreva a camada que reexporta a cópia`,
      );
    }
    const copy = vendorFiles[name];
    if (copy === undefined) {
      problems.push(
        `\`${name}\` está \`converted\` no registro, mas falta \`src/vendor/shadcn/${name}.tsx\`: rode \`make primitives:sync NAMES=${name}\``,
      );
    } else if (hashOf(copy) !== entry.hash) {
      problems.push(
        `não edite \`src/vendor/shadcn/${name}.tsx\`; ajuste em \`src/primitives/${name}.tsx\` pela escada, ou rode \`make primitives:sync NAMES=${name}\``,
      );
    }
  }
  for (const name of Object.keys(vendorFiles)) {
    if (registry.primitives[name]?.status !== "converted") {
      problems.push(`\`src/vendor/shadcn/${name}.tsx\` não pertence a um primitivo \`converted\``);
    }
  }
  return problems;
}
