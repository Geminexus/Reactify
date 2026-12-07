# NavList

Lista da navegação por config (uso interno da Drawer). Os links vêm do
`linkRenderer` do `KitProvider`, com `aria-current="page"` no ativo. O
grupo abre os filhos como flyout (no hover, no clique e no Enter; Esc
fecha e devolve o foco) ou como acordeão (aberto de início quando contém
a página aberta).

```tsx
import { NavList } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `nav` (obrigatória) | `NavConfig` | — | As seções e os itens (`NavConfig`). |
| `activeId` | `string` | — | `id` do item da página aberta; o grupo que o contém fica marcado. Sem ele, vale o item cujo `href` casa o `currentPath` do `KitProvider`. |
| `submenu` | `"flyout" \| "accordion"` | `"accordion"` | Como o grupo abre os filhos: menu ao lado (`flyout`) ou painel embaixo (`accordion`, o padrão). Sem a prop, vale o da chave `NavList` dos padrões. |
| `collapsed` | `boolean` | `false` | Rail recolhido: só os ícones. O rótulo vira o nome acessível do link (e dica no hover e no foco), com a contagem do `badge` quando passa de zero (`navItemWithCount`), e o grupo abre sempre como flyout, com o rótulo dele no topo. |
| `label` | `string` | — | Nome acessível do `<nav>`. Sem ele, o `mainNavigation` das mensagens. |
| `className` | `string` | — | Classes extras da raiz (o `<nav>`); somam às do kit e às da parte `nav`. |
| `classNames` | `ClassNames<NavListPart, NavListClassState>` | — | Classes por parte (`navListParts`); somam às do kit. Cada parte aceita texto ou função do estado (`NavListClassState`): `{ item: ({ active }) => (active ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.nav`
- `classNames.sectionLabel`
- `classNames.item`
  - `data-active`: A página aberta, ou o grupo que a contém (o link também traz `aria-current`).
  - `data-disabled`: Item indisponível (`disabled`), focável e sem navegar.
- `classNames.submenu`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavListClassState](https://geminexus.github.io/Reactify/api/tipos/NavListClassState.md), [NavListPart](https://geminexus.github.io/Reactify/api/tipos/NavListPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/NavList.json](https://geminexus.github.io/Reactify/api/NavList.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
