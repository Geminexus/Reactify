# Metric

Um número com nome: receita do mês, pedidos, tempo médio de atendimento.
Algarismos tabulares para alinhar em fileira; a variação diz a direção em
texto, não só na cor, e pode ter formato próprio (receita em moeda,
variação em porcentagem). Valor longo quebra linha em vez de vazar.

Para um painel, ponha as métricas numa grade que segue o contêiner (uma
coluna, duas a partir de 640px e quatro a partir de 1024px): um invólucro
`@container` com `grid

```tsx
import { Metric } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode \| PluralForms` | — | O que o número mede ("Receita no mês", "Pedidos em aberto"). Aceita um nó (com selo, ênfase); então passe `textValue`, que dá o nome do link e do carregando. Aceita também as formas do plural (`PluralForms`), escolhidas pelo `value`: `{ one: "pedido em aberto", other: "pedidos em aberto" }`. Nas formas, sem `#` (o número já é o valor); sem valor ou carregando, vale `other`. Em pt-BR, passe a chave `0` se o zero pode aparecer. |
| `textValue` | `string` | — | O texto do `label` quando ele não é texto; o nome acessível do link e do carregando. |
| `value` | `number \| null` | — | Valor numérico; ausente ou inválido aparece como "—". Com `loading`, pode faltar: o esqueleto ocupa o lugar. |
| `format` | `NumberFormat` | `"integer"` | Mesmos formatos da coluna `number` da `DataTable` (`integer`, `decimal`, `percent`, `currency`, `duration`, `compact`), no `locale` e na `currency` do `KitProvider`. Padrão: `integer`. |
| `fractionDigits` | `number` | — | Casas fixas do valor em `decimal` e `percent` (de 0 a 20). |
| `currency` | `string` | — | A moeda deste valor (código ISO: `"USD"`, `"EUR"`), quando difere da `currency` do `KitProvider`: a métrica em dólar num painel em real. Vale no `format="currency"` e na variação que usa o mesmo formato. @example <Metric label="Receita no exterior" value={12800} format="currency" currency="USD" /> |
| `delta` | `MetricDelta` | — | Variação contra um período anterior: `value`, `label` ("vs. mês anterior"), `goodWhen` (`up` ou `down`), que pinta a seta de bom ou ruim, e `format`/`fractionDigits` próprios (padrão: os da métrica). |
| `loading` | `boolean` | — | Carregando: o número e a variação viram esqueleto, numa região que anuncia "Carregando"; o rótulo continua visível. |
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo (`<WalletIcon aria-hidden />`), de qualquer biblioteca. |
| `href` | `string` | — | Destino ao clicar: a métrica inteira vira link (pelo `linkRenderer` do `KitProvider`), com uma seta ao lado do rótulo. O nome do link é o rótulo. |
| `chevron` | `boolean` | `true` | A seta depois do rótulo, na métrica com `href` ou `onClick`. `false` a tira (a métrica estreita, em que ela quebraria o rótulo). Padrão: `true`. |
| `layout` | `MetricLayout` | `"label-first"` | A ordem visual: `label-first` (o rótulo em cima, o padrão) ou `value-first` (o número grande em cima e o rótulo embaixo, os números de um perfil). O leitor de tela lê o rótulo primeiro nas duas. |
| `size` | `"md" \| "lg"` | `"md"` | O tamanho do número: `md` (o título de seção, para a métrica dentro de um texto ou de uma lista) ou `lg` (o destaque de um painel). Padrão: `"md"`. |
| `sparkline` | `readonly number[]` | — | A série por trás do número, do mais antigo ao mais novo: desenha um `Sparkline` de área sob o valor, na cor da variação (verde na direção boa, vermelho na ruim, a primária sem `delta.goodWhen`). Decorativo: o número e a variação já dizem o essencial ao leitor de tela. |
| `animate` | `boolean \| { from?: number; duration?: number; }` | `false` | O número conta até o valor quando ele muda (o total de um painel que se atualiza). `true` usa 400 ms; o objeto ajusta: `from` faz a contagem já na entrada, a partir dele (`{ from: 0 }`), quando a métrica aparece na tela, e `duration` troca o tempo. O leitor de tela lê sempre o valor final. Padrão: `false`. |
| `className` | `string` | — | Classes extras na raiz da métrica (o `dl`); num cartão, a borda e o espaço. |
| `classNames` | `ClassNames<MetricPart>` | — | Classes por parte (`metricParts`): `label` (o nome), `value` (o número), `trend` (o selo da variação, com a seta) e `icon` (o `prependIcon`). Sem `delta`, `trend` não aparece. |
| `slots` | `Slots<{ value: MetricValueSlotVars; trend: MetricTrendSlotVars; }>` | — | Conteúdo por parte, em nó ou em função com `renderDefault`. `value`: o que vai dentro do número (soma uma unidade, troca o texto); recebe o `value` e o `text` já formatado e não roda com `loading`. `trend`: o que vai dentro do selo da variação (a seta, o texto lido e o número); recebe `delta`, `direction`, `tone` e o `text` da diferença formatada, e o selo mantém `data-direction`, `data-tone` e a cor. Sem `renderDefault`, a leitura da variação fica com o app (`spoken`). @example slots={{ value: (_, renderDefault) => <>{renderDefault()} <small>un.</small></> }} |
| `slotProps` | `SlotProps<{ link: LinkRenderProps; }>` | — | Props da subpeça: `link`, o link do `href` (`className`, `target`, `rel`, `onClick`…), somadas às do kit e ao padrão do `KitDefaults`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `(event: MouseEvent<HTMLButtonElement>) => void` | Ação na mesma tela (trocar de aba, abrir um painel): a métrica inteira vira um botão, como o link do `href`, com o rótulo como nome. Com `href` junto, vale o `href` (aviso em dev). |

## Slots

- `slots.value`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<MetricValueSlotVars>`
- `slots.trend`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<MetricTrendSlotVars>`

## Partes

- `className`
  - `data-loading`: Carregando (`loading`).
  - `data-layout` (`"label-first" | "value-first"`): A ordem visual (`layout`).
- `classNames.label`
- `classNames.value`
- `classNames.trend`
  - `data-direction` (`"up" | "down" | "flat"`): A direção da variação (`delta`).
  - `data-tone` (`"good" | "bad" | "neutral"`): Se a direção é boa, ruim ou neutra (`delta.goodWhen`).
- `classNames.icon`
- `classNames.chevron`
- `classNames.sparkline`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [LinkRenderProps](https://geminexus.github.io/Reactify/api/tipos/LinkRenderProps.md), [MetricDelta](https://geminexus.github.io/Reactify/api/tipos/MetricDelta.md), [MetricLayout](https://geminexus.github.io/Reactify/api/tipos/MetricLayout.md), [MetricPart](https://geminexus.github.io/Reactify/api/tipos/MetricPart.md), [MetricTrendSlotVars](https://geminexus.github.io/Reactify/api/tipos/MetricTrendSlotVars.md), [MetricValueSlotVars](https://geminexus.github.io/Reactify/api/tipos/MetricValueSlotVars.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md), [PluralForms](https://geminexus.github.io/Reactify/api/tipos/PluralForms.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Metric.json](https://geminexus.github.io/Reactify/api/Metric.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
