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
| `text-display` | `1.75rem` | `2.25rem` | `var(--font-weight-bold)` |
| `text-heading` | `1.25rem` | `1.75rem` | `calc((var(--font-weight-semibold) + var(--font-weight-bold)) / 2)` |
| `text-title` | `1rem` | `1.5rem` | `var(--font-weight-semibold)` |
| `text-body` | `0.9375rem` | `1.5rem` | — |
| `text-meta` | `0.875rem` | `1.25rem` | — |
| `text-ui` | `0.875rem` | `1.25rem` | `var(--font-weight-medium)` |
| `text-caption` | `0.8125rem` | `1.125rem` | `var(--font-weight-semibold)` |

- Texto corrido tem 14px no mínimo (`text-meta` ou `text-body`).
- `text-caption` é só para carimbo de estado e cabeçalho de coluna.
- A escala não remapeia `text-xs` nem `text-sm` do Tailwind: use os papéis.

## Números

Valor, contagem, preço e duração usam `tabular-nums`: os dígitos têm a mesma largura, e uma coluna de valores alinha sem pular quando o número muda. As peças do kit já aplicam nos valores que mostram; no texto do app, ponha a classe onde há número que muda ou que se compara.
