import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { List, listParts, listStates } from "./list";
import { ListItem } from "./list-item";
import { ListItemTitle } from "./list-item-parts";

const actions = [{ id: "edit", label: "Editar", onSelect: () => {} }];
const customers = [
  { id: "cl_1", name: "Padaria Central" },
  { id: "cl_2", name: "Livraria do Bairro" },
];

describePieceContract({
  name: "List",
  slot: "list",
  parts: listParts,
  states: listStates,
  // `list-item*` é o `ListItem` (a guarda dele cobre as partes do item).
  subpieceSlots: ["list-item", "query-state", "skeleton", "button"],
  render: (probe) => (
    <List
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da List é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      ordered
      layout="media"
      label="Clientes"
      items={customers}
      render={(row) => ({
        id: row.id,
        title: row.name,
        description: "Cliente desde 2020",
        media: "PC",
        details: "Última compra ontem",
        status: "Ativo",
        actions,
        selected: row.id === "cl_2",
        href: `/clientes/${row.id}`,
      })}
    />
  ),
  extra: [
    // Vazio e carregando: a raiz é a mesma `div`.
    () => <List label="Clientes" items={[]} render={() => ({ id: "x", title: "x" })} />,
    () => <List label="Clientes" items={[]} loading render={() => ({ id: "x", title: "x" })} />,
    () => (
      <List
        label="Clientes"
        layout="grid"
        items={customers}
        getItemId={(row) => row.id}
        renderItem={(row) => (
          <ListItem disabled="Sem estoque">
            <ListItemTitle>{row.name}</ListItemTitle>
          </ListItem>
        )}
      />
    ),
    // A capa no cartão da grade.
    () => (
      <List
        label="Clientes"
        layout="grid"
        items={customers}
        render={(row) => ({
          id: row.id,
          title: row.name,
          cover: <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />,
        })}
      />
    ),
    // A área do fim da rolagem infinita: carregando mais, o erro e o fim.
    () => (
      <List
        label="Clientes"
        layout="grid"
        items={customers}
        render={(row) => ({ id: row.id, title: row.name })}
        hasMore
        loadingMore
        onEndReached={() => {}}
      />
    ),
    () => (
      <List
        label="Clientes"
        items={customers}
        render={(row) => ({ id: row.id, title: row.name })}
        hasMore
        loadMoreError={new Error("falhou")}
        onEndReached={() => {}}
      />
    ),
    () => (
      <List
        label="Clientes"
        items={customers}
        render={(row) => ({ id: row.id, title: row.name })}
        hasMore={false}
        onEndReached={() => {}}
      />
    ),
  ],
});
