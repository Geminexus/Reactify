# Metric

Um número com nome, em algarismos tabulares, com a variação contra o período anterior dita em texto e não só na cor.

```tsx
import { Metric } from "@geminexus/reactify";
```

## API

### Props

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

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `(event: MouseEvent<HTMLButtonElement>) => void` | Ação na mesma tela (trocar de aba, abrir um painel): a métrica inteira vira um botão, como o link do `href`, com o rótulo como nome. Com `href` junto, vale o `href` (aviso em dev). |

### Slots

- `slots.value`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<MetricValueSlotVars>`
- `slots.trend`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<MetricTrendSlotVars>`

### Partes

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

## Anatomia

- `className`: Raiz
- `classNames.label`: Rótulo
- `classNames.value`: Valor
- `classNames.trend`: Selo da variação
- `classNames.icon`: Ícone do rótulo
- `classNames.chevron`
- `classNames.sparkline`

## Guia

### Props

#### Formatos

`format` usa os formatos da coluna `number` da `DataTable`, no `locale` e na `currency` do `KitProvider`: `percent` recebe a fração (0,0425 vira 4,25%), `duration` recebe milissegundos e `compact` abrevia a partir de 10 mil. `fractionDigits` fixa as casas de `decimal` e `percent`. `currency` dá a moeda própria do valor (`USD`) quando ela difere da do provider, e vale também na variação. O slot `value` troca o conteúdo do número (some uma unidade) e o `trend`, o do selo da variação; ambos recebem `renderDefault`, e sem ele no `trend` a leitura da variação fica com o app (`spoken`).

```tsx title="formatos.tsx"
import { Metric } from "@geminexus/reactify";

function Formats() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-6">
      <Metric label="Pedidos no mês" value={1_284} format="integer" />
      <Metric label="Ticket médio" value={186.4} format="currency" />
      {/* A moeda própria do valor, quando difere da do provider. */}
      <Metric label="Receita no exterior" value={12_800} format="currency" currency="USD" />
      <Metric label="Conversão" value={0.0425} format="percent" fractionDigits={2} />
      <Metric label="Peso médio por pacote" value={2.35} format="decimal" fractionDigits={2} />
      <Metric label="Tempo de separação" value={754_000} format="duration" />
      <Metric label="Visitas na loja" value={1_482_310} format="compact" />
    </div>
  );
}
```

#### Variação

`delta` compara com o período anterior. `goodWhen` diz qual direção é boa: pedidos melhoram para cima e tempo de atendimento, para baixo; sem ele, o selo fica neutro. A seta e o sinal acompanham a cor, e o leitor de tela ouve aumento ou queda.

```tsx title="variacao.tsx"
import { Metric } from "@geminexus/reactify";

function Variation() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-6">
      {/* Pedidos melhoram para cima: a alta é boa. */}
      <Metric
        label="Pedidos na semana"
        value={312}
        delta={{ value: 28, label: "vs. semana anterior", goodWhen: "up" }}
      />
      {/* O tempo de atendimento melhora para baixo: a queda é boa. */}
      <Metric
        label="Tempo médio de atendimento"
        value={252_000}
        format="duration"
        delta={{ value: -38_000, label: "vs. semana anterior", goodWhen: "down" }}
      />
      {/* Devoluções em alta: ruim. */}
      <Metric
        label="Devoluções"
        value={17}
        delta={{ value: 5, label: "vs. semana anterior", goodWhen: "down" }}
      />
    </div>
  );
}
```

#### Rótulo no plural

O `label` aceita as formas do plural, escolhidas pelo `value`: `one` para 1 e `other` para o resto. Em pt-BR o 0 cai em `one`; passe a chave `0` quando o zero pode aparecer. Sem valor ou carregando, vale `other`. Sem `#`: o número já aparece como valor.

```tsx title="rotulo-plural.tsx"
import { Metric } from "@geminexus/reactify";

function PluralLabel() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-6">
      {[0, 1, 37].map((count) => (
        <Metric
          key={count}
          label={{
            0: "nenhum pedido em aberto",
            one: "pedido em aberto",
            other: "pedidos em aberto",
          }}
          value={count}
        />
      ))}
    </div>
  );
}
```

#### Link e carregando

Com `href`, a métrica inteira vira link (pelo `linkRenderer` do `KitProvider`), com a seta ao lado do rótulo. `loading` troca o número e a variação por esqueleto e mantém o rótulo. Clique em Atualizar.

```tsx title="link-e-carregando.tsx"
import { Button, KitProvider, Metric, Stack, type LinkRenderer } from "@geminexus/reactify";
import { RefreshCwIcon } from "lucide-react";
import { useCallback, useState } from "react";

const card = "rounded-lg border border-border bg-card p-4";

function LinkAndLoading() {
  const [loading, setLoading] = useState(false);
  const [opened, setOpened] = useState<string>();
  // No app, o `linkRenderer` é o `<Link>` do router; aqui, um estado guarda
  // o destino para mostrar aonde o clique iria.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setOpened(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  const refresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };
  return (
    <KitProvider linkRenderer={linkRenderer}>
      <Stack gap="md" className="w-full">
        <Button
          className="self-start"
          loading={loading}
          prependIcon={<RefreshCwIcon aria-hidden />}
          onClick={refresh}
        >
          Atualizar
        </Button>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
          <Metric
            label="Faturas vencidas"
            value={7}
            href="/faturas?situacao=vencida"
            loading={loading}
            delta={{ value: 2, label: "desde ontem", goodWhen: "down" }}
            className={card}
          />
          <Metric
            label="A receber em dezembro"
            value={18_430.5}
            format="currency"
            href="/faturas?situacao=aberta"
            loading={loading}
            className={card}
          />
        </div>
        <p role="status" className="m-0 text-meta text-muted-foreground">
          {opened ? `Abriria ${opened}` : "Clique num cartão."}
        </p>
      </Stack>
    </KitProvider>
  );
}
```

### Exemplos

#### Painel de vendas

Cada métrica num cartão (a borda e o espaço no `className`), numa grade de colunas de ao menos 13rem: cabem quantas a largura deixar, sem breakpoint. A receita em moeda tem a variação em porcentagem, num `format` próprio. Valor longo quebra só no espaço, e o número que nem assim cabe corta e abre inteiro na dica.

```tsx title="painel-de-vendas.tsx"
import { Metric } from "@geminexus/reactify";
import { PackageXIcon, ShoppingCartIcon, StarIcon, WalletIcon } from "lucide-react";

// O cartão de cada métrica: a borda e o espaço vão no `className`.
const card = "rounded-lg border border-border bg-card p-4";

function SalesDashboard() {
  return (
    // Cada cartão tem ao menos 12rem: os quatro cabem numa linha da coluna larga.
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
      <Metric
        label="Receita no mês"
        value={48_200}
        format="currency"
        prependIcon={<WalletIcon aria-hidden />}
        delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
        className={card}
      />
      <Metric
        label="Pedidos"
        value={1_284}
        prependIcon={<ShoppingCartIcon aria-hidden />}
        delta={{ value: 96, label: "vs. novembro", goodWhen: "up" }}
        className={card}
      />
      <Metric
        label="Taxa de devolução"
        value={0.032}
        format="percent"
        fractionDigits={1}
        prependIcon={<PackageXIcon aria-hidden />}
        delta={{ value: -0.004, label: "vs. novembro", goodWhen: "down" }}
        className={card}
      />
      <Metric
        label="Nota média dos produtos"
        value={4.6}
        format="decimal"
        fractionDigits={1}
        prependIcon={<StarIcon aria-hidden />}
        delta={{ value: 0, label: "vs. novembro" }}
        className={card}
      />
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Leva ao link da métrica, quando há `href`. |

- A métrica é uma lista de definição (`dl`): o rótulo é o termo e o valor, a definição.
- A variação é lida em palavras (aumento de 12%, queda de R$ 1,25, sem variação), não só pela cor.
- O carregando anuncia Carregando com o nome da métrica.
- O `label` aceita um nó (selo, ênfase): passe `textValue` com o texto, que dá o nome do link e do carregando.
- Valor ausente aparece como — e é lido como sem valor.

## Quando usar e quando não usar

Use para o resumo de uma área: pedidos no período, receita, tempo médio de atendimento.

- Para série no tempo, use um gráfico.
- Para número dentro de uma tabela, use a coluna `number` da **DataTable**.

## Veja também

- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
