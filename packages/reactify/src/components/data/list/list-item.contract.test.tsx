import { describePieceContract } from "../../../test/piece-contract";
import { ListItem, listItemParts, listItemStates } from "./list-item";
import {
  ListItemActions,
  ListItemDescription,
  ListItemDetails,
  ListItemMedia,
  ListItemMeta,
  ListItemPosition,
  ListItemStatus,
  ListItemTitle,
  ListRowContext,
} from "./list-item-parts";

const actions = [{ id: "edit", label: "Editar", onSelect: () => {} }];

describePieceContract({
  name: "ListItem",
  slot: "list-item",
  parts: listItemParts,
  states: listItemStates,
  // Moldura interna: o texto do `disabled="motivo"` e o extra da forma por props.
  internalSlots: ["list-item-reason", "list-item-extra"],
  render: (probe) => (
    <ListItem
      {...probe}
      href="/produtos/42"
      textValue="Cadeira de escritório"
      selected
      disabled="Sem estoque"
    >
      <ListItemPosition>1</ListItemPosition>
      <ListItemMedia accent="success">CAD</ListItemMedia>
      <ListItemTitle>Cadeira de escritório</ListItemTitle>
      <ListItemDescription>Móveis Alfa</ListItemDescription>
      <ListItemDetails>Observação</ListItemDetails>
      <ListItemMeta>há 2 dias</ListItemMeta>
      <ListItemStatus>Em estoque</ListItemStatus>
      <ListItemActions actions={actions} />
    </ListItem>
  ),
  extra: [
    () => (
      <ListItem
        title="Pedido 1042"
        description="Entrega"
        meta="2d"
        status="Pago"
        actions={<span />}
      >
        extra
      </ListItem>
    ),
    () => (
      <ListRowContext value={{ layout: "simple", divider: "inset" }}>
        <ul>
          <ListItem title="Pedido 1042" onClick={() => {}} />
        </ul>
      </ListRowContext>
    ),
  ],
});
