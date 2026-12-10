import type { FieldOptionGroup } from "../field-types";
import { warnOnce } from "../../../lib/dev-warning";

/** O `group` de uma opção ou sugestão: texto ou nó com o texto. */
export type OptionGroup = string | FieldOptionGroup;

/**
 * A chave que junta as opções do mesmo grupo: o texto, ou o `textValue` do
 * nó. Nó sem `textValue` (o tipo pede, mas o dado da API pode faltar) avisa
 * em dev e fica sem grupo.
 */
export function optionGroupKey(group: OptionGroup | undefined): string | undefined {
  if (typeof group !== "object") return group;
  if (typeof group.textValue === "string") return group.textValue;
  warnOnce(
    "Grupo de opção em nó sem `textValue`: a opção fica sem grupo. Passe `{ label, textValue }`, com o texto do grupo.",
  );
  return undefined;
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
