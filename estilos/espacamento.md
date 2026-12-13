# Espaçamento

A escala de espaço do kit, os raios por papel, a sombra curta que só o que flutua usa e as alturas e respiros da densidade.

O espaço segue a escala do Tailwind, de 4px em 4px (`p-4`, `gap-3`). A escala acompanha o tamanho da UI: `--spacing` é `0.25rem` vezes `--kit-scale`, então no celular (cerca de 6,7% maior) e nos degraus de tamanho da pessoa, `p-4` e `gap-3` crescem junto, também no código do app (`scale: 1` mantém o tamanho anterior). Breakpoints, larguras máximas e bordas de 1px não escalam. Veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md#escala). As peças de layout falam numa escala menor, por nome: é o `SpaceToken`, que o `gap` da `Row` e da `Stack` recebe (`gap="md"`, ou um valor por breakpoint). Cada valor abaixo é medido na tela.

| SpaceToken | --spacing | px |
| --- | --- | --- |
| `none` | × 0 | 0 |
| `xs` | × 1 | 4 |
| `sm` | × 2 | 8 |
| `md` | × 4 | 16 |
| `lg` | × 6 | 24 |
| `xl` | × 10 | 40 |

Prefira o nome nas peças de layout: trocar o espaço do app inteiro vira um padrão no `KitDefaults` (`Stack: { gap: "lg" }`), sem caçar classe.

## Raio

Um raio por papel: `xs` no detalhe (checkbox, tecla), `sm` no campo e no item de menu, `md` no botão e nas abas, `lg` no menu, no popover e na dica, `xl` no cartão, no diálogo, na gaveta, no aviso e no toast. O que é pílula (carimbo, chip, avatar, contador) usa `rounded-full`. A prop `rounded` das peças troca o raio de um uso.

| Classe | Valor |
| --- | --- |
| `rounded-xs` | `calc(0.375rem * var(--kit-scale) * var(--kit-radius-factor))` |
| `rounded-sm` | `calc(0.625rem * var(--kit-scale) * var(--kit-radius-factor))` |
| `rounded-md` | `calc(0.75rem * var(--kit-scale) * var(--kit-radius-factor))` |
| `rounded-lg` | `calc(0.875rem * var(--kit-scale) * var(--kit-radius-factor))` |
| `rounded-xl` | `calc(1rem * var(--kit-scale) * var(--kit-radius-factor))` |

## Sombra

Curta, com desfoque macio, na cor da tinta do tema. Prefira borda: a sombra fica para o que flutua sobre a tela (menu, diálogo, toast).

`shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`

## Densidade

A densidade (`compact`, `default`, `comfortable`) troca alturas e respiros por variáveis CSS, sem React: um `data-density` num ancestral muda a subárvore inteira, e a prop `density` muda uma peça. Quatro papéis de altura, cada um com a sua variável:

| Variável                   | Papel                                                                  |
| -------------------------- | ---------------------------------------------------------------------- |
| `--density-field-height`   | a moldura dos campos                                                   |
| `--density-control-height` | o botão e o alternar (`ButtonToggle`)                                  |
| `--density-item-height`    | aba, item de navegação, de menu e da paleta, com a altura do campo     |
| `--density-option-height`  | a opção do `SelectField` e do `AutocompleteField` e a linha de escolha |

Campo, item e opção têm pelo menos 44px de toque no celular e altura de mesa a partir de `md`, onde a opção fica mais baixa que o campo (28, 32 e 36px).

O `ListItem` dentro das opções e da paleta respira um degrau abaixo da linha (`--density-option-padding-y`). Um componente do app que precisa da mesma altura lê a variável: `min-h-(--density-item-height)` acompanha a densidade e o toque no celular.

A `List` em linhas segue a escala da célula da `DataTable`: 8, 12 e 16px de respiro em `compact`, `default` e `comfortable` (`--density-list-row-padding-y`). Sem densidade nenhuma, fica no `default`, igual a escolher "Padrão"; com `density={{ mobile: "compact" }}`, o celular fica compacto e, acima dele, a lista volta à densidade da subárvore. Na grade, o cartão mantém o respiro da linha. Quem vence entre prop, padrões e preferência está em [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md).

## Toque

No celular, o alvo de toque tem 44px de altura: botões, campos, opções, abas e itens de navegação já crescem abaixo do breakpoint. Num elemento pequeno do app, dê área útil maior que o desenho.
