// Os ids dos exemplos, sem dependência: o `content-source.ts` (no Node, na
// config) e o registro dos exemplos (no navegador) leem daqui.

/** O arquivo de um exemplo: `<slug do componente>/<nome>.example.tsx`. */
export const EXAMPLE_FILE = /^([^/]+)\/([^/]+)\.example\.tsx$/;

/**
 * O caminho de um arquivo dentro de `examples/` (`button/dados.ts`), a partir
 * de um import do MDX (`../../../examples/button/dados.ts?raw`) ou de uma
 * chave do `import.meta.glob` (`../../examples/button/dados.ts`), sem a
 * consulta. `undefined` quando o caminho não passa por `examples/`.
 */
export function examplePath(specifier: string): string | undefined {
  return /(?:^|\/)examples\/([^?]+)/.exec(specifier)?.[1];
}

/** O id do arquivo de exemplo (`button/acoes.example.tsx` → `button-acoes`), ou `undefined`. */
export function exampleIdOf(file: string): string | undefined {
  const match = EXAMPLE_FILE.exec(file);
  return match ? `${match[1]}-${match[2]}` : undefined;
}

/**
 * Os ids dos exemplos (`button-acoes-do-pedido`) a partir dos arquivos de
 * `examples/` (`button/acoes-do-pedido.example.tsx`); outros arquivos da
 * pasta (dados, peças do exemplo) ficam de fora. Dois arquivos com o mesmo
 * id lançam erro: a rota `/_exemplo/<id>` abriria um deles só.
 */
export function exampleIds(files: readonly string[]): string[] {
  const owners = new Map<string, string>();
  for (const file of files) {
    const match = EXAMPLE_FILE.exec(file);
    if (!match) continue;
    const id = `${match[1]}-${match[2]}`;
    const other = owners.get(id);
    if (other) {
      throw new Error(
        `examples/${file}: o id "${id}" já é de examples/${other}. Renomeie um dos dois.`,
      );
    }
    owners.set(id, file);
  }
  return [...owners.keys()];
}
