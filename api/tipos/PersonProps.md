# PersonProps

```tsx
import type { PersonProps } from "@geminexus/reactify";
```

## Definição

```ts
interface PersonProps
  extends Omit<ComponentProps<"div">, "children" | "color">, KitCommonProps {
  /** Nome da pessoa, da conta ou da empresa: o texto principal e a fonte das iniciais. */
  name: string;
  /**
   * A linha de apoio sob o nome: e-mail, cargo, cidade. Texto longo corta
   * com reticências e abre inteiro na dica (`TruncatedText`); um nó (um link,
   * um `Chip`) só corta.
   */
  description?: ReactNode;
  /** URL da foto. Sem ela (ou se falhar), as iniciais do `name`. */
  src?: string;
  /**
   * O avatar no lugar do padrão (um ícone, o logo já pronto); `false` tira o
   * avatar e deixa só o texto.
   */
  avatar?: ReactNode | false;
  /**
   * Marca no canto do avatar (presença, contagem): um `StatusDot`, um
   * `Badge`. O estado vai em texto para o leitor de tela (o `label` do
   * `StatusDot`), não só na cor.
   *
   * @example
   * <Person name="Renata Souza" badge={<StatusDot color="success" label="Online" />} />
   */
  badge?: ReactNode;
  /** Tom do fundo das iniciais: um tom do kit ou uma cor livre. Padrão: `"neutral"`. */
  color?: KitColor;
  /**
   * `sm`: avatar de 32px, para célula de tabela e linha densa. `md` (padrão):
   * 40px. `lg`: 48px, para o topo de um painel. No `layout="vertical"`, o
   * avatar sobe um degrau (48, 64 e 96px).
   *
   * @default "md"
   */
  size?: PersonSize;
  /**
   * `horizontal` (padrão): avatar ao lado do texto. `vertical`: avatar em
   * cima e o texto centrado, para o cartão de perfil.
   *
   * @default "horizontal"
   */
  layout?: PersonLayout;
  /** O avatar no fim da linha, com o texto alinhado ao fim (a pessoa no canto de um cabeçalho). */
  reverse?: boolean;
  /**
   * Conteúdo no fim da linha, depois do texto: um `Chip` de papel, a data, um
   * ícone. No `vertical`, fica embaixo.
   */
  meta?: ReactNode;
  /**
   * Destino ao tocar (o perfil): a pessoa inteira vira um link só, pelo
   * `linkRenderer` do `KitProvider`, com o nome como nome do link.
   */
  href?: string;
  /** Carregando: o esqueleto com a mesma caixa (avatar e duas linhas), sem salto ao chegar. */
  loading?: boolean;
  /** Classes por parte (`personParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<PersonPart>;
  /** Props das subpeças (`PersonSlotProps`): o `Avatar` em `avatar`. */
  slotProps?: SlotProps<PersonSlotProps>;
  ref?: Ref<HTMLDivElement>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [PersonLayout](https://geminexus.github.io/Reactify/api/tipos/PersonLayout.md), [PersonPart](https://geminexus.github.io/Reactify/api/tipos/PersonPart.md), [PersonSize](https://geminexus.github.io/Reactify/api/tipos/PersonSize.md), [PersonSlotProps](https://geminexus.github.io/Reactify/api/tipos/PersonSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Citado pelos tipos

[UserMenuSlotProps](https://geminexus.github.io/Reactify/api/tipos/UserMenuSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PersonProps.json](https://geminexus.github.io/Reactify/api/types/PersonProps.json).
