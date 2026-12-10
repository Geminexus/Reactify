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
  { id: "p2", label: "Prato fundo", disabled: "Sem estoque", group: "Produtos" },
  { id: "m1", label: "Cerâmica Sol", href: "/marcas/m1", group: "Marcas" },
];

describeFieldContract({
  name: "SearchField",
  slot: "search-field",
  parts: searchFieldParts,
  states: searchFieldStates,
  // Marca do primitivo do painel (`data-chips`: o painel ancorado na moldura).
  internalAttrs: ["data-chips"],
  render: (probe) => (
    <SearchField
      {...probe}
      label="Buscar no catálogo"
      defaultValue="ca"
      items={suggestions}
      defaultOpen
      onSubmit={() => {}}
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
