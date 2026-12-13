# PopoverOwnProps

```tsx
import type { PopoverOwnProps } from "@geminexus/reactify";
```

## Definição

```ts
interface PopoverOwnProps {
  /** O botão que abre o popover. */
  trigger: ReactElement;
  /** Título e nome acessível do painel. Sem título, não há cabeçalho: passe `label`. */
  title?: ReactNode;
  /**
   * Nome acessível do painel quando não há `title` (uma paleta de cores, um
   * seletor). Sem `title` nem `label`, avisa em desenvolvimento.
   */
  label?: string;
  /** Frase de apoio sob o título. */
  description?: ReactNode;
  /** Nível do título (`h1`…`h6`), para seguir a hierarquia da página. Sem ele, `h2`. */
  headingLevel?: HeadingLevel;
  /**
   * Conteúdo do painel, abaixo do cabeçalho. Em função, recebe `{ close }`:
   * `{({ close }) => <Button onClick={close}>Aplicar</Button>}`.
   */
  children?: ReactNode | ((controls: PopoverControls) => ReactNode);
  /** Lado do botão em que o painel abre (troca sozinho sem espaço). Padrão: `bottom`. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alinhamento do painel no lado escolhido. Padrão: `start`. */
  align?: "start" | "center" | "end";
  /** Distância, em px, entre o botão e o painel. Padrão: a do primitivo (4). */
  offset?: number;
  /** Controlado. Sem `open`, o popover guarda o próprio estado. */
  open?: boolean;
  /** Estado inicial sem `open`. Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (botão, Esc, clique fora, `close()`). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Abre também ao passar o mouse no botão, com o atraso do `Tooltip` (a
   * chave `Tooltip.delay` dos padrões, ou 300 ms). O clique continua
   * abrindo, e no toque só ele vale. Padrão: `false`.
   */
  openOnHover?: boolean;
  /**
   * Classes extras no painel (o popup); vencem as do kit no merge. A largura
   * vai aqui: `w-96` troca o `w-72` padrão.
   */
  className?: string;
  /**
   * Classes por parte (`popoverParts`): `header`, `title` e `description`.
   * A parte que não aparece (a descrição sem texto) não recebe classe.
   */
  classNames?: ClassNames<PopoverPart>;
  /**
   * Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um ícone
   * ao lado do título, um link "Limpar" no canto). Recebe o `title`, a
   * `description`, as peças do kit (`renderTitle`, `renderDescription`) e o
   * padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do
   * cabeçalho e a parte `header` do `classNames`; o slot desenha o cabeçalho
   * mesmo sem `title` (passe `label` para o nome), e `null` o tira. Aceita
   * padrão pelo `KitDefaults` (chave `Popover`).
   *
   * @example
   * slots={{ header: (_, renderDefault) => <div className="flex justify-between">{renderDefault()}<ClearButton /></div> }}
   */
  slots?: Slots<{ header: PopoverHeaderSlot }>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [PopoverControls](https://geminexus.github.io/Reactify/api/tipos/PopoverControls.md), [PopoverHeaderSlot](https://geminexus.github.io/Reactify/api/tipos/PopoverHeaderSlot.md), [PopoverPart](https://geminexus.github.io/Reactify/api/tipos/PopoverPart.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Citado pelos tipos

[PopoverProps](https://geminexus.github.io/Reactify/api/tipos/PopoverProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PopoverOwnProps.json](https://geminexus.github.io/Reactify/api/types/PopoverOwnProps.json).
