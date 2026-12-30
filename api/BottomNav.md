# BottomNav

Barra de navegação do celular, uma pílula flutuante com os itens
`mobile: true` da config: link, ação (botão) e grupo (botão que abre um
menu para cima com os filhos). Dentro de um `AppShell` com drawer `start`,
e sobrando item sem `mobile` (de qualquer tipo), o último botão "Mais" abre
a drawer. Item desabilitado fica focável, com o motivo na dica e na
descrição acessível. Fixa no fim da tela, respeitando a área segura. Os
itens têm a mesma largura (uma coluna igual por item). O rótulo (o
`shortLabel` do item, quando há) fica numa linha e corta com reticências
quando não cabe; segue a escala do breakpoint, mas não cresce com o degrau
de tamanho da pessoa (`large` e `x-large` não o aumentam; `small` ainda o
reduz). O "Mais" soma as pendências (`badge`) dos
itens que ficam nele. Com `more={false}`, não há o "Mais". O espaçamento da barra
(margem, respiro lateral, vão e distância do fim da tela) segue a mesma
regra.
`className` e `classNames` aceitam padrão pelo `KitDefaults`
(chave `BottomNav`).

```tsx
import { BottomNav } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `nav` | `NavConfig` | — | A mesma config da Drawer: entram os links com `mobile: true`. Sem ela, a `nav` do `AppShell`; sem nenhuma das duas, a barra não desenha nada (e avisa no console, em desenvolvimento). |
| `itemProps` | `NavItemPropsFn` | — | Props do elemento interativo de cada item da barra e do menu dos grupos (o link, o botão da ação ou do grupo, o item do menu): pré-carregar a rota no hover, marcar para teste. Sem ele, vale o `navItemProps` do `AppShell` (quando a `nav` vem dele). Ver `NavItemPropsFn`. @example itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })} |
| `activeId` | `string` | — | `id` do item da página aberta. Sem ele, o do `AppShell` (quando a `nav` vem dele) ou o item cujo `href` casa o `currentPath` do `KitProvider`. |
| `label` | `string` | — | Nome acessível do `<nav>`. Padrão: a mensagem `mainNavigation` do kit. |
| `classNames` | `ClassNames<BottomNavPart>` | — | Classes por parte (`bottomNavParts`); somam às do kit. |
| `more` | `boolean` | `true` | O botão "Mais", que abre a drawer `start` quando sobra item sem `mobile`. Padrão: `true`. Com `false`, a barra mostra só os itens `mobile`, para o app que dá outro caminho aos que sobram (um botão flutuante, uma tela). |
| `activeIcon` | `boolean` | `true` | Troca o ícone no item ativo: `mobileActiveIcon ?? activeIcon ?? mobileIcon ?? icon` (ver `NavItemIcons`). `false` mantém o ícone do inativo (`mobileIcon ?? icon`). Padrão: `true`; sem a prop, vale o da chave `BottomNav` dos padrões. @example <BottomNav nav={nav} activeIcon={false} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.item`
  - `data-active`: A página aberta (o link também traz `aria-current`) ou o grupo que a contém.
  - `data-disabled`: Item indisponível (`disabled`).
- `classNames.more`
- `classNames.submenu`

Tipos do kit citados: [BottomNavPart](https://geminexus.github.io/Reactify/api/tipos/BottomNavPart.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/BottomNav.json](https://geminexus.github.io/Reactify/api/BottomNav.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
