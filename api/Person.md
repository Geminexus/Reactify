# Person

Uma pessoa (ou conta, cliente, empresa) em linha: avatar, nome e uma linha
de apoio. O avatar sai do `name` (as iniciais) ou do `src`, e é decorativo:
o nome já está escrito ao lado. Texto longo corta com reticências e abre
inteiro na dica. Com `href`, a pessoa inteira é um link.

`size`, `layout`, `color`, `className`, `classNames` e `slotProps` aceitam
padrão pelo `KitDefaults` (chave `Person`).

```tsx
import { Person } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` (obrigatória) | `string` | — | Nome da pessoa, da conta ou da empresa: o texto principal e a fonte das iniciais. |
| `description` | `ReactNode` | — | A linha de apoio sob o nome: e-mail, cargo, cidade. Texto longo corta com reticências e abre inteiro na dica (`TruncatedText`); um nó (um link, um `Chip`) só corta. |
| `src` | `string` | — | URL da foto. Sem ela (ou se falhar), as iniciais do `name`. |
| `avatar` | `ReactNode \| false` | — | O avatar no lugar do padrão (um ícone, o logo já pronto); `false` tira o avatar e deixa só o texto. |
| `badge` | `ReactNode` | — | Marca no canto do avatar (presença, contagem): um `StatusDot`, um `Badge`. O estado vai em texto para o leitor de tela (o `label` do `StatusDot`), não só na cor. @example <Person name="Renata Souza" badge={<StatusDot color="success" label="Online" />} /> |
| `color` | `KitColor` | `"neutral"` | Tom do fundo das iniciais: um tom do kit ou uma cor livre. Padrão: `"neutral"`. |
| `size` | `PersonSize` | `"md"` | `sm`: avatar de 32px, para célula de tabela e linha densa. `md` (padrão): 40px. `lg`: 48px, para o topo de um painel. No `layout="vertical"`, o avatar sobe um degrau (48, 64 e 96px). |
| `layout` | `PersonLayout` | `"horizontal"` | `horizontal` (padrão): avatar ao lado do texto. `vertical`: avatar em cima e o texto centrado, para o cartão de perfil. |
| `reverse` | `boolean` | `false` | O avatar no fim da linha, com o texto alinhado ao fim (a pessoa no canto de um cabeçalho). |
| `meta` | `ReactNode` | — | Conteúdo no fim da linha, depois do texto: um `Chip` de papel, a data, um ícone. No `vertical`, fica embaixo. |
| `href` | `string` | — | Destino ao tocar (o perfil): a pessoa inteira vira um link só, pelo `linkRenderer` do `KitProvider`, com o nome como nome do link. |
| `loading` | `boolean` | `false` | Carregando: o esqueleto com a mesma caixa (avatar e duas linhas), sem salto ao chegar. |
| `classNames` | `ClassNames<PersonPart>` | — | Classes por parte (`personParts`); somam às do kit e às dos padrões. |
| `slotProps` | `SlotProps<PersonSlotProps>` | — | Props das subpeças (`PersonSlotProps`): o `Avatar` em `avatar`. |
| `ref` | `Ref<HTMLDivElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-layout` (`"horizontal" | "vertical"`): A forma em vigor (`layout`).
  - `data-size` (`"sm" | "md" | "lg"`): O tamanho (`size`).
  - `data-reverse`: O avatar vai para o fim da linha (`reverse`).
  - `data-loading`: Carregando: o esqueleto no lugar da pessoa.
- `classNames.avatar`
- `classNames.body`
- `classNames.name`
- `classNames.description`
- `classNames.meta`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [PersonLayout](https://geminexus.github.io/Reactify/api/tipos/PersonLayout.md), [PersonPart](https://geminexus.github.io/Reactify/api/tipos/PersonPart.md), [PersonSize](https://geminexus.github.io/Reactify/api/tipos/PersonSize.md), [PersonSlotProps](https://geminexus.github.io/Reactify/api/tipos/PersonSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Person.json](https://geminexus.github.io/Reactify/api/Person.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
