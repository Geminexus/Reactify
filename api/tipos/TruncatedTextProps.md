# TruncatedTextProps

```tsx
import type { TruncatedTextProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TruncatedTextProps
  extends Omit<ComponentProps<"span">, "children">, KitCommonProps {
  /**
   * O texto inteiro: é o que aparece no tooltip e, sem `children`, o que se
   * desenha e se mede.
   */
  text: string;
  /**
   * Conteúdo desenhado no lugar do texto (o termo da busca em destaque, um
   * trecho em negrito). É ele que o leitor de tela lê (o elemento não tem nome
   * próprio), e o `text` segue no tooltip e na medida: precisa dizer o mesmo
   * que `text`, só com formatação (como `<mark>`). Trocar `children` exige
   * trocar `text` junto.
   */
  children?: ReactNode;
  /**
   * Quantas linhas mostrar antes de cortar com reticências. Padrão `1`; com
   * mais, o texto quebra e o corte é na altura (descrição num cartão).
   */
  lines?: number;
  /** Classes extras no elemento que trunca (largura máxima, tipografia). */
  className?: string;
  /**
   * Elemento a desenhar no lugar do `<span>` (um link, o título de uma peça):
   * ele é que trunca, recebe o foco quando cortado e abre o tooltip.
   */
  render?: ReactElement;
  /** Classes por parte (`truncatedTextParts`): `tooltip`, o balão com o texto inteiro. */
  classNames?: ClassNames<TruncatedTextPart>;
  /**
   * Props da subpeça `tooltip` (`TruncatedTextSlotProps`), somadas às do
   * texto: o alinhamento do balão e a classe dele.
   *
   * @example
   * <TruncatedText text={nome} slotProps={{ tooltip: { align: "start" } }} />
   */
  slotProps?: SlotProps<TruncatedTextSlotProps>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [TruncatedTextPart](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextPart.md), [TruncatedTextSlotProps](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextSlotProps.md).

## Citado pelos tipos

[DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TruncatedTextProps.json](https://geminexus.github.io/Reactify/api/types/TruncatedTextProps.json).
