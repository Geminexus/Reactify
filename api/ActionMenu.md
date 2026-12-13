# ActionMenu

Menu de ações atrás do botão de reticências, ou de um ativador livre
(`trigger`). As destrutivas vão para o fim, separadas das demais. Sem ação
visível, não desenha nada.

```tsx
import { ActionMenu } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `trigger` | `ReactElement` | — | Elemento que abre o menu no lugar do botão de reticências ("Exportar ▾"): vira o ativador, com o papel e o estado de menu. Deve renderizar um `<button>` (um `Button` do kit, um `<button>` cru) e repassar props e ref. Os handlers dele e os do `ActionMenu` rodam os dois, e as classes somam. Padrão: o botão de reticências. |
| `className` | `string` | — | Classes extras no ativador (o botão de reticências ou o `trigger`); vencem as do kit no merge. |
| `classNames` | `ClassNames<ActionMenuPart>` | — | Classes por parte (`actionMenuParts`); somam às do kit e às dos padrões. |
| `actions` (obrigatória) | `ReadonlyArray<ActionConfig>` | — | Ações do menu, na ordem: `id`, `label`, `icon?`, `onSelect` (ou `href`), `show?` (`false` tira a ação), `disabled?` (texto vira o motivo, abaixo do rótulo), `destructive?`, `loading?` e `confirm?` (pergunta antes de rodar). |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada item (`ActionItemPropsFn`): eventos, `data-*`, `aria-*`, `className` e `style`. O kit vence no estado do item; classes somam; o clique do kit (o `onSelect`, a confirmação) roda antes do seu. @example itemProps={(action) => ({ "data-testid": `acao-${action.id}` })} |
| `slotProps` | `SlotProps<ActionMenuSlotProps>` | — | Props das subpeças do kit (`ActionMenuSlotProps`): `popup`, o lado e o alinhamento da caixa. Aceita padrão pelo `KitDefaults` (chave `ActionMenu`); a instância vence. @example <ActionMenu actions={actions} slotProps={{ popup: { align: "start" } }} /> |
| `open` | `boolean` | — | Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão: `false`. |
| `label` | `string` | — | Nome acessível do ativador; vence o `aria-label` passado ao `ActionMenu`. No botão de reticências, sem ele, vale o `moreActions` das mensagens. Com `trigger`, vira o `aria-label` só quando o elemento não tem nome próprio (texto visível, `alt`, `title`, `aria-label` ou `aria-labelledby`): use-o no `trigger` só de ícone. Num `trigger` com nome, o `label` fica de fora e avisa em dev. |
| `rounded` | `KitRounded` | — | Raio do botão de reticências no lugar do raio do papel do botão (dentro de um quadro, o raio aninhado). |
| `variant` | `KitVariant` | `"outlined"` | Estilo da superfície (vocabulário do kit). `outlined`: as ações comuns. `flat`: a ação principal da área, uma por vez. `text`: ação discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação dentro do texto, com o sublinhado da marca. `solo`: fundo neutro sem borda, com o `color` só no texto e no ícone. Padrão: `outlined`. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `disabled` | `boolean \| string` | — | Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado, mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Prefira o motivo a um botão mudo sempre que a pessoa puder resolver o bloqueio ("Sem estoque no depósito"). Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (o ativador, um item escolhido, Esc, clique fora). |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.popup`
- `classNames.item`
  - `data-variant` (`"default" | "destructive"`): `destructive`: a ação apaga ou interrompe (`destructive`); `default`: as demais.
  - `data-disabled`: A ação não roda: `disabled` (com ou sem motivo) ou `loading`.
- `classNames.icon`
- `classNames.reason`
- `classNames.separator`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ActionMenuPart](https://geminexus.github.io/Reactify/api/tipos/ActionMenuPart.md), [ActionMenuSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuSlotProps.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ActionMenu.json](https://geminexus.github.io/Reactify/api/ActionMenu.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
