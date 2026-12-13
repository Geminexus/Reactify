# Avatar

Foto de uma pessoa ou marca, com as iniciais do nome (ou o ícone `user`) de
reserva sem imagem, enquanto ela carrega e se ela falhar. O nome acessível
é o `alt` (padrão: `name`); com `alt=""`, o avatar é decorativo.

`size`, `color`, `variant`, `ring`, `rounded` e `fallback` aceitam padrão
pelo `KitDefaults` (chave `Avatar`), junto de `className`, `classNames` e
`slotProps`. O `rounded` da `global` não chega ao avatar: o raio de todos
vai na chave `Avatar`. Num `AvatarGroup` no `xs` ou no `sm`, as iniciais
ficam numa letra só.

A foto carrega preguiçosa: só começa a baixar quando o avatar chega perto
da área visível (300px antes), e a reserva fica à vista até lá. No avatar
do topo da página, passe `slotProps={{ image: { loading: "eager",
fetchPriority: "high" } }}`: a foto baixa na hora. Sem
`IntersectionObserver` (servidor, navegador antigo), carrega na hora.

```tsx
import { Avatar } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` | `string` | — | Nome da pessoa ou da marca: nome acessível e fonte das iniciais. |
| `src` | `string` | — | URL da foto. Sem ela (ou enquanto carrega, ou se falhar), aparece a reserva. |
| `srcSet` | `string` | — | As versões da foto por densidade ou largura, como no `<img>`. |
| `sizes` | `string` | — | A largura de exibição de cada versão do `srcSet`, como no `<img>`. |
| `alt` | `string` | — | Texto alternativo. Padrão: `name`. `""` deixa o avatar decorativo (fora do leitor de tela), para quando o nome já está escrito ao lado. |
| `size` (aceita breakpoint) | `Responsive<AvatarSize> \| number` | `"md"` | Lado do quadrado (ou do círculo): `xs` 24px, `sm` 32, `md` 40, `lg` 64, `xl` 96, `2xl` 128, `3xl` 160 e `4xl` 192. Aceita valor por breakpoint (`{ base: "xl", md: "2xl" }`). Um número é o lado em px, para o caso livre (`56`), seguindo a escala do kit como os nomeados; sem breakpoint. Dentro de um `AvatarGroup`, o do grupo vale quando o avatar não diz o seu. |
| `href` | `string` | — | Destino ao tocar no avatar (o perfil da pessoa): o avatar vira o link, pelo `linkRenderer` do `KitProvider`, com o nome dele (`alt`/`name`) como nome do link e o anel de foco no raio do avatar. |
| `ring` | `boolean \| KitColor` | — | Anel em volta, afastado por um fio da cor da superfície. `true`: a cor da marca (`--brand`); um tom do kit usa o sólido dele, e uma cor livre, ela mesma. |
| `color` | `KitColor` | `"neutral"` | Tom do fundo das iniciais: um tom do kit ou uma cor livre, na superfície do `variant`. No `tonal` com cor livre, o texto sai na própria cor sobre ela clareada: o AA desse par fica com o app (o `flat` escolhe preto ou branco pelo contraste). |
| `variant` | `AvatarVariant` | `"tonal"` | Superfície da reserva: `tonal` (o par apagado do `color`), `flat` (a cor cheia, para a amostra de uma cor da marca) ou `solo` (o fundo neutro `muted`, com o `color` só nas iniciais). |
| `rounded` | `KitRounded` | `"full"` | Raio. `md` ou `xl` para o logo de uma marca. |
| `fallback` | `Slot<AvatarFallbackVars>` | — | O que aparece sem imagem, enquanto ela carrega e se ela falhar. Padrão: as iniciais de `name`; sem nome, o ícone `user` do `KitProvider`. Em função, recebe `{ name, initials }` e o `renderDefault` (para somar algo às iniciais). O nome acessível continua o `alt`. |
| `badge` | `ReactNode` | — | Marca no canto do fim (presença, contagem), num anel da superfície. O estado vai em texto, não só na cor (um `sr-only` com "Online"). A posição segue a prop `rounded` (na borda do círculo com `full`, no canto com os outros): com o raio mudado só por `className`, passe também `rounded`. |
| `classNames` | `ClassNames<AvatarPart, AvatarClassState>` | — | Classes por parte (`avatarParts`): `image` (a foto), `fallback` (a reserva) e `badge` (a casa da marca). Cada parte aceita texto ou função do estado (`AvatarClassState`). A raiz segue no `className`. |
| `slotProps` | `SlotProps<AvatarSlotProps>` | — | Props das subpeças (`AvatarSlotProps`): o `<img>` em `image`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-fallback`: A reserva está à vista (sem `src`, carregando ou com erro).
- `classNames.image`
- `classNames.fallback`
- `classNames.badge`
- `classNames.link`

Tipos do kit citados: [AvatarClassState](https://geminexus.github.io/Reactify/api/tipos/AvatarClassState.md), [AvatarFallbackVars](https://geminexus.github.io/Reactify/api/tipos/AvatarFallbackVars.md), [AvatarPart](https://geminexus.github.io/Reactify/api/tipos/AvatarPart.md), [AvatarSize](https://geminexus.github.io/Reactify/api/tipos/AvatarSize.md), [AvatarSlotProps](https://geminexus.github.io/Reactify/api/tipos/AvatarSlotProps.md), [AvatarVariant](https://geminexus.github.io/Reactify/api/tipos/AvatarVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [Slot](https://geminexus.github.io/Reactify/api/tipos/Slot.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Avatar.json](https://geminexus.github.io/Reactify/api/Avatar.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
