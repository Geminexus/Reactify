# ActionMenuProps

As props nativas do botão (`id`, `data-*`, `aria-*`, handlers) vão ao
botão de reticências ou, com `trigger`, ao elemento dado. As de estilo
(`variant`, `color`, `disabled` com motivo) valem só no botão de
reticências: com `trigger`, ficam de fora e avisam em dev (estilize e
desabilite o próprio elemento). Props de botão-link
(`href`, `target`, `render`) e de estado do `Button` (`loading`, `success`)
ficam de fora: o ativador só abre o menu.

```tsx
import type { ActionMenuProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ActionMenuProps
  extends
    Omit<ComponentProps<"button">, "children" | "onClick" | "className" | "color" | "disabled">,
    Pick<ButtonProps, "variant" | "color" | "disabled">,
    KitCommonProps {
  /**
   * Elemento que abre o menu no lugar do botão de reticências ("Exportar ▾"):
   * vira o ativador, com o papel e o estado de menu. Deve renderizar um
   * `<button>` (um `Button` do kit, um `<button>` cru) e repassar props e ref.
   * Os handlers dele e os do `ActionMenu` rodam os dois, e as classes somam.
   * Padrão: o botão de reticências.
   */
  trigger?: ReactElement;
  /** Classes extras no ativador (o botão de reticências ou o `trigger`); vencem as do kit no merge. */
  className?: string;
  /** Classes por parte (`actionMenuParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionMenuPart>;
  /**
   * Ações do menu, na ordem: `id`, `label`, `icon?`, `onSelect` (ou `href`),
   * `show?` (`false` tira a ação), `disabled?` (texto vira o motivo, abaixo
   * do rótulo), `destructive?`, `loading?` e `confirm?` (pergunta antes de rodar).
   */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * Props do elemento de cada item (`ActionItemPropsFn`): eventos, `data-*`,
   * `aria-*`, `className` e `style`. O kit vence no estado do item; classes
   * somam; o clique do kit (o `onSelect`, a confirmação) roda antes do seu.
   *
   * @example
   * itemProps={(action) => ({ "data-testid": `acao-${action.id}` })}
   */
  itemProps?: ActionItemPropsFn;
  /**
   * Props das subpeças do kit (`ActionMenuSlotProps`): `popup`, o lado e o
   * alinhamento da caixa. Aceita padrão pelo `KitDefaults` (chave
   * `ActionMenu`); a instância vence.
   *
   * @example
   * <ActionMenu actions={actions} slotProps={{ popup: { align: "start" } }} />
   */
  slotProps?: SlotProps<ActionMenuSlotProps>;
  /** Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (o ativador, um item escolhido, Esc, clique fora). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Nome acessível do ativador; vence o `aria-label` passado ao `ActionMenu`.
   * No botão de reticências, sem ele, vale o `moreActions` das mensagens. Com
   * `trigger`, vira o `aria-label` só quando o elemento não tem nome próprio
   * (texto visível, `alt`, `title`, `aria-label` ou `aria-labelledby`): use-o
   * no `trigger` só de ícone. Num `trigger` com nome, o `label` fica de fora
   * e avisa em dev.
   */
  label?: string;
  /** Raio do botão de reticências no lugar do raio do papel do botão (dentro de um quadro, o raio aninhado). */
  rounded?: KitRounded;
}
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ActionMenuPart](https://geminexus.github.io/Reactify/api/tipos/ActionMenuPart.md), [ActionMenuSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuSlotProps.md), [ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Citado pelos tipos

[ActionBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarSlotProps.md), [DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md), [ListItemActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ListItemActionMenuProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionMenuProps.json](https://geminexus.github.io/Reactify/api/types/ActionMenuProps.json).
