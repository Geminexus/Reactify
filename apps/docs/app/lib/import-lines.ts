// As linhas de import de uma página: a do topo do componente e o `.md` usam a
// mesma regra, para o leitor e o agente copiarem o mesmo import.

/** Uma peça e o módulo de onde ela sai. */
export interface ImportItem {
  name: string;
  from: string;
}

/** Uma linha de import por módulo, com as peças dele na ordem dada. */
export function importLines(items: readonly ImportItem[]): { from: string; names: string[] }[] {
  const byModule = new Map<string, string[]>();
  for (const item of items) {
    const names = byModule.get(item.from) ?? [];
    if (!names.includes(item.name)) names.push(item.name);
    byModule.set(item.from, names);
  }
  return [...byModule].map(([from, names]) => ({ from, names }));
}

/**
 * As peças que a página de um componente importa: o nome dela e as de `api`,
 * sem repetir, cada uma com o import do `ApiDoc` (a raiz do kit quando a API
 * não está carregada).
 */
export function docImports(
  name: string,
  api: readonly string[],
  apis: readonly { name: string; import: string }[],
): ImportItem[] {
  const names = [name, ...api.filter((item) => item !== name)];
  return [...new Set(names)].map((item) => ({
    name: item,
    from: apis.find((summary) => summary.name === item)?.import ?? "@geminexus/reactify",
  }));
}
