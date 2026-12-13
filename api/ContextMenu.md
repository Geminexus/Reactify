# ContextMenu

Menu de ações aberto pelo clique direito ou pelo toque longo numa área, com
as mesmas `ActionConfig` do `ActionMenu`. É atalho: o clique direito não se
descobre e o leitor de tela não sabe que há menu, então as ações seguem
alcançáveis por um `ActionMenu` ou botão à vista. Sem ação visível, desenha
só a área.

```tsx
import { ContextMenu } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `actions` (obrigatória) | `ReadonlyArray<ActionConfig>` | — | Ações do menu, no mesmo formato do `ActionMenu` (`ActionConfig`): `show`, `disabled` com motivo, `destructive` (no fim, separada), `loading`, `confirm` e `href`. |
| `children` (obrigatória) | `ReactElement` | — | A área que abre o menu pelo clique direito ou pelo toque longo (a linha do pedido, o cartão do arquivo). Deve ser um elemento DOM (`<div>`, `<li>`), ou um componente que repasse props e ref ao elemento: é nele que o menu liga os eventos. Deixe a área focável (`tabIndex={0}`) para Shift+F10 e a tecla de menu abrirem o menu no Windows e no Linux. No macOS e no leitor de tela, o caminho é um `ActionMenu` à vista com as mesmas ações; com ele na área, tire o `tabIndex` dela, para não somar duas paradas de Tab por linha. |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada item (`ActionItemPropsFn`), como no `ActionMenu`: o kit vence no estado do item; classes somam; o clique do kit roda antes do seu. @example itemProps={(action) => ({ "data-testid": `acao-${action.id}` })} |
| `open` | `boolean` | — | Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão: `false`. |
| `disabled` | `boolean` | — | Desliga o menu: o clique direito volta a abrir o menu do navegador. |
| `className` | `string` | — | Classes extras na área que abre o menu. |
| `classNames` | `ClassNames<ContextMenuPart>` | — | Classes por parte (`contextMenuParts`); somam às do kit e às dos padrões. |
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

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContextMenuPart](https://geminexus.github.io/Reactify/api/tipos/ContextMenuPart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ContextMenu.json](https://geminexus.github.io/Reactify/api/ContextMenu.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
