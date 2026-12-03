import {
  Controls,
  Markdown,
  Primary,
  Stories,
  Subtitle,
  Title,
  useOf,
} from "@storybook/addon-docs/blocks";

/**
 * Página de docs padrão do kit, na ordem da primeira dobra: título, a linha de
 * propósito, o quadro do exemplo e só então "Quando usar / Quando não usar",
 * controles e os demais exemplos.
 *
 * A linha de propósito é o primeiro parágrafo de `description.component` (ou
 * `docs.subtitle`, quando a story o define); o resto da descrição vem abaixo do
 * exemplo. Quem precisa de outra ordem define `docs.page` (ver o Button).
 */
export function KitDocsPage() {
  const resolved = useOf("meta", ["meta"]);
  const docs = resolved.preparedMeta.parameters.docs as
    { subtitle?: string; description?: { component?: string } } | undefined;
  const description = docs?.description?.component ?? "";
  const [first, ...rest] = description.split(/\n\s*\n/);
  // Com `subtitle`, a descrição inteira é o "quando usar"; sem ele, o primeiro
  // parágrafo é o propósito.
  const purpose = docs?.subtitle ? undefined : first;
  const usage = (docs?.subtitle ? description : rest.join("\n\n")).trim();

  return (
    <>
      <Title />
      {docs?.subtitle ? (
        <Subtitle />
      ) : (
        purpose && (
          <div className="kit-purpose">
            <Markdown>{purpose}</Markdown>
          </div>
        )
      )}
      <Primary />
      {usage && <Markdown>{usage}</Markdown>}
      <Controls />
      <Stories title="Exemplos" includePrimary={false} />
    </>
  );
}
