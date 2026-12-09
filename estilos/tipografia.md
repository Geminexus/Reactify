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
- `text-caption` é só para carimbo de estado e cabeçalho de coluna.
- A escala não remapeia `text-xs` nem `text-sm` do Tailwind: use os papéis.

## Escala da UI

Os papéis seguem o tamanho da UI: abaixo do breakpoint do celular o texto cresce cerca de 6,7% (o `text-body` de 15px vira 16px) e a pessoa escolhe um degrau por cima (`small` a `x-large`). O Tailwind (`text-sm`, `text-lg`) escala junto, sem o `font-size` do `html` mudar. Veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md#escala).

## Números

Valor, contagem, preço e duração usam `tabular-nums`: os dígitos têm a mesma largura, e uma coluna de valores alinha sem pular quando o número muda. As peças do kit já aplicam nos valores que mostram; no texto do app, ponha a classe onde há número que muda ou que se compara.
