import { describeFieldContract } from "../../../test/field-contract";
import { searchFieldParts, searchFieldStates, type SearchItem } from "../field-types";
import { SearchField } from "./search-field";

const suggestions: SearchItem[] = [
  {
    id: "p1",
    label: "Caneca esmaltada",
    description: "Cozinha",
    media: <span aria-hidden>☕</span>,
    group: "Produtos",
  },
  { id: "p3", label: "Caneca lisa", group: "Produtos", removable: true },
  { id: "p2", label: "Prato fundo", disabled: "Sem estoque", group: "Produtos" },
  { id: "m1", label: "Cerâmica Sol", href: "/marcas/m1", group: "Marcas" },
];

describeFieldContract({
  name: "SearchField",
  slot: "search-field",
  // Cada opção é o `ListItem`, com guarda própria.
  subpieceSlots: ["list-item"],
  parts: searchFieldParts,
  states: searchFieldStates,
  // Marca do primitivo do painel (`data-chips`: o painel ancorado na moldura).
  // A lista de sugestões (o `ComboboxList` do primitivo, com o prefixo da
  // peça): a caixa visível é a parte `popup`.
  internalSlots: ["search-field-list"],
  internalAttrs: ["data-chips"],
  render: (probe) => (
    <SearchField
      {...probe}
      label="Buscar no catálogo"
      defaultValue="ca"
      items={suggestions}
      defaultOpen
      onSubmit={() => {}}
      onItemRemove={() => {}}
      popupHeader="Sugestões"
      popupFooter={({ close }) => (
        <button type="button" onClick={close}>
          Fechar
        </button>
      )}
    />
  ),
  extra: [
    () => <SearchField label="Buscar" defaultValue="xyz" defaultOpen onSubmit={() => {}} />,
    () => <SearchField label="Buscar" defaultValue="ca" defaultOpen loading />,
  ],
});
