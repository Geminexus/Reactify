# Alert

Aviso fixo na página, com ícone e texto em cada tom: o que aconteceu, o próximo passo e, se preciso, as ações.

```tsx
import { Alert } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `tone` | `AlertTone` | `"info"` | Tom do aviso: escolhe o ícone padrão, a cor e o anúncio (`danger` e `warning` são anunciados na hora). Padrão: `info`. |
| `color` | `KitColor` | — | Cor no lugar da cor do tom: outro tom do kit (`primary`, `neutral`, `progress`...) ou uma cor CSS livre. O ícone e o anúncio continuam os do `tone`. Com cor livre, o contraste AA do texto fica com quem passa a cor. |
| `variant` | `AlertVariant` | `"tonal"` | Superfície. Padrão: `tonal`. |
| `icon` | `ReactNode \| false` | — | Ícone no lugar do ícone do tom (elemento de qualquer biblioteca), ou `false` para tirar o ícone. Sem ícone, o título carrega o tom sozinho: escreva-o de modo que o sentido não dependa da cor. |
| `title` | `ReactNode` | — | Frase curta do que aconteceu, em destaque. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`). Sem ele, o título é um `div`. |
| `children` | `ReactNode` | — | Detalhe e próximo passo. |
| `actions` | `ReactNode \| ((api: { close: () => void; }) => ReactNode)` | — | Ações do aviso, abaixo do texto (botões do kit, links). Para a ação herdar a cor do aviso em qualquer variante, use `color="currentColor"` no Button. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro e vão do aviso. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta à da subárvore. |
| `rounded` | `KitRounded` | `"xl"` | Raio dos cantos. Padrão: `xl`. |
| `border` | `"start"` | — | `start`: faixa de 4px na cor sólida do tom (a do traço do `Progress`) na borda inicial. Sem ela, o aviso só tem o contorno da variante. |
| `className` | `string` | — | Classes extras na raiz do aviso (margem, largura). |
| `classNames` | `ClassNames<AlertPart>` | — | Classes por parte (`alertParts`): `icon` (a casa do ícone), `title`, `content` (o detalhe), `actions` e `close` (o X). O `close` já tem classes responsivas de margem (`sm:-my-2 sm:-me-2`): para trocá-las, use o mesmo prefixo (`sm:my-0`). |
| `closable` | `boolean` | `false` | Torna o aviso dispensável: aparece o X e arrastar para o lado (toque ou mouse) além de 80px pede o fechamento; abaixo disso, volta ao lugar. Espace os avisos com `gap` no contêiner: o vão recolhe junto; com `space-y-*`, os vizinhos saltam esse espaço. |
| `open` | `boolean` | — | Aviso visível (controlado). Padrão: aberto, sem estado no app. |
| `defaultOpen` | `boolean` | `true` | Estado inicial do modo não controlado. Padrão: `true`. |
| `dismissLabel` | `string` | — | Nome acessível do X. Padrão: o `dismissAlert` das mensagens do kit. |
| `slots` | `Slots<AlertSlotMap>` | — | Conteúdo das partes, com o padrão em `renderDefault`: `icon` (o que vai na casa do ícone, que o kit mantém com a medida e o alinhamento), `title` (o texto, dentro do elemento do título) e `close` (o X inteiro, com o `close` do kit). O slot desenha a parte mesmo sem a prop (`icon` com `false`, sem `title`); `null` a tira. Aceita padrão pelo `KitDefaults` (chave `Alert`): um ícone próprio por tom em todo o app, por exemplo. Atenção ao `title` no padrão: ele roda em todo aviso da subárvore, também nos sem `title`; devolva `renderDefault()` (vazio sem título) quando não houver o que acrescentar. @example slots={{ icon: ({ tone }, renderDefault) => (tone === "danger" ? <ShieldAlertIcon /> : renderDefault()) }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Chamado quando o X, o arrasto ou o `close` de `actions` pedem fechar (`false`). Controlado, quem usa decide: se o `open` não mudar, o aviso fica e o X segue valendo. |
| `onExited` | `() => void` | Chamado uma vez, ao fim da saída (depois de deslizar e de a altura recolher): é onde o app tira o aviso da lista. |

### Slots

- `slots.icon`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ tone: AlertTone; icon: ReactNode; }>`
- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.close`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ close: () => void; label: string; }>)`

### Partes

- `className`
  - `data-tone` (`"info" | "success" | "warning" | "danger"`): O tom em vigor (`tone`).
  - `data-variant` (`"tonal" | "outlined" | "flat" | "solo"`): A superfície em vigor (`variant`).
- `classNames.icon`
- `classNames.title`
- `classNames.content`
- `classNames.actions`
- `classNames.close`

Tipos do kit citados: [AlertPart](https://geminexus.github.io/Reactify/api/tipos/AlertPart.md), [AlertSlotMap](https://geminexus.github.io/Reactify/api/tipos/AlertSlotMap.md), [AlertTone](https://geminexus.github.io/Reactify/api/tipos/AlertTone.md), [AlertVariant](https://geminexus.github.io/Reactify/api/tipos/AlertVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.icon`: Ícone do tom
- `classNames.title`: Título
- `classNames.content`: Detalhe
- `classNames.actions`: Ações
- `classNames.close`: Dispensar (X)

## Guia

### Props

#### Tom e variante

O `tone` escolhe o ícone, a cor e o anúncio; o padrão é `info`. A `variant` é a superfície: `tonal` (padrão), `outlined` ou `flat`. Troque a variante acima dos quatro tons.

```tsx title="tons-e-variantes.tsx"
import { Alert, ButtonToggle, type AlertVariant } from "@geminexus/reactify";
import { useState } from "react";

const variants = [
  { value: "tonal", label: "tonal" },
  { value: "outlined", label: "outlined" },
  { value: "flat", label: "flat" },
];

function TonesAndVariants() {
  const [variant, setVariant] = useState(["tonal"]);
  const current = variant[0] as AlertVariant;
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ButtonToggle
        label="Variante"
        items={variants}
        value={variant}
        onValueChange={setVariant}
        mandatory
        className="self-start"
      />
      <Alert tone="info" variant={current} title="Pedido em separação">
        O pedido #4821 sai do estoque amanhã às 9h.
      </Alert>
      <Alert tone="success" variant={current} title="Fatura paga">
        O comprovante foi enviado ao cliente por e-mail.
      </Alert>
      <Alert tone="warning" variant={current} title="Estoque baixo">
        Restam 3 unidades da cadeira ergonômica.
      </Alert>
      <Alert tone="danger" variant={current} title="Não deu para emitir a nota">
        O CNPJ do cliente está inválido. Corrija o cadastro e tente de novo.
      </Alert>
    </div>
  );
}
```

#### Cor

`color` troca só a cor: outro tom do kit (`primary`, `neutral`, `progress`) ou uma cor CSS (`color="#0F766E"`). O ícone e o anúncio continuam os do `tone`; com cor livre, o contraste fica com quem passa a cor.

```tsx title="cores.tsx"
import { Alert } from "@geminexus/reactify";

function AlertColors() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert tone="info" color="primary" title="Nova tabela de preços">
        Os preços de dezembro já valem para os pedidos novos.
      </Alert>
      <Alert tone="info" color="neutral" variant="outlined" title="Manutenção programada">
        O painel de faturas fica fora do ar domingo, das 2h às 4h.
      </Alert>
      <Alert tone="info" color="progress" title="Importação em andamento">
        1.240 de 3.000 produtos importados.
      </Alert>
      {/* Cor livre no `flat`: texto branco sobre a cor, que passa AA nos dois temas. */}
      <Alert tone="success" color="#0F766E" variant="flat" title="Entrega concluída">
        O cliente assinou o recebimento às 14h32.
      </Alert>
    </div>
  );
}
```

#### Ícone

`icon` troca o ícone do tom por qualquer `ReactNode`; `icon={false}` o tira. Sem ícone, o texto precisa dizer o tom sozinho. Para o app inteiro, `slots.icon` (no `KitDefaults`, chave `Alert`) recebe o `tone` e o `renderDefault`; `slots.title` e `slots.close` trocam o título e o X da mesma forma.

```tsx title="icones.tsx"
import { Alert } from "@geminexus/reactify";
import { BellRingIcon, TruckIcon } from "lucide-react";

function AlertIcons() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert tone="info" icon={<TruckIcon aria-hidden />} title="Entrega a caminho">
        O pedido #4821 saiu com a transportadora às 8h15.
      </Alert>
      <Alert
        tone="warning"
        variant="outlined"
        icon={<BellRingIcon aria-hidden />}
        title="Lembrete de cobrança"
      >
        A fatura de novembro vence em 2 dias.
      </Alert>
      <Alert tone="info" icon={false}>
        O prazo de entrega conta a partir da confirmação do pagamento.
      </Alert>
    </div>
  );
}
```

#### Ações

Botões em `actions` ficam abaixo do texto; com `color="currentColor"`, herdam a cor do aviso em qualquer variante. Em função, `actions` recebe `close`, e a ação fecha o aviso sem estado no app:

```tsx title="acoes.tsx"
import { Alert, Button } from "@geminexus/reactify";

function AlertActions() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert
        tone="danger"
        title="Pagamento recusado"
        actions={
          <>
            <Button size="sm" variant="outlined" color="currentColor">
              Trocar cartão
            </Button>
            <Button size="sm" variant="text" color="currentColor">
              Falar com o suporte
            </Button>
          </>
        }
      >
        O banco recusou o cartão final 4242 na fatura #1093.
      </Alert>
      <Alert
        tone="info"
        title="Pedido em separação"
        actions={({ close }) => (
          <Button size="sm" variant="outlined" color="currentColor" onClick={close}>
            Entendi
          </Button>
        )}
      >
        O pedido #4821 sai do estoque amanhã às 9h.
      </Alert>
    </div>
  );
}
```

#### Dispensável

Com `closable`, aparece o X e arrastar para o lado (além de 80px) também fecha. O aviso some sozinho; o `onExited`, no fim da saída, é a hora de tirá-lo da lista. Feche os três e mostre de novo.

```tsx title="dispensavel.tsx"
import { Alert, Button, type AlertTone } from "@geminexus/reactify";
import { useState } from "react";

const notices: { id: string; tone: AlertTone; title: string; detail: string }[] = [
  {
    id: "estoque",
    tone: "warning",
    title: "Estoque baixo",
    detail: "Restam 3 unidades da cadeira ergonômica.",
  },
  {
    id: "separacao",
    tone: "info",
    title: "Pedido em separação",
    detail: "O pedido #4821 sai do estoque amanhã às 9h.",
  },
  {
    id: "fatura",
    tone: "success",
    title: "Fatura paga",
    detail: "O comprovante foi enviado ao cliente por e-mail.",
  },
];

function DismissibleAlerts() {
  const [visible, setVisible] = useState(notices.map((notice) => notice.id));
  return (
    // `gap` no contêiner: o vão recolhe junto com o aviso que sai.
    <div className="flex w-full max-w-xl flex-col gap-3">
      {notices
        .filter((notice) => visible.includes(notice.id))
        .map((notice) => (
          <Alert
            key={notice.id}
            tone={notice.tone}
            title={notice.title}
            closable
            // Só no fim da saída o aviso sai da lista.
            onExited={() => setVisible((ids) => ids.filter((id) => id !== notice.id))}
          >
            {notice.detail}
          </Alert>
        ))}
      {visible.length < notices.length && (
        <Button className="self-start" onClick={() => setVisible(notices.map((n) => n.id))}>
          Mostrar os avisos de novo
        </Button>
      )}
    </div>
  );
}
```

#### Densidade e faixa lateral

`density="compact"` tira respiro para uma lista de avisos, e `border="start"` põe a faixa de 4px na cor sólida do tom. `density` aceita valor por breakpoint (`{ mobile: "compact" }`).

```tsx title="densidade-e-faixa.tsx"
import { Alert } from "@geminexus/reactify";

function DensityAndStripe() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Alert tone="warning" density="compact" border="start" title="Cadeira ergonômica">
        3 unidades no estoque; o mínimo é 10.
      </Alert>
      <Alert tone="warning" density="compact" border="start" title="Mesa de reunião">
        1 unidade no estoque; o mínimo é 4.
      </Alert>
      <Alert tone="danger" density="compact" border="start" title="Gaveteiro com rodízio">
        Sem estoque desde 2 de dezembro.
      </Alert>
    </div>
  );
}
```

### Exemplos

#### Fatura com pagamento recusado

O aviso de erro no topo do detalhe, com a ação que resolve, e um aviso informativo dispensável logo abaixo.

```tsx title="fatura-recusada.tsx"
import { Alert, Button, Card, useFormat } from "@geminexus/reactify";
import { CreditCardIcon } from "lucide-react";

import { invoice } from "./fatura";

function DeclinedInvoice() {
  const { formatDate, formatNumber } = useFormat();
  return (
    <Card title={`Fatura #${invoice.id}`} subtitle={invoice.customer} className="w-full">
      <div className="flex flex-col gap-4">
        <Alert
          tone="danger"
          title="Pagamento recusado"
          actions={
            <Button
              size="sm"
              variant="outlined"
              color="currentColor"
              prependIcon={<CreditCardIcon aria-hidden />}
            >
              Trocar cartão
            </Button>
          }
        >
          O banco recusou o cartão final {invoice.card}. A fatura vence em{" "}
          {formatDate(invoice.dueDate, "date")}.
        </Alert>
        <Alert tone="info" variant="outlined" density="compact" closable>
          A segunda tentativa de cobrança acontece automaticamente em 2 dias.
        </Alert>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-ui">
          <dt className="text-muted-foreground">Valor</dt>
          <dd className="text-end font-semibold tabular-nums">
            {formatNumber("currency", invoice.total)}
          </dd>
          <dt className="text-muted-foreground">Vencimento</dt>
          <dd className="text-end tabular-nums">{formatDate(invoice.dueDate, "date")}</dd>
          <dt className="text-muted-foreground">Itens</dt>
          <dd className="text-end tabular-nums">{invoice.items}</dd>
        </dl>
      </div>
    </Card>
  );
}
```

```ts title="fatura.ts"
export const invoice = {
  id: "1093",
  customer: "Mercado Bom Preço",
  card: "4242",
  total: 1249.9,
  dueDate: "2026-12-10",
  items: 14,
};
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Passa pelas ações e pelo X, na ordem. |
| `Enter` `Espaço` | No X, fecha o aviso; o foco vai ao próximo elemento. |

- `danger` e `warning` são anunciados na hora (`role="alert"`); `info` e `success`, com calma (`role="status"`).
- Todo tom tem ícone e texto: a cor nunca é a única pista.
- O nome do X sai das mensagens do kit (“Dispensar aviso”) ou de `dismissLabel`.
- Ao fechar, o foco que estava dentro do aviso vai ao próximo elemento focável, e não cai no `body`.

## Quando usar e quando não usar

Use para algo que continua valendo enquanto a pessoa está na tela: um bloqueio, um prazo, um pagamento recusado.

- Para confirmar uma ação que acabou de acontecer, use o `toast()`.
- Para o erro de uma busca de dados, deixe o **QueryState** mostrar.

## Veja também

- [QueryState](https://geminexus.github.io/Reactify/componentes/query-state.md)
- [Toaster](https://geminexus.github.io/Reactify/componentes/toaster.md)
