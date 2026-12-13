# CardProps

```tsx
import type { CardProps } from "@geminexus/reactify";
```

## Definição

```ts
interface CardProps
  extends
    Omit<ComponentProps<"section">, "title" | "className" | "children" | "onClick" | "color">,
    KitCommonProps {
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * Padrão: segue o escopo de fora (a tela, ou o painel, drawer ou diálogo em
   * volta). `"container"` faz o cartão ser contêiner de breakpoint (a raiz
   * ganha `@container`, e as variantes `@kit-md:` do conteúdo consultam a
   * largura dele). Não é o padrão porque o `container-type: inline-size` tira
   * a largura que vem do conteúdo: o cartão que tem a largura do que leva
   * (item de `flex` sem largura, pai centralizado) viraria só o padding. Use
   * quando a largura do cartão vem do pai (coluna da grade, painel, `w-full`).
   * `"screen"` faz o conteúdo seguir a tela mesmo dentro de um contêiner. O
   * `hide` do próprio cartão segue o escopo de fora.
   */
  breakpointsOf?: "screen" | "container";
  /**
   * Superfície. `outlined` (padrão): folha com fio. `flat`: folha sem fio,
   * sobre fundo que já a destaca. `tonal`: fundo de papel batido, sem fio;
   * dentro dele, o tonal neutro (chip, avatar, selo) sobe um degrau
   * (`--secondary-raised`, e o hover no `--accent-raised`) para não sumir
   * no fundo. `solo`: fundo da superfície neutra (`muted`), sem fio; com
   * `color`, a cor tinge só o texto. `plain`: sem superfície, sem fio e sem padding (seção solta
   * na página).
   *
   * @default "outlined"
   */
  variant?: CardVariant;
  /**
   * Cor da superfície: um tom do kit ou uma cor CSS livre, como no `Chip` e
   * no `Avatar`. No `flat`, o fundo sólido na cor com o texto de contraste
   * (preto ou branco); no `tonal`, o fundo tingido; no `outlined`, o fio e o
   * texto na cor; no `plain`, só o texto. Com cor livre, o `tonal` e o
   * `outlined` não pintam o texto (fica o do cartão, legível nos dois
   * temas). No `flat` e no `tonal`, o texto de apoio segue o do cartão. Sem
   * ela, as superfícies neutras do tema. O AA do `flat` e do `plain` com
   * cor livre fica com quem a passa.
   *
   * @example
   * <Card variant="flat" color="hsl(250 38% 24%)" title="Nº 1 da semana" />
   */
  color?: KitColor;
  /**
   * Alinhamento do conteúdo: `start` (padrão) ou `center` (cabeçalho em
   * coluna, textos e ações centrados). Sai em `data-align`.
   */
  align?: CardAlign;
  /**
   * Nível do título (`1` a `6`). Com ele, o `title` vai num heading (`h1`–`h6`)
   * e a raiz vira `<section>` nomeada por ele (landmark `region`). Sem ele, a
   * raiz é um `div` e o título, um `div`. Por isso as props nativas e o `ref`
   * são os de `HTMLElement` (`ComponentProps<"section">`), que servem aos dois.
   */
  headingLevel?: HeadingLevel;
  /** Ações alinhadas ao título, no cabeçalho (por exemplo, uma `ActionBar`). */
  headerActions?: ReactNode;
  /**
   * Espaçamento interno (escala de bloco). Sem a prop nem padrão (`KitDefaults`), segue o `data-density`
   * do ancestral (`default` sem nenhum). Não vale para `variant="plain"`, que
   * não tem padding. Com ela, o bloco de dentro do cartão segue o cartão
   * (`--density-block-padding`, que a `media` lê); linha e campo seguem o
   * ancestral. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`),
   * resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /** Título do cartão. Para um título de seção, passe o próprio heading. */
  title?: ReactNode;
  /** Linha de apoio sob o título. */
  subtitle?: ReactNode;
  /**
   * Ações do cartão: no rodapé, alinhadas ao fim; no `horizontal`, numa coluna
   * à direita, uma embaixo da outra, com a última (a principal, na ponta da
   * linha) no topo.
   */
  actions?: ReactNode;
  /**
   * A forma: `vertical` (padrão: mídia no topo, cabeçalho, corpo e rodapé
   * empilhados) ou `horizontal` (mídia à esquerda, com a altura do cartão;
   * cabeçalho e corpo no centro; ações à direita, uma embaixo da outra, com a
   * última no topo).
   * Aceita valor por breakpoint (`{ base: "vertical", md: "horizontal" }`),
   * resolvido por CSS no escopo do cartão: com `breakpointsOf="container"`,
   * segue a largura do próprio cartão. O layout em vigor sai em `data-layout`.
   * No `horizontal`, a largura da mídia vem de `--card-media-width` (padrão
   * `min(35%, 14rem)`), que o app troca no `className` ou em `classNames.media`.
   * O centro pede ao menos 14rem: sem largura para ele e as ações lado a lado,
   * as ações descem para baixo do conteúdo, na largura dele. Num cartão que
   * vive em colunas, prefira `breakpointsOf="container"` com o `layout` por
   * breakpoint: a troca segue a largura do cartão, não a da tela.
   */
  layout?: Responsive<CardLayout>;
  /**
   * Conteúdo do cartão, entre o cabeçalho e as ações, dentro da caixa `body`
   * (coluna com `gap-4`; vazia, some). Classe de item da raiz (`flex-1`,
   * `mt-auto`) não age no conteúdo: empurrar as ações para o pé vai em
   * `classNames.actions` (`"mt-auto"`), e o espaço do conteúdo, em
   * `classNames.body`.
   */
  children?: ReactNode;
  /**
   * Mídia de ponta a ponta, acima do cabeçalho (`<img>`, `<video>`, um quadro).
   * O kit a leva até a borda em qualquer densidade e repete no topo o raio do
   * quadro; o filho ocupa a largura (`w-full`), e a proporção fica com ele
   * (`aspect-video object-cover`). No `plain`, a mídia fica arredondada, sem
   * margem negativa.
   */
  media?: ReactNode;
  /**
   * Destino do cartão inteiro. O link fica no título (nome acessível é o
   * título) e se estica sobre o cartão: o clique em qualquer ponto navega,
   * e o `linkRenderer` do `KitProvider` desenha o link. As `actions` e o
   * `headerActions` ficam acima dele e não navegam. Controle posto no
   * conteúdo fica sob o link: leve-o às ações ou dê a ele `relative z-1`.
   * Exige `title`.
   */
  href?: string;
  /**
   * Ação do cartão inteiro na mesma tela (abrir o detalhe, escolher): o
   * título vira um botão que se estica sobre o cartão, como o do `ListItem`
   * (nome acessível é o título, o único elemento focável). As `actions` e o
   * `headerActions` ficam acima dele. Exige `title`; com `href` junto, vale o
   * `href` (aviso em dev). Por isso o `onClick` não chega à raiz: o clique
   * nativo na raiz vai pelo `onClickCapture`.
   *
   * @example
   * <Card title="Pedido 1042" subtitle="3 itens" onClick={() => abrir("1042")} />
   */
  onClick?: () => void;
  /**
   * Carregando: barra indeterminada no topo do cartão (o `Progress` do kit,
   * anunciada como `messages.loading`) e `aria-busy` na raiz. O conteúdo
   * segue à mostra.
   */
  loading?: boolean;
  /**
   * Ícone à frente do título, numa caixa tonal (`<TruckIcon aria-hidden />`,
   * de qualquer biblioteca). O kit dimensiona o ícone por CSS.
   */
  prependIcon?: ReactNode;
  /** Classes da raiz (sombra, margem, fio de separação). */
  className?: string;
  /**
   * Classes por parte (`cardParts`): `media`, `header`, `prependIcon`,
   * `title`, `subtitle`, `headerActions`, `body`, `actions` e `loader`. Somam
   * às do kit e às dos padrões; no conflito, vence a daqui.
   */
  classNames?: ClassNames<CardPart>;
  /**
   * Props da subpeça `progress` (`CardSlotProps`), somadas às do cartão: o
   * tamanho, a cor e as classes da barra do `loading`.
   *
   * @example
   * <Card loading title="Pedido" slotProps={{ progress: { color: "success" } }} />
   */
  slotProps?: SlotProps<CardSlotProps>;
  /**
   * Conteúdo das partes, para usar o cartão como esqueleto e trocar uma
   * região: `media`, `header` (o cabeçalho inteiro: ícone, textos e
   * `headerActions`), `title` (o texto do título, dentro do link do cartão
   * clicável), `body` (o conteúdo) e `actions` (o rodapé). Cada slot recebe a
   * prop da parte (`{ title }`, `{ children }`…) e o padrão (`renderDefault`);
   * o kit mantém a caixa da parte, com a posição no layout e as classes dela.
   * O slot desenha a parte mesmo sem a prop; `null` a tira.
   */
  slots?: Slots<{
    media: { media: ReactNode };
    header: { title: ReactNode; subtitle: ReactNode };
    title: { title: ReactNode };
    body: { children: ReactNode };
    actions: { actions: ReactNode };
  }>;
  /**
   * Padrões para o conteúdo do cartão: o Card os aplica com um `KitDefaults`
   * em volta dos filhos, por cima dos de fora. Vence o `defaults` da chave
   * `Card` dos padrões (substitui, não soma).
   */
  defaults?: KitDefaults;
}
```

Tipos do kit citados: [CardAlign](https://geminexus.github.io/Reactify/api/tipos/CardAlign.md), [CardLayout](https://geminexus.github.io/Reactify/api/tipos/CardLayout.md), [CardPart](https://geminexus.github.io/Reactify/api/tipos/CardPart.md), [CardSlotProps](https://geminexus.github.io/Reactify/api/tipos/CardSlotProps.md), [CardVariant](https://geminexus.github.io/Reactify/api/tipos/CardVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Citado pelos tipos

[FormBuilderSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormBuilderSlotProps.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TableFiltersSlotProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CardProps.json](https://geminexus.github.io/Reactify/api/types/CardProps.json).
