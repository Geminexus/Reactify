# Tipografia

Uma sans de trabalho e uma mono só para código, numa escala por papel, com números tabulares em todo valor.

Duas famílias: a Inter para tudo e a JetBrains Mono só para código e identificadores (o número de um pedido, uma chave, um SKU).

| Token | Valor |
| --- | --- |
| `--font-sans` | `"Inter Variable", ui-sans-serif, system-ui, sans-serif` |
| `--font-mono` | `"JetBrains Mono Variable", ui-monospace, monospace` |

## Escala por papel

Escolha pelo que o texto é, não pelo tamanho: `text-title` é o título de uma seção em qualquer tela. Cada amostra está escrita no papel que descreve, com o tamanho, a linha e o peso lidos do CSS.

| Classe | Tamanho | Linha | Peso |
| --- | --- | --- | --- |
| `text-display` | `calc(1.75rem * var(--kit-scale))` | `calc(2.25rem * var(--kit-scale))` | `var(--font-weight-bold)` |
| `text-heading` | `calc(1.25rem * var(--kit-scale))` | `calc(1.75rem * var(--kit-scale))` | `calc((var(--font-weight-semibold) + var(--font-weight-bold)) / 2)` |
| `text-title` | `calc(1rem * var(--kit-scale))` | `calc(1.5rem * var(--kit-scale))` | `var(--font-weight-semibold)` |
| `text-body` | `calc(0.9375rem * var(--kit-scale))` | `calc(1.5rem * var(--kit-scale))` | — |
| `text-meta` | `calc(0.875rem * var(--kit-scale))` | `calc(1.25rem * var(--kit-scale))` | — |
| `text-ui` | `calc(0.875rem * var(--kit-scale))` | `calc(1.25rem * var(--kit-scale))` | `var(--font-weight-medium)` |
| `text-caption` | `calc(0.8125rem * var(--kit-scale))` | `calc(1.125rem * var(--kit-scale))` | `var(--font-weight-semibold)` |

- Texto corrido tem 14px no mínimo (`text-meta` ou `text-body`).
- `text-label` é o rótulo curto em caixa alta: rótulo de seção e de grupo, eyebrow, carimbo e cabeçalho de coluna. A caixa alta vem do papel, sem `uppercase` na peça.
- `text-count` é o selo de contagem, em todo lugar, já com `tabular-nums`.
- `text-code` é o bloco de código e o identificador, na mono. No código em linha, some `[font-size:0.875em]` para acompanhar o texto em volta.
- `text-caption` fica para os apps que já o usam; o kit não usa mais. Prefira `text-label`.
- A escala não remapeia `text-xs` nem `text-sm` do Tailwind: use os papéis.

## Família e caixa por papel

O Tailwind dá a cada papel o tamanho, a linha, o peso e o tracking. A família e a caixa são tokens por papel, que o kit aplica a quem tem a classe: `--text-<papel>--font-family` e `--text-<papel>--text-transform`. O kit declara a caixa alta do `label`; o `display` e o `heading` usam o `--font-display`, e o `code`, o `--font-mono`. O app declara os outros quando quer, como o título em cartaz ou o eyebrow em mono:

```css
:root {
  /* Título em cartaz: o `heading` em caixa alta. */
  --text-heading--text-transform: uppercase;
  /* O eyebrow (`text-label`) em mono. */
  --text-label--font-family: var(--font-mono);
}
```

A família de `display`, `heading` e `code` não é um token com valor no `:root`: é o padrão lido no próprio elemento. Assim, o `--font-display` trocado num trecho chega aos títulos de dentro:

```css
.campanha {
  --font-display: Georgia, serif;
}
```

Para trocar só um papel, num trecho ou no app inteiro, declare o token dele (`--text-heading--font-family`). Ler `var(--text-heading--font-family)` no CSS do app dá vazio enquanto ninguém o declara.

Os algarismos seguem o mesmo caminho: `--text-<papel>--font-variant-numeric`. Com `--text-heading--font-variant-numeric: tabular-nums`, um código de cartaz ganha dígitos de mesma largura sem classe em cada uso. O `count` já vem com `tabular-nums`.

- **Utilitário vence.** `uppercase`, `normal-case`, `font-mono` e `font-display` na mesma peça vencem o token.
- **Por breakpoint, em toda largura.** Com `md:text-heading`, a família e a caixa do papel valem também abaixo do `md`, sobre o papel de base.
- **Variantes que ficam de fora.** O papel posto num descendente (`[&_code]:text-code`, `*:text-label`) não leva a família nem a caixa, para não descerem à peça inteira. A mesma regra deixa de fora as variantes com colchete que agem no próprio elemento (`data-[state=open]:text-label`, `aria-[current=page]:text-heading`, `max-[600px]:text-heading`, `@[30rem]:text-display`): nelas, some o utilitário (`uppercase`, `font-display`).
- **Pseudo-elemento.** Com `placeholder:text-label` (e `before:`, `after:`, `file:`, `marker:`), a caixa e a família vão também para o próprio elemento: o valor do campo sai em caixa alta. Some `normal-case` no elemento e `placeholder:uppercase` na variante.

## Link

O utilitário `link` é o link do kit: a cor da tinta (`--link`), o sublinhado de 1px no `--link-decoration`, afastado 4px do texto, e 2px no hover. Funciona com variantes (`hover:link`, `md:link`). A cor e o sublinhado estão em [Cor](https://geminexus.github.io/Reactify/estilos/cor.md#link-e-destaque).

## Camada base opcional

Sem classe, os elementos HTML do app ficam com o estilo do navegador e do Tailwind. A camada base opcional, `styles/base.css`, põe os papéis do tema neles: `h1` em `display`, `h2` em `heading`, `h3` em `title`, `p` em `body`, `small` em `meta`, `code`, `kbd`, `samp` e `pre` na mono, o código em linha num fundo `muted`, o `mark` no destaque de texto e o `a` sem classe no estilo do `link`, com o foco do kit. Importe depois do `theme.css`; a ordem importa, porque a camada desempata com o Tailwind pela ordem do CSS:

```css
@import "tailwindcss";
@import "@geminexus/reactify/styles/theme.css";
@import "@geminexus/reactify/styles/base.css"; /* opcional */
```

- A classe do app e o papel de uma peça do kit vencem o elemento: as peças do kit não mudam.
- O `p` e o `small` ficam sem cor. A tinta apagada falha AA sobre o fundo de estado; para o texto secundário, ponha `text-muted-foreground`.
- O `h1`–`h3`, o `p` e o `small` com um papel na classe (`<h2 className="text-title">`) ficam só com o papel: a camada não soma a família nem o tracking do elemento.
- O `mark` é só visual: o leitor de tela não o anuncia. Diga em palavras o que importa.

## Escala da UI

Os papéis seguem o tamanho da UI: abaixo do breakpoint do celular o texto cresce cerca de 6,7% (o `text-body` de 15px vira 16px) e a pessoa escolhe um degrau por cima (`small` a `x-large`). O Tailwind (`text-sm`, `text-lg`) escala junto, sem o `font-size` do `html` mudar. Veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md#escala).

## Números

Valor, contagem, preço e duração usam `tabular-nums`: os dígitos têm a mesma largura, e uma coluna de valores alinha sem pular quando o número muda. As peças do kit já aplicam nos valores que mostram (o `text-count` o traz); no texto do app, ponha a classe onde há número que muda ou que se compara.
