/**
 * A direção do texto em volta do elemento é da direita para a esquerda? Lê a
 * herdada do CSS ou, sem estilo computado (teste sem layout), a do `dir` mais
 * próximo. Olha o pai, porque a própria raiz pode ganhar o `dir` que a peça
 * passa adiante. Interno.
 */
export function isRtlAround(root: HTMLElement): boolean {
  const around = root.parentElement;
  if (!around) return false;
  if (getComputedStyle(around).direction === "rtl") return true;
  return around.closest("[dir]")?.getAttribute("dir") === "rtl";
}
