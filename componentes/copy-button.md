# CopyButton

Botão que copia um texto e confirma ali mesmo: o ícone vira ✓ por um instante e o leitor de tela ouve a confirmação. Só ícone, ou com rótulo.

```tsx
import { CopyButton } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` (obrigatória) | `string \| (() => string)` | — | O texto que vai para a área de transferência; em função, lido na hora do clique. |
| `children` | `ReactNode` | — | O rótulo visível ("Copiar link"). Sem ele, o botão é só o ícone, e o nome acessível vem de `aria-label` (padrão: `messages.copy`). |
| `aria-label` | `string` | — | O nome acessível do botão só ícone. Padrão: `messages.copy`. |
| `variant` | `KitVariant` | `"text"` | O estilo do botão. |
| `icon` | `ReactNode` | — | O ícone no lugar do de copiar (o papel `copy` dos ícones do kit). |
| `copiedLabel` | `string` | — | O texto da confirmação, visível no botão com rótulo e anunciado. Padrão: `messages.copied`. |
| `size` | `"sm" \| "md" \| "lg"` | `"sm"` | O tamanho do botão. Padrão: `"sm"`. |
| `timeout` | `number` | `2000` | Quanto o "copiado" fica à vista, em ms. Padrão: `Timing.success` (2000). |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do botão. |
| `className` | `string` | — | Classes extras no botão; vencem as do kit no merge. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `classNames` | `ClassNames<ButtonPart, ButtonClassState>` | — | Classes por parte (`buttonParts`); somam às do kit e às dos padrões. Cada parte aceita texto ou função do estado (`ButtonClassState`): `{ spinner: ({ loading }) => (loading ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `appendIcon` | `ReactNode` | — | Ícone depois do rótulo. Decorativo: fica fora do nome acessível. |
| `slots` | `Slots<ButtonSlotVars>` | — | Conteúdo trocável por parte (`ButtonSlotVars`): `feedbackEffect`, a camada de efeito de cada disparo do `feedback`. @example slots={{ feedbackEffect: ({ reducedMotion, done }) => (reducedMotion ? null : <Burst onEnd={done} />) }} |
| `loading` | `boolean` | — | Em andamento: bloqueia novos cliques sem tirar o foco do botão. Só o `prependIcon` (ou um `<svg>` que seja filho direto) cede o lugar ao indicador; sem ele, o indicador cobre o conteúdo, que fica transparente no lugar, e a largura e o nome acessível não mudam. Em `text` e `plain` sem ícone, que não têm caixa, o indicador entra antes do rótulo, que continua visível. O rótulo fica o mesmo enquanto carrega: trocar o texto ("Salvar" → "Salvando") muda a largura do botão. O indicador e o `aria-busy` dizem que a ação está em andamento; o resultado se anuncia depois (`success` ou o erro da tela). |
| `disabled` | `boolean \| string` | — | Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado, mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Prefira o motivo a um botão mudo sempre que a pessoa puder resolver o bloqueio ("Sem estoque no depósito"). Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `slotProps` | `SlotProps<ButtonSlotProps>` | — | Props das subpeças do kit (`ButtonSlotProps`): `tooltip`, a dica do motivo do desabilitado. Somam às do kit e às dos padrões (`KitDefaults`, chave `Button`); a instância vence. @example <Button disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Vender</Button> |
| `href` | `` | — |  |
| `feedback` | `ButtonFeedback` | — | Retorno a cada disparo (`ButtonFeedback`): a vibração (`haptic`), a animação `pop` do kit e as portas da animação do app: o `data-feedback` da raiz (`odd`/`even`, alternado), a parte `feedbackContent` (remonta a cada disparo) e o `slots.feedbackEffect`. Nunca dispara na montagem. Roda depois do `onClick`; o `event.preventDefault()` nele cancela o disparo. @example <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />} feedback={{ haptic: "tap", animation: "pop" }}><HeartIcon aria-hidden /></Button> |
| `block` | `Responsive<boolean>` | — | Ocupa a largura toda do contêiner (`w-full`). Aceita valor por breakpoint, resolvido por CSS (sem esperar a hidratação): `block={{ mobile: true }}` é a largura toda só no celular, como no rodapé de um formulário. |
| `loadingVariant` | `"spinner" \| "border"` | `"spinner"` | Como o `loading` aparece. `spinner`: o indicador girando, como descrito em `loading`. `border`: um traço percorre a borda do botão e o conteúdo fica como está, à vista; o botão segue bloqueado, focável e com `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto corre. Padrão: `spinner`. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onCopy` | `(text: string) => void` | Chamado depois de copiar, com o texto. |
| `onError` | `(error: unknown) => void` | Chamado quando a área de transferência recusa. |
| `onSuccessEnd` | `() => void` | Chamado quando o sucesso some, `Timing.success` (padrão 2000 ms) depois de o sucesso aparecer (`success` em `true` e sem `loading`). |

### Slots

- `slots.feedbackEffect`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ButtonFeedbackEffectVars>`

### Partes

- `className`
  - `data-variant` (`"flat" | "tonal" | "outlined" | "text" | "plain" | "solo"`): O estilo da superfície em vigor (`variant`).
  - `data-color`: O papel em vigor (`color`): um tom do kit ou a cor livre dada.
  - `data-loading`: Em andamento (`loading`).
  - `data-success`: O sucesso à vista (`success`).
  - `data-pressed`: Botão de alternância marcado (`pressed` ou `defaultPressed`); o `aria-pressed` diz o mesmo.
  - `data-disabled`: Bloqueado: `disabled` (com ou sem motivo) ou carregando.
  - `data-feedback` (`"odd" | "even"`): Cada disparo do `feedback` (nunca na montagem): `odd` no 1º, `even` no 2º e assim alternado, para a animação da raiz recomeçar (o mesmo `@keyframes` sob dois nomes, um por valor). Ausente antes do 1º disparo.
- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.success`
- `classNames.feedbackContent`
  - `data-feedback`: A parte remontou num disparo do `feedback`: a animação dela (`data-feedback:` no `classNames.feedbackContent`) começa do zero a cada disparo, com um nome só.
- `classNames.feedbackEffect`
- `classNames.spinner`

Tipos do kit citados: [ButtonClassState](https://geminexus.github.io/Reactify/api/tipos/ButtonClassState.md), [ButtonFeedback](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedback.md), [ButtonFeedbackEffectVars](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedbackEffectVars.md), [ButtonPart](https://geminexus.github.io/Reactify/api/tipos/ButtonPart.md), [ButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotProps.md), [ButtonSlotVars](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Guia

### Props

#### Só ícone, com o nome do que copia

Sem `children`, o botão é só o ícone, e o `aria-label` é o nome dele. Numa lista, diga o que cada um copia: vários botões “Copiar” iguais não ajudam quem navega pelo leitor de tela.

```tsx title="rastreio.tsx"
import { Chip, CopyButton } from "@geminexus/reactify";

const deliveries = [
  { id: "4827", customer: "Mercado Bom Preço", code: "BR482715930PT", status: "Em transporte" },
  {
    id: "4821",
    customer: "Livraria do Bairro",
    code: "BR482112044PT",
    status: "Saiu para entrega",
  },
  { id: "4809", customer: "Empório Vida Plena", code: "BR480977316PT", status: "Entregue" },
] as const;

const statusColors = {
  "Em transporte": "progress",
  "Saiu para entrega": "warning",
  Entregue: "success",
} as const;

function TrackingCodes() {
  return (
    <ul className="flex w-full max-w-md flex-col divide-y divide-border">
      {deliveries.map((delivery) => (
        <li key={delivery.id} className="flex items-center gap-3 py-2.5">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="text-ui font-medium break-words">
              #{delivery.id} · {delivery.customer}
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Chip variant="tonal" color={statusColors[delivery.status]} density="compact">
                {delivery.status}
              </Chip>
              <code className="font-mono text-meta text-muted-foreground">{delivery.code}</code>
            </div>
          </div>
          {/* Só ícone: o nome acessível diz o que cada botão copia. */}
          <CopyButton
            value={delivery.code}
            aria-label={`Copiar o código de rastreio do pedido ${delivery.id}`}
          />
        </li>
      ))}
    </ul>
  );
}
```

#### Com rótulo

Com `children`, o botão ganha o rótulo ao lado do ícone, e `size` (`"sm"`, `"md"`, `"lg"`, padrão `"sm"`) passa a valer. Ao copiar, o rótulo dá lugar ao ✓ e à confirmação, sem mudar a largura do botão.

```tsx title="com-rotulo.tsx"
import { CopyButton } from "@geminexus/reactify";

function WithLabel() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton value="BR482715930PT">Copiar código</CopyButton>
      <CopyButton value="BR482715930PT" variant="outlined" size="md">
        Copiar código
      </CopyButton>
      <CopyButton value="BR482715930PT" variant="flat" color="primary" size="lg">
        Copiar código
      </CopyButton>
    </div>
  );
}
```

#### Estilo do Button

A peça é um `Button`: aceita `variant`, `color`, `rounded`, `disabled` (com o motivo) e as outras props de estilo dele. Sem `variant`, o botão é `text`, discreto ao lado do valor.

```tsx title="estilos.tsx"
import { CopyButton } from "@geminexus/reactify";

const variants = ["text", "outlined", "tonal", "flat"] as const;

function Styles() {
  return (
    <div className="grid w-full max-w-md grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-4">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <CopyButton
            value="FRETE10"
            variant={variant}
            aria-label={`Copiar o cupom FRETE10 (${variant})`}
          />
          <code className="font-mono text-meta text-muted-foreground">{variant}</code>
        </div>
      ))}
    </div>
  );
}
```

#### Valor lido na hora

`value` aceita uma função, chamada no clique: serve ao texto que muda com a tela (o link com os filtros, o conteúdo de um campo) sem guardar outro estado.

```tsx title="valor-na-hora.tsx"
import { ButtonToggle, CopyButton } from "@geminexus/reactify";
import { useState } from "react";

const periods = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
];

function ReportLink() {
  const [period, setPeriod] = useState<readonly string[]>(["30"]);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <ButtonToggle
        label="Período do relatório"
        items={periods}
        value={period}
        onValueChange={setPeriod}
        mandatory
      />
      <code className="font-mono text-meta break-all text-muted-foreground">
        loja.example.com/relatorios/vendas?dias={period[0]}
      </code>
      {/* A função roda no clique: o link sai com o período escolhido na hora. */}
      <CopyButton
        variant="outlined"
        size="md"
        value={() => `https://loja.example.com/relatorios/vendas?dias=${period[0]}`}
      >
        Copiar link do relatório
      </CopyButton>
    </div>
  );
}
```

### Eventos

#### onCopy e onError

`onCopy` roda depois de copiar, com o texto; `onError`, quando a área de transferência recusa (sem permissão, página sem HTTPS). O ✓ já confirma: use o `onCopy` quando há algo a mais para dizer ou registrar. `timeout` muda quanto o ✓ fica à vista.

```tsx title="avisar-ao-copiar.tsx"
import { CopyButton, toast } from "@geminexus/reactify";

function CopyWithToast() {
  return (
    <div className="flex items-center gap-2 text-ui">
      <span>
        Cupom <code className="font-mono font-medium">FRETE10</code>
      </span>
      <CopyButton
        value="FRETE10"
        aria-label="Copiar o cupom FRETE10"
        // O ✓ já confirma; o aviso serve quando há algo a mais para dizer.
        onCopy={(text) => toast.success(`Cupom ${text} copiado. Vale até domingo.`)}
        onError={() => toast.error("Não deu para copiar. Selecione o cupom e copie à mão.")}
      />
    </div>
  );
}
```

### Exemplos

#### Link de pagamento num cartão

A ação principal do cartão é copiar: o botão vai nas `actions`, com rótulo e no estilo `flat`.

```tsx title="link-de-pagamento.tsx"
import { Card, Chip, CopyButton, useFormat } from "@geminexus/reactify";

const invoice = {
  id: "F-2310",
  customer: "Empório Vida Plena",
  total: 1289.5,
  dueAt: new Date(2026, 11, 30),
  link: "https://pagar.example.com/f/2310",
};

function PaymentLink() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <Card
      title={`Fatura ${invoice.id}`}
      subtitle={invoice.customer}
      headerActions={
        <Chip variant="tonal" color="warning" density="compact">
          Aguardando pagamento
        </Chip>
      }
      actions={
        <CopyButton value={invoice.link} variant="flat" color="primary" size="md">
          Copiar link de pagamento
        </CopyButton>
      }
      className="w-full max-w-sm"
    >
      <p className="text-heading tabular-nums">{formatNumber("currency", invoice.total)}</p>
      <p className="text-meta text-muted-foreground">
        Vence em {formatDate(invoice.dueAt, "date")}. O link abre o pagamento por Pix ou cartão.
      </p>
    </Card>
  );
}
```

#### Chave de API num campo só leitura

O valor fica num `TextField` com `readonly`, que a pessoa também pode selecionar, e o botão entra no fim do campo, pelo slot `appendInner`.

```tsx title="chave-de-api.tsx"
import { CopyButton, TextField } from "@geminexus/reactify";

function ApiKeyField() {
  return (
    <div className="w-full max-w-md">
      <TextField
        label="Chave da API de pedidos"
        hint="Mostrada só agora. Guarde num cofre de senhas."
        defaultValue="loja_live_7f3k92mxq4tz81bn"
        readonly
        classNames={{ control: "font-mono" }}
        // O botão mora no fim do campo, onde a pessoa espera a ação do valor.
        slots={{
          appendInner: (
            <CopyButton value="loja_live_7f3k92mxq4tz81bn" aria-label="Copiar a chave da API" />
          ),
        }}
      />
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Enter` `Espaço` | Copia o texto. |

- É um botão de verdade. Só ícone, o nome vem do `aria-label` (sem ele, o texto de `messages.copy`); com rótulo, do próprio rótulo.
- A confirmação é anunciada ao leitor de tela pelo próprio botão, sem tirar o foco dele; a falha também é anunciada.
- O ✓ não é o único sinal: o anúncio acompanha a troca do ícone.
- A área de transferência só existe em contexto seguro (HTTPS ou localhost). Fora dele, a cópia falha, o `onError` é chamado e o console avisa em desenvolvimento.

## Quando usar e quando não usar

Use ao lado de um valor que a pessoa leva para outro lugar: código de rastreio, link de pagamento, chave de API, cupom, chave Pix.

- Para copiar a partir de outra peça (um item de menu, uma linha da tabela), use o `useCopy`, que dá `copy` e `copied`.
- Para um bloco de código, o **CodeBlock** já traz o botão de copiar.
- Não use para valores que a pessoa só lê: o botão a mais vira ruído.

## Veja também

- [Button](https://geminexus.github.io/Reactify/componentes/button.md)
- [CodeBlock](https://geminexus.github.io/Reactify/componentes/code-block.md)
- [TruncatedText](https://geminexus.github.io/Reactify/componentes/truncated-text.md)
