# Card

Superfície de quadro: cartão de resumo, grupo de campos, bloco de detalhe.
Raio do papel quadro (`xl`), fio de 1px no `outlined` e área de mídia,
título, conteúdo e ações. Com `headingLevel`, vira a seção da página
(`region` nomeada pelo título); com `variant="plain"`, é a seção sem quadro.

A mídia de ponta a ponta vai em `media`: a margem negativa e o raio do lado
da borda ficam no kit, em qualquer densidade. Peça encostada no padding
(bloco de código, imagem dentro do conteúdo) segue a regra do raio aninhado
do DESIGN.md: o raio do quadro menos o padding da densidade, em `calc()`
sobre os tokens (`--density-block-padding`).

`layout="horizontal"` põe a mídia à esquerda, cabeçalho e corpo no centro e
as ações à direita, uma embaixo da outra; por breakpoint
(`{ base: "vertical", md: "horizontal" }`), o cartão empilha no estreito.

É um esqueleto: `slots` troca o conteúdo de uma região (`media`, `header`,
`title`, `body`, `actions`) e mantém a caixa dela no layout.

Com `href`, o cartão inteiro é um link só, no título; com `loading`, uma
barra indeterminada corre no topo.

Quadro dentro de quadro não: a peça do kit que abriria o próprio cartão
(os filtros da tabela) sabe, pelo contexto (`useInsideCard`), que já está
num, e vira faixa separada por fio.

Com `breakpointsOf="container"`, o cartão é contêiner de breakpoint: o
`layout`, o `hide` do conteúdo e os valores por breakpoint do conteúdo
seguem a largura dele (só quando a largura vem do pai; ver a prop). Sem a
prop, seguem o escopo de fora (a tela, ou o painel, drawer ou diálogo em
volta).

`variant`, `density`, `layout`, `defaults` e `slots` aceitam padrão pelo
`KitProvider` e pelo `KitDefaults` (chave `Card`; a `global` alcança a
densidade e as variantes `outlined`, `flat`, `tonal`, `solo` e `plain`). Na mesma
chave, `className` e `classNames` somam às da instância.

```tsx
import { Card } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). Padrão: segue o escopo de fora (a tela, ou o painel, drawer ou diálogo em volta). `"container"` faz o cartão ser contêiner de breakpoint (a raiz ganha `@container`, e as variantes `@kit-md:` do conteúdo consultam a largura dele). Não é o padrão porque o `container-type: inline-size` tira a largura que vem do conteúdo: o cartão que tem a largura do que leva (item de `flex` sem largura, pai centralizado) viraria só o padding. Use quando a largura do cartão vem do pai (coluna da grade, painel, `w-full`). `"screen"` faz o conteúdo seguir a tela mesmo dentro de um contêiner. O `hide` do próprio cartão segue o escopo de fora. |
| `variant` | `CardVariant` | `"outlined"` | Superfície. `outlined` (padrão): folha com fio. `flat`: folha sem fio, sobre fundo que já a destaca. `tonal`: fundo de papel batido, sem fio; dentro dele, o tonal neutro (chip, avatar, selo) sobe um degrau (`--secondary-raised`, e o hover no `--accent-raised`) para não sumir no fundo. `solo`: fundo da superfície neutra (`muted`), sem fio; com `color`, a cor tinge só o texto. `plain`: sem superfície, sem fio e sem padding (seção solta na página). |
| `color` | `KitColor` | — | Cor da superfície: um tom do kit ou uma cor CSS livre, como no `Chip` e no `Avatar`. No `flat`, o fundo sólido na cor com o texto de contraste (preto ou branco); no `tonal`, o fundo tingido; no `outlined`, o fio e o texto na cor; no `plain`, só o texto. Com cor livre, o `tonal` e o `outlined` não pintam o texto (fica o do cartão, legível nos dois temas). No `flat` e no `tonal`, o texto de apoio segue o do cartão. Sem ela, as superfícies neutras do tema. O AA do `flat` e do `plain` com cor livre fica com quem a passa. @example <Card variant="flat" color="hsl(250 38% 24%)" title="Nº 1 da semana" /> |
| `align` | `CardAlign` | `"start"` | Alinhamento do conteúdo: `start` (padrão) ou `center` (cabeçalho em coluna, textos e ações centrados). Sai em `data-align`. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`1` a `6`). Com ele, o `title` vai num heading (`h1`–`h6`) e a raiz vira `<section>` nomeada por ele (landmark `region`). Sem ele, a raiz é um `div` e o título, um `div`. Por isso as props nativas e o `ref` são os de `HTMLElement` (`ComponentProps<"section">`), que servem aos dois. |
| `headerActions` | `ReactNode` | — | Ações alinhadas ao título, no cabeçalho (por exemplo, uma `ActionBar`). |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Espaçamento interno (escala de bloco). Sem a prop nem padrão (`KitDefaults`), segue o `data-density` do ancestral (`default` sem nenhum). Não vale para `variant="plain"`, que não tem padding. Com ela, o bloco de dentro do cartão segue o cartão (`--density-block-padding`, que a `media` lê); linha e campo seguem o ancestral. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `title` | `ReactNode` | — | Título do cartão. Para um título de seção, passe o próprio heading. |
| `subtitle` | `ReactNode` | — | Linha de apoio sob o título. |
| `actions` | `ReactNode` | — | Ações do cartão: no rodapé, alinhadas ao fim; no `horizontal`, numa coluna à direita, uma embaixo da outra, com a última (a principal, na ponta da linha) no topo. |
| `layout` (aceita breakpoint) | `Responsive<CardLayout>` | `"vertical"` | A forma: `vertical` (padrão: mídia no topo, cabeçalho, corpo e rodapé empilhados) ou `horizontal` (mídia à esquerda, com a altura do cartão; cabeçalho e corpo no centro; ações à direita, uma embaixo da outra, com a última no topo). Aceita valor por breakpoint (`{ base: "vertical", md: "horizontal" }`), resolvido por CSS no escopo do cartão: com `breakpointsOf="container"`, segue a largura do próprio cartão. O layout em vigor sai em `data-layout`. No `horizontal`, a largura da mídia vem de `--card-media-width` (padrão `min(35%, 14rem)`), que o app troca no `className` ou em `classNames.media`. O centro pede ao menos 14rem: sem largura para ele e as ações lado a lado, as ações descem para baixo do conteúdo, na largura dele. Num cartão que vive em colunas, prefira `breakpointsOf="container"` com o `layout` por breakpoint: a troca segue a largura do cartão, não a da tela. |
| `children` | `ReactNode` | — | Conteúdo do cartão, entre o cabeçalho e as ações, dentro da caixa `body` (coluna com `gap-4`; vazia, some). Classe de item da raiz (`flex-1`, `mt-auto`) não age no conteúdo: empurrar as ações para o pé vai em `classNames.actions` (`"mt-auto"`), e o espaço do conteúdo, em `classNames.body`. |
| `media` | `ReactNode` | — | Mídia de ponta a ponta, acima do cabeçalho (`<img>`, `<video>`, um quadro). O kit a leva até a borda em qualquer densidade e repete no topo o raio do quadro; o filho ocupa a largura (`w-full`), e a proporção fica com ele (`aspect-video object-cover`). No `plain`, a mídia fica arredondada, sem margem negativa. |
| `href` | `string` | — | Destino do cartão inteiro. O link fica no título (nome acessível é o título) e se estica sobre o cartão: o clique em qualquer ponto navega, e o `linkRenderer` do `KitProvider` desenha o link. As `actions` e o `headerActions` ficam acima dele e não navegam. Controle posto no conteúdo fica sob o link: leve-o às ações ou dê a ele `relative z-1`. Exige `title`. |
| `loading` | `boolean` | `false` | Carregando: barra indeterminada no topo do cartão (o `Progress` do kit, anunciada como `messages.loading`) e `aria-busy` na raiz. O conteúdo segue à mostra. |
| `prependIcon` | `ReactNode` | — | Ícone à frente do título, numa caixa tonal (`<TruckIcon aria-hidden />`, de qualquer biblioteca). O kit dimensiona o ícone por CSS. |
| `className` | `string` | — | Classes da raiz (sombra, margem, fio de separação). |
| `classNames` | `ClassNames<CardPart>` | — | Classes por parte (`cardParts`): `media`, `header`, `prependIcon`, `title`, `subtitle`, `headerActions`, `body`, `actions` e `loader`. Somam às do kit e às dos padrões; no conflito, vence a daqui. |
| `slotProps` | `SlotProps<CardSlotProps>` | — | Props da subpeça `progress` (`CardSlotProps`), somadas às do cartão: o tamanho, a cor e as classes da barra do `loading`. @example <Card loading title="Pedido" slotProps={{ progress: { color: "success" } }} /> |
| `slots` | `Slots<{ media: { media: ReactNode; }; header: { title: ReactNode; subtitle: ReactNode; }; title: { title: ReactNode; }; body: { children: ReactNode; }; actions: { actions: ReactNode; }; }>` | — | Conteúdo das partes, para usar o cartão como esqueleto e trocar uma região: `media`, `header` (o cabeçalho inteiro: ícone, textos e `headerActions`), `title` (o texto do título, dentro do link do cartão clicável), `body` (o conteúdo) e `actions` (o rodapé). Cada slot recebe a prop da parte (`{ title }`, `{ children }`…) e o padrão (`renderDefault`); o kit mantém a caixa da parte, com a posição no layout e as classes dela. O slot desenha a parte mesmo sem a prop; `null` a tira. |
| `defaults` | `KitDefaults` | — | Padrões para o conteúdo do cartão: o Card os aplica com um `KitDefaults` em volta dos filhos, por cima dos de fora. Vence o `defaults` da chave `Card` dos padrões (substitui, não soma). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `() => void` | Ação do cartão inteiro na mesma tela (abrir o detalhe, escolher): o título vira um botão que se estica sobre o cartão, como o do `ListItem` (nome acessível é o título, o único elemento focável). As `actions` e o `headerActions` ficam acima dele. Exige `title`; com `href` junto, vale o `href` (aviso em dev). Por isso o `onClick` não chega à raiz: o clique nativo na raiz vai pelo `onClickCapture`. @example <Card title="Pedido 1042" subtitle="3 itens" onClick={() => abrir("1042")} /> |

## Slots

- `slots.media`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ media: ReactNode; }>`
- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; subtitle: ReactNode; }>`
- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.body`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ children: ReactNode; }>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ actions: ReactNode; }>`

## Partes

- `className`
  - `data-variant` (`"outlined" | "flat" | "tonal" | "solo" | "plain"`): A superfície em vigor (`variant`).
  - `data-color`: Com `color`: o tom do kit ou a cor livre dada.
  - `data-align` (`"start" | "center"`): O alinhamento do conteúdo (`align`).
  - `data-loading`: Carregando (`loading`), com a barra no topo e `aria-busy`.
  - `data-layout` (`"vertical" | "horizontal"`): O layout em vigor: o `layout` resolvido pelo breakpoint (da tela ou do contêiner, como o desenho). No servidor e antes da medida, vale o da `base`.
- `classNames.media`
- `classNames.header`
- `classNames.prependIcon`
- `classNames.title`
- `classNames.subtitle`
- `classNames.headerActions`
- `classNames.body`
- `classNames.actions`
- `classNames.loader`

Tipos do kit citados: [CardAlign](https://geminexus.github.io/Reactify/api/tipos/CardAlign.md), [CardLayout](https://geminexus.github.io/Reactify/api/tipos/CardLayout.md), [CardPart](https://geminexus.github.io/Reactify/api/tipos/CardPart.md), [CardSlotProps](https://geminexus.github.io/Reactify/api/tipos/CardSlotProps.md), [CardVariant](https://geminexus.github.io/Reactify/api/tipos/CardVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Card.json](https://geminexus.github.io/Reactify/api/Card.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
