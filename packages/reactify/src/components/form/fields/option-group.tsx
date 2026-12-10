import type { FieldOptionGroup } from "../field-types";

/** O `group` de uma opção ou sugestão: texto ou nó com o texto. */
export type OptionGroup = string | FieldOptionGroup;

/** A chave que junta as opções do mesmo grupo: o texto, ou o `textValue` do nó. */
export function optionGroupKey(group: OptionGroup | undefined): string | undefined {
  return typeof group === "object" ? group.textValue : group;
}

/**
 * O conteúdo do cabeçalho de um grupo: o texto, ou o nó à vista com o
 * `textValue` só para o leitor de tela (o nome do grupo é o texto, sem o que
 * mais o nó desenha).
 */
export function OptionGroupLabel({ group }: { group: OptionGroup }) {
  if (typeof group !== "object") return <>{group}</>;
  return (
    <>
      <span aria-hidden="true">{group.label}</span>
      <span className="sr-only">{group.textValue}</span>
    </>
  );
}
