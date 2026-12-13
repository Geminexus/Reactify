# PaginationProps

```tsx
import type { PaginationProps } from "@geminexus/reactify";
```

## Definição

```ts
interface PaginationProps extends Omit<ComponentProps<"nav">, "children">, KitCommonProps {
  /**
   * Página atual, a partir de 1 (controlado: quem passa `page` a troca no
   * `onPageChange`). Sem ela, a paginação guarda a página sozinha. Acima de
   * `pageCount`, desenha a última página, sem chamar o `onPageChange`: quem
   * controla corrige o próprio estado quando o total diminui.
   */
  page?: number;
  /** Página inicial sem controlar (padrão 1). */
  defaultPage?: number;
  /** Total de páginas. */
  pageCount: number;
  /** Recebe a página escolhida (a partir de 1), nos dois modos. */
  onPageChange?: (page: number) => void;
  /**
   * Desabilita todos os botões (enquanto a página nova carrega, por exemplo);
   * a página atual segue marcada e anunciada.
   */
  disabled?: boolean;
  /**
   * Altura dos botões a partir de `sm` (640px): `compact` 32px, `default`
   * 36px, `comfortable` 40px. Abaixo de `sm` o alvo de toque fica em 44px.
   * Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore
   * (`data-density` num ancestral, `data-kit-density` do `<html>`; `default`
   * sem nenhum). Aceita valor por breakpoint (`{ base: "compact", lg: "default" }`),
   * resolvido por CSS; com `{ mobile: v }`, acima do celular volta à da subárvore.
   */
  density?: Responsive<KitDensity>;
  /** Raio dos botões, no lugar do raio padrão do botão. */
  rounded?: KitRounded;
  /**
   * O desenho (padrão `numbers`):
   * - `numbers`: janela de números com reticências a partir de `sm` (640px)
   *   de tela, se ela cabe na largura da peça; abaixo disso, ou numa coluna
   *   estreita, só anterior, "Página X de Y" e próxima. Com a janela à vista,
   *   "Página X de Y" fica oculto, mas lido por leitor de tela.
   * - `arrows`: só anterior e próxima; "Página X de Y" fica oculto, mas lido
   *   por leitor de tela (`aria-live`).
   * - `edges`: primeira, anterior, "X de Y", próxima e última.
   * - `compact`: anterior, "Página X de Y" e próxima.
   *
   * Sozinho, só `numbers` muda com a largura. Aceita valor por breakpoint
   * (`{ mobile: "arrows" }`: só as setas no celular e, acima, o padrão), pela
   * tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque
   * troca os botões que existem: no servidor vale o da `base`, e a troca
   * acontece na hidratação. Na DataTable, o rodapé usa a Pagination sem prop
   * própria: o desenho vem dos padrões (`KitDefaults`, chave `Pagination`).
   */
  layout?: Responsive<PaginationLayout>;
  /**
   * Só em `numbers`: primeira e última página (« e ») nas pontas. Seguem a
   * visibilidade dos números: abaixo de `sm` somem com eles.
   */
  showEdges?: boolean;
  /** Páginas de cada lado da atual na janela de `numbers` (padrão 1). */
  siblings?: number;
  /** Páginas coladas em cada ponta da janela de `numbers` (padrão 1). */
  boundaries?: number;
  /** Classes extras na raiz da paginação (o `nav`). */
  className?: string;
  /**
   * Classes por parte (`paginationParts`): `first`, `prev`, `next` e `last`
   * (os botões de seta), `page` (cada número que não é o atual), `current`
   * (só a página atual, no lugar de `page`), `ellipsis` (as reticências) e
   * `summary` (o texto "X de Y"). Em `numbers`, os números, as reticências e
   * as bordas só aparecem a partir de `sm` (640px), quando a janela cabe na
   * peça, e o `summary` no caso contrário (com a janela à vista, ele segue
   * montado como `sr-only`), por classes responsivas do kit: para vencê-las,
   * use a mesma variante (`sm:block` nas partes da janela, `sm:not-sr-only`
   * no `summary`).
   */
  classNames?: ClassNames<PaginationPart>;
  /**
   * Conteúdo do `summary`, em todo desenho (inclusive o `sr-only` de `arrows`
   * e o de `numbers` com a janela à vista); recebe `{ page, pageCount }` e o
   * padrão.
   */
  slots?: Slots<{ summary: { page: number; pageCount: number } }>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [PaginationLayout](https://geminexus.github.io/Reactify/api/tipos/PaginationLayout.md), [PaginationPart](https://geminexus.github.io/Reactify/api/tipos/PaginationPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Citado pelos tipos

[DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PaginationProps.json](https://geminexus.github.io/Reactify/api/types/PaginationProps.json).
