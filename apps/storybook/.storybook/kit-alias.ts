/**
 * Alias do kit para o fonte: raiz e subcaminhos públicos.
 *
 * As stories importam o kit como o consumidor (`@geminexus/reactify…`), e a
 * vitrine resolve esses nomes direto em `srcDir`, sem build: a edição no
 * pacote chega à vitrine pelo HMR.
 *
 * @example
 * resolve: { alias: kitAlias(path.resolve(import.meta.dirname, "../../../packages/reactify/src")) }
 */
export function kitAlias(srcDir: string): { find: RegExp; replacement: string }[] {
  return [
    // `@geminexus/reactify` → o `index.ts` da raiz.
    { find: /^@geminexus\/reactify$/, replacement: `${srcDir}/index.ts` },
    // `@geminexus/reactify/<sub>` → `<srcDir>/<sub>` (o Vite resolve a extensão
    // e o `index.ts` de pasta, como em `primitives`).
    { find: /^@geminexus\/reactify\/(.+)$/, replacement: `${srcDir}/$1` },
  ];
}
