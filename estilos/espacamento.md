# Espaçamento

A escala de espaço do kit, os raios por papel e a sombra curta que só o que flutua usa.

O espaço segue a escala do Tailwind, de 4px em 4px (`p-4`, `gap-3`). As peças de layout falam numa escala menor, por nome: é o `SpaceToken`, que o `gap` da `Row` e da `Stack` recebe (`gap="md"`, ou um valor por breakpoint). Cada valor abaixo é medido na tela.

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
| `rounded-xs` | `6px` |
| `rounded-sm` | `10px` |
| `rounded-md` | `12px` |
| `rounded-lg` | `14px` |
| `rounded-xl` | `16px` |

## Sombra

Curta, com desfoque macio, na cor da tinta do tema. Prefira borda: a sombra fica para o que flutua sobre a tela (menu, diálogo, toast).

`shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`

## Toque

No celular, o alvo de toque tem 44px de altura: botões, campos, opções, abas e itens de navegação já crescem abaixo do breakpoint. Num elemento pequeno do app, dê área útil maior que o desenho.
