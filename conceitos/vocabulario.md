# Vocabulário

As props que todas as peças falam do mesmo jeito, variante, cor, densidade e arredondamento, num quadro para experimentar.

As peças do kit falam a mesma língua de props, aplicada onde faz sentido. A página de API de cada peça diz quais ela aceita.

| Prop                         | Valores                                                                                                       | O que muda                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `variant`                    | `flat`, `tonal`, `outlined`, `text`, `plain`                                                                  | O estilo, nunca o papel                              |
| `color`                      | um tom (`primary`, `neutral`, `info`, `progress`, `success`, `warning`, `danger`, `destructive`) ou cor livre | O papel e a cor                                      |
| `density`                    | `compact`, `default`, `comfortable`                                                                           | Altura e respiro                                     |
| `rounded`                    | `none`, `xs` a `xl`, `full`                                                                                   | O raio, no lugar do raio do papel                    |
| `loading`                    | `boolean`                                                                                                     | Em andamento: bloqueia sem tirar o foco              |
| `prependIcon` / `appendIcon` | `ReactNode`, de qualquer biblioteca                                                                           | Ícone antes e depois do conteúdo; o kit o dimensiona |
| `disabled` / `readonly`      | `boolean` (no Button, `disabled` aceita o motivo em texto)                                                    | Bloqueado ou só leitura                              |

A forma tem nome próprio (`layout`, `type`, `direction`): `variant` fica só para o estilo.

## O quadro

Escolha as props e veja as peças mudarem juntas. O Button não tem densidade (a altura vem do `size`), o Chip não tem `rounded` e o Card só lê a densidade: cada peça usa o que lhe cabe. Clique no Chip para ver o marcado.

## Tons

`progress` é índigo (andamento) e `info` é rosa. `danger` é o estado de erro; `destructive`, a ação que apaga ou interrompe. Todo tom passa AA nas cinco variantes, nos dois temas: troque o tema no topo da página e passe o mouse para ver o hover.

## Cor livre

Qualquer cor CSS vale em `color` (`#hex`, `oklch()`, `var(--x)`); nome solto como `red` não compila. O kit deriva da cor o fundo, o hover e o contorno. No `flat`, o texto fica preto ou branco conforme a luminância da cor; nas outras variantes, o texto é a própria cor, e o AA dela sobre o fundo fica com quem a passa.

## Densidade

Três escalas: `field` (a moldura dos campos), `row` (a linha de lista) e `block` (o respiro de cartão e seção). Prop, `KitDefaults` ou `data-density` num ancestral: a prop e os padrões vencem o atributo.

A densidade também aceita valor por breakpoint (`density={{ base: "compact", lg: "default" }}`); veja [Customização em camadas](https://geminexus.github.io/Reactify/conceitos/customizacao.md).
