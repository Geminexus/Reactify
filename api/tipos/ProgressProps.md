# ProgressProps

As props do Progress. As nativas de `div` (`id`, `data-*`, eventos, `ref`)
chegam à raiz; o valor, o `role` e os `aria-value*` são do kit.

```tsx
import type { ProgressProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ProgressProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className" | "defaultValue">,
    KitCommonProps {
  /**
   * O que está andando ("Importando pedidos"); é o nome acessível. Sem ele, o
   * nome é `messages.loading` ("Carregando") e o rótulo fica oculto. Aceita um
   * nó (com ênfase, selo); então passe `textValue`, que dá o nome acessível.
   */
  label?: ReactNode;
  /** O texto do `label` quando ele não é texto; o nome acessível da barra. */
  textValue?: string;
  /**
   * De 0 a `max`. Ausente = indeterminado (não sabemos quanto falta): um traço
   * percorre a barra, ou um arco gira no anel; no movimento reduzido, a barra
   * ou o anel fica cheio e esmaecido, parado.
   */
  value?: number;
  /** Valor que fecha a tarefa (`value === max` é 100%). Padrão: 100. */
  max?: number;
  /**
   * Texto do valor, mostrado e anunciado (`aria-valuetext`): `(3, 18) => "3 de
   * 18 arquivos"`. Sem ele, o valor é a porcentagem de `value/max`.
   */
  formatValue?: (value: number, max: number) => string;
  /** Tamanho: `sm`, `md` (padrão), `lg` ou um número em px. Ver `ProgressSize`. */
  size?: ProgressSize;
  /** `linear` (padrão) é a barra; `circular`, o anel. */
  type?: ProgressType;
  /** Mostra a porcentagem: ao lado do rótulo na barra, no centro do anel. */
  showValue?: boolean;
  /**
   * Rótulo só para leitor de tela, quando o lugar já diz o que carrega (a
   * barra sob o cabeçalho da `DataTable`, a do arquivo no `FileField`).
   */
  hideLabel?: boolean;
  /**
   * Cor do traço: um tom do kit ou uma cor CSS livre. Padrão `progress`, o
   * índigo de andamento (a primária da marca fica só no botão principal). Todo
   * tom passa 3:1 contra o trilho e as superfícies (`warning` usa a cor de
   * texto do tom, mais escura que o amarelo sólido). Com cor livre, o
   * contraste fica com quem passa a cor.
   */
  color?: KitColor;
  /**
   * Classes do root. No anel, `--progress-size` sobrescreve o diâmetro que
   * `size` dá (`[--progress-size:--spacing(10)]`), na instância ou num
   * ancestral. Abaixo de 56px o valor fica oculto.
   */
  className?: string;
  /**
   * Classes por parte (`progressParts`): `label`, `track` (o trilho da barra
   * ou o círculo de fundo do anel), `indicator` (o traço de progresso) e
   * `value` (a porcentagem). No anel, a cor do traço vem de `stroke-*`.
   */
  classNames?: ClassNames<ProgressPart>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [ProgressPart](https://geminexus.github.io/Reactify/api/tipos/ProgressPart.md), [ProgressSize](https://geminexus.github.io/Reactify/api/tipos/ProgressSize.md), [ProgressType](https://geminexus.github.io/Reactify/api/tipos/ProgressType.md).

## Citado pelos tipos

[DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ProgressProps.json](https://geminexus.github.io/Reactify/api/types/ProgressProps.json).
