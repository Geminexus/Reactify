# FieldBoxStyle

Aparência da moldura dos campos de texto (vocabulário do kit). Os campos de
marcar (checkbox, switch, radio) e o slider não têm moldura e não a aceitam.

```tsx
import type { FieldBoxStyle } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldBoxStyle {
  /**
   * Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido
   * e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio
   * inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido
   * sem fio (a borda só no foco e no erro); `underlined`, só o
   * fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com
   * aviso em dev).
   *
   * @default "outlined"
   */
  variant?: FieldVariant;
  /**
   * Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem
   * a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da
   * subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita
   * valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por
   * CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é
   * token (`--density-<densidade>-field-height`): o tema do app a troca no
   * CSS, sem prop (um campo de toque também na tela larga).
   *
   * @example
   * <TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} />
   */
  density?: Responsive<KitDensity>;
  /** Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. */
  rounded?: KitRounded;
  /** Ícone antes do controle, dentro da moldura. Decorativo. */
  prependIcon?: ReactNode;
  /** Ícone depois do controle, dentro da moldura. Decorativo. */
  appendIcon?: ReactNode;
  /**
   * Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP",
   * um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes
   * do controle; `appendInner` fica depois do controle (e do "Limpar"), antes
   * do `appendIcon`. Clicar num botão ou campo deles não move o foco para o
   * controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que
   * for interativo.
   */
  slots?: { prependInner?: ReactNode; appendInner?: ReactNode };
  /**
   * Carregando (opções, validação no servidor): um traço percorre a borda da
   * moldura e o controle fica `aria-busy`. O campo segue editável.
   */
  loading?: boolean;
}
```

Tipos do kit citados: [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldBoxStyle.json](https://geminexus.github.io/Reactify/api/types/FieldBoxStyle.json).
