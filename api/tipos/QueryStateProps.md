# QueryStateProps

As props do QueryState. As nativas de `div` (`id`, `data-*`, eventos, `ref`)
vão à raiz do estado em tela, como o `className`; num estado desenhado por
slot, a um invólucro sem caixa (`display: contents`) em volta do slot. Com
`skeleton` de preset, a raiz do carregando é o próprio `Skeleton`.

```tsx
import type { QueryStateProps } from "@geminexus/reactify";
```

## Definição

```ts
interface QueryStateProps<T>
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /**
   * Estado da busca (`DataStateInput`): o resultado do TanStack Query serve
   * direto. Só `status` é obrigatório; sem `refetch`, o erro não oferece
   * "Tentar de novo".
   */
  query: DataStateInput<T>;
  /** Diz se o dado, já carregado, conta como vazio. Padrão: lista vazia, `null` ou `undefined`. */
  isEmpty?: (data: T) => boolean;
  /** O que o vazio mostra. Padrão: o `emptyTitle` das mensagens. */
  empty?: EmptyConfig | undefined;
  /**
   * Há busca ou filtro em vigor: o vazio passa a dizer que nada foi encontrado
   * (o `emptyFiltered`), e não que a coleção está vazia (o `empty`). Padrão:
   * `false`.
   */
  filtered?: boolean;
  /**
   * O que o vazio mostra com `filtered`. Padrão: o `filteredEmptyTitle` e o
   * `filteredEmptyDescription` das mensagens.
   */
  emptyFiltered?: EmptyConfig | undefined;
  /**
   * Limpa a busca e os filtros do app. Com ela, o vazio de `filtered` oferece
   * "Limpar filtros" (no lugar da ação do `emptyFiltered`, como na
   * `DataTable`).
   */
  onClearFilters?: () => void;
  /**
   * Como a nova busca aparece com o dado em tela (`isFetching`): `mark`, a
   * marca "Atualizando" no canto; `fade`, o conteúdo esmaece até a resposta
   * chegar, sem marca (filtro e busca que trocam a lista inteira); `none`,
   * nada (o app mostra por conta própria). O anúncio ao leitor de tela sai
   * nos três. Padrão: `"mark"`.
   */
  refreshing?: "mark" | "fade" | "none";
  /**
   * O que o erro mostra, por cima do padrão do tipo da falha (título, dica,
   * ícone e ação por `ErrorKind`). Objeto vale para todo erro; função decide
   * por tipo e devolve `undefined` para ficar no padrão:
   * `error={({ kind }) => kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined}`.
   */
  error?: ErrorStateConfig | ((info: ErrorInfo) => ErrorStateConfig | undefined);
  /**
   * Texto do erro genérico (rede, servidor e desconhecido); sem ele, o
   * `loadError` das mensagens do kit.
   * @deprecated Use `error.title`. Continua valendo até a 1.0.
   */
  errorMessage?: string;
  /** Moldura do vazio e do erro (`EmptyFrame`; ver `EmptyState.frame`). */
  frame?: EmptyFrame;
  /** Nível do título do vazio e do erro (`h1`…`h6`); sem ele, o título é um `div`. */
  headingLevel?: HeadingLevel;
  /**
   * Esqueleto: um nó (fica numa região "Carregando") ou o objeto de um preset
   * (`{ preset: "list" }`), que já anuncia. O nó `<Skeleton preset>` também
   * já anuncia e entra sem a região de fora. Sem ele (`undefined`), um bloco
   * genérico; `null` ou `false`, nenhum esqueleto (nada é desenhado).
   */
  skeleton?: ReactNode | SkeletonPreset;
  /** Conteúdo de cada estado (`QueryStateSlots`). */
  slots?: QueryStateSlots;
  /** Desenha o conteúdo com o dado carregado (e não vazio). */
  children: (data: T) => ReactNode;
  /**
   * Classes extras na raiz do estado que está em tela (o vazio, o erro, o
   * esqueleto ou o envoltório do conteúdo): layout, como margem e posição na
   * grade. Estilo só do quadro vai em `classNames.state`; só do conteúdo, em
   * `classNames.content`.
   */
  className?: string;
  /**
   * Classes por parte (`queryStateParts`): `state` é o quadro do vazio, do
   * erro e do sem acesso (o aviso, no erro com o dado antigo em tela);
   * `content`, o envoltório do conteúdo carregado; `icon`, `title`,
   * `description` e `action`, as partes do quadro (no aviso, `description` é
   * a dica e `action` o botão). `refreshing` é a marca "Atualizando" sobre o
   * conteúdo, durante uma nova busca.
   */
  classNames?: ClassNames<QueryStatePart>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [EmptyFrame](https://geminexus.github.io/Reactify/api/tipos/EmptyFrame.md), [ErrorInfo](https://geminexus.github.io/Reactify/api/tipos/ErrorInfo.md), [ErrorStateConfig](https://geminexus.github.io/Reactify/api/tipos/ErrorStateConfig.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [QueryStatePart](https://geminexus.github.io/Reactify/api/tipos/QueryStatePart.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md), [SkeletonPreset](https://geminexus.github.io/Reactify/api/tipos/SkeletonPreset.md).

## Citado pelos tipos

[DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md), [ListSlotProps](https://geminexus.github.io/Reactify/api/tipos/ListSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/QueryStateProps.json](https://geminexus.github.io/Reactify/api/types/QueryStateProps.json).
