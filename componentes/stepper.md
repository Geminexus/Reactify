# Stepper

As etapas de um processo e onde a pessoa está nele. Com painéis, vira assistente: Voltar, Continuar, validação antes de avançar e Concluir.

```tsx
import { Stepper } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `steps` (obrigatória) | `ReadonlyArray<StepConfig>` | — | As etapas, na ordem: `id`, título, descrição, ícone, estado, conteúdo e painel opcionais. |
| `value` | `string` | — | `id` da etapa em andamento (controlado); as anteriores contam como concluídas (salvo `done`, `error` e `disabled`). Um `id` inexistente ou desabilitado (aqui ou em `defaultValue`) avisa em dev e mostra a primeira etapa habilitada; sem etapa habilitada, o Stepper não desenha nada. |
| `defaultValue` | `string` | — | Etapa inicial no modo não controlado. Padrão: a primeira etapa habilitada. |
| `clickable` | `boolean \| "visited"` | `false` | Etapas viram botão: `true` todas, `"visited"` só as concluídas (pela posição ou por `done`) e a atual, `false` (padrão) nenhuma. `StepConfig.clickable` vence por etapa. O clique troca a etapa (no controlado, pede por `onValueChange`). |
| `canAdvance` | `(id: string) => boolean \| Promise<boolean>` | — | Validação antes de sair da etapa pelo Continuar (e pelo Concluir): recebe o `id` da atual; `false` segura a etapa. Em `Promise`, o botão fica carregando enquanto ela roda, e outro clique não empilha. Se a `Promise` rejeitar, a etapa fica e o botão volta ao normal; o erro é do app (mostre um toast, por exemplo), e o kit só o registra no `console.error` em dev. |
| `actions` | `boolean` | `true` | Linha de ações do assistente (Voltar, Continuar, Concluir). Padrão `true`; `false` deixa o painel em função conduzir pelos `StepperControls`. |
| `backLabel` | `string` | — | Rótulo do Voltar. Padrão: `messages.stepperBack` ("Voltar"). |
| `nextLabel` | `string` | — | Rótulo do Continuar. Padrão: `messages.stepperNext` ("Continuar"). |
| `finishLabel` | `string` | — | Rótulo do Concluir. Padrão: `messages.stepperFinish` ("Concluir"). |
| `keepMounted` | `boolean \| "visited"` | `"visited"` | Painéis do assistente que ficam montados ao trocar de etapa (o digitado num campo não controlado volta com o Voltar). `"visited"` (padrão): os já abertos; `true`: todos desde o início; `false`: só o da etapa atual. O painel guardado fica `hidden`. |
| `label` | `string` | — | Nome acessível da lista de etapas. |
| `layout` (aceita breakpoint) | `Responsive<StepperLayout>` | `"horizontal"` | `horizontal` (padrão): em linha, com bolinha, título e seta entre as etapas; quando elas não cabem na largura da peça, vira o desenho do `compact` (no servidor e antes da medida, vale o `horizontal`). `compact`: etapas lado a lado com um fio no topo, para espaço apertado; sem espaço, a faixa rola na horizontal, com a ponta esmaecida, e a etapa atual fica à vista. `vertical`: coluna com a linha de ligação entre as bolinhas, o único que empilha. O desenho em vigor sai em `data-layout`. Aceita valor por breakpoint (`{ base: "compact", lg: "vertical" }`), pela tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque troca a estrutura da lista: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `className` | `string` | — | Classes da raiz (margem, padding, largura); a rolagem fica num contêiner interno. |
| `classNames` | `ClassNames<StepperPart>` | — | Classes por parte (`stepperParts`): `step` (cada `li`), `indicator` (a bolinha com o número, o ícone, o ✓ ou o perigo), `label` (o título), `description` (a descrição) e `connector` (o fio entre etapas, incluindo o do topo no `compact`), `head` (a área da etapa, que é o botão quando ela é clicável), `optional` (o "Opcional") e `content` (o `StepConfig.content`). O fio é cheio até a etapa atual, qualquer que seja o estado das etapas antes dela (também depois de uma com erro): a seta do `horizontal`, o fio do topo do `compact` e a linha do `vertical` recebem a mesma classe. No assistente, `header` é o cabeçalho com a lista de etapas, `panel` é a região do painel e `actions`, a linha de botões. A etapa `disabled` com motivo leva `aria-disabled="true"`: é o gancho de estilo dela. |
| `slots` | `StepperSlots` | — | Conteúdo por parte: `indicator` troca o que vai dentro da bolinha (o kit mantém a bolinha), `content` cobre o bloco de texto inteiro (título, descrição, "Opcional" e `content`; o estado lido pelo leitor de tela fica fora dele, com o kit) e `step` cobre a etapa inteira (bolinha, textos e o botão da etapa clicável); o `li`, o fio e o `aria-current` ficam com o kit. Recebe também `onSelect` (o clique do kit, `undefined` se a etapa não é clicável). Chamando o `renderDefault`, o painel do assistente segue nomeado pelo título; sem chamá-lo, é nomeado pelo texto que o app desenha. Em função, recebe `{ index, status, step }` e `renderDefault`. |
| `slotProps` | `SlotProps<StepperSlotProps>` | — | Props das subpeças do kit (`StepperSlotProps`): `tooltip`, a dica do motivo da etapa `disabled` com texto, e `back`, `next` e `finish`, os botões do assistente. @example slotProps={{ tooltip: { side: "bottom" } }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(id: string) => void` | Pedido de troca de etapa (clique, Continuar, Voltar, `goTo`), nos dois modos. |
| `onFinish` | `() => void \| Promise<unknown>` | Concluir na última etapa; em `Promise`, o botão fica carregando até ela assentar. Se rejeitar, o botão volta ao normal; o erro é do app (mostre um toast, por exemplo), e o kit só o registra no `console.error` em dev. |

### Slots

- `slots.indicator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<StepSlotVars>`
- `slots.content`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<StepSlotVars>`
- `slots.step`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<StepItemSlotVars>`

### Partes

- `className`
  - `data-layout` (`"horizontal" | "compact" | "vertical"`): O desenho em vigor (no assistente, no cabeçalho): o `layout` resolvido pelo breakpoint, com o `horizontal` que não cabe na largura da peça desenhado como `compact`. No servidor e antes da medida, vale o `layout` pedido.
  - `data-overflow` (`"none" | "collapsed"`): No assistente, o atributo vai no cabeçalho (`stepper-header`), não na raiz. `collapsed`: o `horizontal` não cabe na largura da peça e é desenhado como `compact`. `none`: o desenho pedido cabe (ou o `layout` já é `compact` ou `vertical`).
- `classNames.step`
  - `data-status` (`"done" | "current" | "upcoming" | "error" | "disabled"`): O estado da etapa (`StepStatus`).
- `classNames.indicator`
- `classNames.label`
- `classNames.description`
- `classNames.connector`
- `classNames.head`
- `classNames.optional`
- `classNames.content`
- `classNames.header`
- `classNames.panel`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [StepConfig](https://geminexus.github.io/Reactify/api/tipos/StepConfig.md), [StepItemSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepItemSlotVars.md), [StepSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepSlotVars.md), [StepperLayout](https://geminexus.github.io/Reactify/api/tipos/StepperLayout.md), [StepperPart](https://geminexus.github.io/Reactify/api/tipos/StepperPart.md), [StepperSlotProps](https://geminexus.github.io/Reactify/api/tipos/StepperSlotProps.md), [StepperSlots](https://geminexus.github.io/Reactify/api/tipos/StepperSlots.md).

## Anatomia

- `className`: Raiz
- `classNames.step`: Etapa
- `classNames.indicator`: Bolinha
- `classNames.label`: Título
- `classNames.description`: Descrição
- `classNames.connector`: Fio entre etapas
- `classNames.head`
- `classNames.optional`
- `classNames.content`
- `classNames.header`
- `classNames.panel`: Painel do assistente
- `classNames.actions`: Ações do assistente

## Guia

### Props

#### Layout

O padrão, `"horizontal"`, põe as etapas em linha, com a seta entre elas; `compact` as deixa lado a lado com um fio no topo, para espaço apertado. Quando o `horizontal` não cabe na largura do Stepper (não da tela), ele vira o `compact`; o `compact` sem espaço rola na horizontal, com a ponta esmaecida e a etapa atual à vista. `vertical` é a coluna com a linha entre as bolinhas, o único que empilha. O desenho em vigor sai em `data-layout`, e `data-overflow="collapsed"` marca o `horizontal` que virou `compact` por falta de largura

```tsx title="layouts.tsx"
import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

function Layouts() {
  return (
    <div className="flex w-full flex-col gap-10">
      <Stepper label="Etapas do pedido" steps={checkoutSteps} defaultValue="pagamento" />
      <Stepper
        layout="compact"
        label="Etapas do pedido, compacto"
        steps={checkoutSteps}
        defaultValue="pagamento"
      />
      <Stepper
        layout="vertical"
        label="Etapas do pedido, vertical"
        steps={checkoutSteps}
        defaultValue="pagamento"
      />
    </div>
  );
}
```

```ts title="etapas.ts"
import type { StepConfig } from "@geminexus/reactify";

// As etapas do checkout, sem painel: o Stepper só mostra onde a pessoa está.
export const checkoutSteps: StepConfig[] = [
  { id: "carrinho", title: "Carrinho", description: "Itens e quantidades" },
  { id: "entrega", title: "Entrega", description: "Endereço e frete" },
  { id: "pagamento", title: "Pagamento", description: "Pix, cartão ou boleto" },
  { id: "confirmacao", title: "Confirmação", description: "Revise e feche o pedido" },
];

// Três etapas de título curto, sem descrição: cabem em linha no palco do Uso
// também no `horizontal`, com a seta entre elas, e os três layouts se distinguem.
export const orderSteps: StepConfig[] = [
  { id: "itens", title: "Itens" },
  { id: "pagamento", title: "Pagamento" },
  { id: "revisao", title: "Revisão" },
];
```

#### Etapas clicáveis

Com `clickable="visited"`, as concluídas e a atual viram botão: dá para voltar, não para pular. `true` libera todas e `StepConfig.clickable` vence por etapa. Clique numa etapa anterior.

```tsx title="clicavel.tsx"
import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

function Clickable() {
  // Só as concluídas e a atual viram botão: dá para voltar, não para pular.
  return (
    <Stepper
      clickable="visited"
      label="Etapas do pedido"
      steps={checkoutSteps}
      defaultValue="pagamento"
    />
  );
}
```

```ts title="etapas.ts"
import type { StepConfig } from "@geminexus/reactify";

// As etapas do checkout, sem painel: o Stepper só mostra onde a pessoa está.
export const checkoutSteps: StepConfig[] = [
  { id: "carrinho", title: "Carrinho", description: "Itens e quantidades" },
  { id: "entrega", title: "Entrega", description: "Endereço e frete" },
  { id: "pagamento", title: "Pagamento", description: "Pix, cartão ou boleto" },
  { id: "confirmacao", title: "Confirmação", description: "Revise e feche o pedido" },
];

// Três etapas de título curto, sem descrição: cabem em linha no palco do Uso
// também no `horizontal`, com a seta entre elas, e os três layouts se distinguem.
export const orderSteps: StepConfig[] = [
  { id: "itens", title: "Itens" },
  { id: "pagamento", title: "Pagamento" },
  { id: "revisao", title: "Revisão" },
];
```

#### Erro, indisponível e opcional

`error` troca a bolinha pelo ícone de perigo; `disabled` deixa a bolinha tracejada e o título riscado (não depende só da cor), e a etapa não pode ser a atual nem trocar no clique; com um texto no lugar de `true`, o motivo, a etapa clicável segue focável, mostra o motivo numa dica e é lida como 'Indisponível: <motivo>' (a dica aceita `slotProps.tooltip`; com `clickable` `visited`, a desabilitada anterior à atual também vira botão inerte); `optional` escreve Opcional sob o título. O fio fica cheio até a etapa atual.

```tsx title="estados.tsx"
import { Stepper } from "@geminexus/reactify";

function States() {
  return (
    <Stepper
      label="Etapas do checkout"
      defaultValue="confirmacao"
      steps={[
        { id: "carrinho", title: "Carrinho" },
        { id: "cupom", title: "Cupom", optional: true },
        { id: "pagamento", title: "Pagamento", error: true, description: "Cartão recusado" },
        { id: "embrulho", title: "Embrulho", disabled: true },
        { id: "confirmacao", title: "Confirmação" },
      ]}
    />
  );
}
```

#### Ícone e conteúdo da etapa

`icon` troca o número da bolinha enquanto a etapa não está concluída nem com erro. `content` aparece sob o texto da etapa: aqui, a hora de cada passo da entrega.

```tsx title="rastreio.tsx"
import { Stepper } from "@geminexus/reactify";
import { ClipboardCheckIcon, HouseIcon, PackageIcon, TruckIcon } from "lucide-react";

function Tracking() {
  return (
    <div className="w-full max-w-sm">
      <Stepper
        layout="vertical"
        label="Entrega do pedido #4821"
        value="rota"
        steps={[
          {
            id: "recebido",
            title: "Pedido recebido",
            icon: <ClipboardCheckIcon aria-hidden />,
            content: "03/12 às 09:14",
          },
          {
            id: "separado",
            title: "Separado no estoque",
            icon: <PackageIcon aria-hidden />,
            content: "03/12 às 15:40 · 3 volumes",
          },
          {
            id: "rota",
            title: "Em rota de entrega",
            icon: <TruckIcon aria-hidden />,
            content: "Saiu às 08:30 com a Rota Sul · previsão até 18h",
          },
          { id: "entregue", title: "Entregue", icon: <HouseIcon aria-hidden /> },
        ]}
      />
    </div>
  );
}
```

#### Assistente

Com `panel` nas etapas, o Stepper desenha o painel da atual e a linha de ações: Voltar, Continuar e, na última, Concluir (`finishLabel`). O foco vai ao painel novo. O painel em função recebe os controles (`next`, `back`, `goTo`, `finish`): a confirmação leva de volta à entrega sem estado no app.

```tsx title="assistente.tsx"
import { Button, Stepper, toast, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, PanelHeader, PaymentPanel, ShippingPanel, total } from "./paineis";

function Wizard() {
  const { formatNumber } = useFormat();
  const [postalCode, setPostalCode] = useState("01310-100");
  return (
    <div className="w-full">
      <Stepper
        label="Etapas do pedido"
        finishLabel="Concluir pedido"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
        steps={[
          { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
          {
            id: "entrega",
            title: "Entrega",
            panel: <ShippingPanel postalCode={postalCode} onPostalCodeChange={setPostalCode} />,
          },
          { id: "pagamento", title: "Pagamento", panel: <PaymentPanel /> },
          {
            id: "confirmacao",
            title: "Confirmação",
            // Em função, o painel recebe os controles e leva a outra etapa.
            panel: ({ goTo }) => (
              <div className="flex flex-col items-start gap-3">
                <PanelHeader
                  title="Revise e confirme"
                  detail={`Entrega no CEP ${postalCode} · Pix`}
                />
                <p className="text-heading tabular-nums">{formatNumber("currency", total)}</p>
                <Button variant="text" onClick={() => goTo("entrega")}>
                  Trocar o endereço
                </Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
```

```tsx title="paineis.tsx"
import { RadioField, TextField, useFormat } from "@geminexus/reactify";
import type { ReactNode } from "react";

// Os painéis do checkout do pedido #4821: o carrinho, a entrega, o pagamento.
export const items = [
  { id: "caneca", name: "Caneca esmaltada 350 ml", quantity: 2, price: 59.9 },
  { id: "pano", name: "Pano de prato de algodão (kit com 3)", quantity: 1, price: 44.9 },
  { id: "pote", name: "Pote de vidro com tampa de bambu 1 L", quantity: 1, price: 38.5 },
];

export const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

/** O título do painel e uma linha de contexto. */
export function PanelHeader({ title, detail }: { title: string; detail: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-title">{title}</h3>
      <p className="text-meta text-muted-foreground">{detail}</p>
    </div>
  );
}

export function CartPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Confira o carrinho" detail={`Pedido #4821 · ${items.length} itens`} />
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-ui">
            <span className="min-w-0">
              {item.name}
              <span className="tabular-nums text-muted-foreground"> × {item.quantity}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantity * item.price)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PaymentPanel() {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Forma de pagamento" detail="O valor é cobrado quando o pedido sai." />
      <RadioField
        label="Pagar com"
        defaultValue="pix"
        options={[
          { value: "pix", label: "Pix", description: "Aprovação na hora" },
          { value: "cartao", label: "Cartão de crédito", description: "Em até 3 vezes" },
          { value: "boleto", label: "Boleto", description: "Compensa em até 2 dias úteis" },
        ]}
      />
    </div>
  );
}

/** O CEP no formato 00000-000. */
export const POSTAL_CODE = /^\d{5}-?\d{3}$/;

export function ShippingPanel({
  postalCode,
  onPostalCodeChange,
  error,
}: {
  postalCode: string;
  onPostalCodeChange: (postalCode: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Endereço de entrega" detail="Chega em 3 dias úteis pela Rota Sul." />
      <TextField label="Rua e número" defaultValue="Rua das Acácias, 128" />
      <TextField
        label="CEP"
        placeholder="01310-100"
        value={postalCode}
        onChange={(value) => onPostalCodeChange(value ?? "")}
        error={error}
      />
    </div>
  );
}
```

#### Layout por breakpoint

Com `layout={{ base: "horizontal", md: "vertical" }}`, abaixo de 768px de tela (`md`) as etapas ficam numa faixa sobre o painel; acima, em coluna, ao lado do painel (quando o próprio Stepper tem 768px ou mais; mais estreito, a coluna fica sobre ele). A troca é por JS, porque muda a estrutura da lista: no servidor vale a `base`, e o layout muda na hidratação. Troque a largura na barra do quadro.

```tsx title="por-breakpoint.tsx"
import { Stepper, toast } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

// Cada etapa com um painel curto: o layout vertical põe as etapas ao lado dele.
const stepsWithPanels = checkoutSteps.map((step) => ({
  ...step,
  panel: <p className="text-body">{step.description}.</p>,
}));

function ByBreakpoint() {
  return (
    <div className="w-full p-4">
      <Stepper
        layout={{ base: "horizontal", md: "vertical" }}
        label="Etapas do pedido"
        steps={stepsWithPanels}
        defaultValue="entrega"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
      />
    </div>
  );
}
```

```ts title="etapas.ts"
import type { StepConfig } from "@geminexus/reactify";

// As etapas do checkout, sem painel: o Stepper só mostra onde a pessoa está.
export const checkoutSteps: StepConfig[] = [
  { id: "carrinho", title: "Carrinho", description: "Itens e quantidades" },
  { id: "entrega", title: "Entrega", description: "Endereço e frete" },
  { id: "pagamento", title: "Pagamento", description: "Pix, cartão ou boleto" },
  { id: "confirmacao", title: "Confirmação", description: "Revise e feche o pedido" },
];

// Três etapas de título curto, sem descrição: cabem em linha no palco do Uso
// também no `horizontal`, com a seta entre elas, e os três layouts se distinguem.
export const orderSteps: StepConfig[] = [
  { id: "itens", title: "Itens" },
  { id: "pagamento", title: "Pagamento" },
  { id: "revisao", title: "Revisão" },
];
```

### Eventos

#### canAdvance

Roda antes de sair da etapa pelo Continuar e pelo Concluir; `false` segura a etapa. Em `Promise`, o botão fica carregando e outro clique não empilha. Tente avançar com o CEP vazio.

```tsx title="validacao.tsx"
import { Stepper, toast } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, POSTAL_CODE, PaymentPanel, ShippingPanel } from "./paineis";

/** A consulta do CEP leva 600 ms, como uma chamada ao serviço de CEP. */
const lookUpPostalCode = () => new Promise((resolve) => setTimeout(resolve, 600));

function Validation() {
  const [postalCode, setPostalCode] = useState("");
  const [error, setError] = useState<string>();
  const canAdvance = async (id: string) => {
    if (id !== "entrega") return true;
    await lookUpPostalCode();
    const valid = POSTAL_CODE.test(postalCode);
    setError(valid ? undefined : "Informe o CEP com 8 dígitos, como 01310-100.");
    return valid;
  };
  return (
    <div className="w-full">
      <Stepper
        label="Etapas do pedido"
        defaultValue="entrega"
        canAdvance={canAdvance}
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
        steps={[
          { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
          {
            id: "entrega",
            title: "Entrega",
            panel: (
              <ShippingPanel
                postalCode={postalCode}
                onPostalCodeChange={setPostalCode}
                error={error}
              />
            ),
          },
          { id: "pagamento", title: "Pagamento", panel: <PaymentPanel /> },
        ]}
      />
    </div>
  );
}
```

```tsx title="paineis.tsx"
import { RadioField, TextField, useFormat } from "@geminexus/reactify";
import type { ReactNode } from "react";

// Os painéis do checkout do pedido #4821: o carrinho, a entrega, o pagamento.
export const items = [
  { id: "caneca", name: "Caneca esmaltada 350 ml", quantity: 2, price: 59.9 },
  { id: "pano", name: "Pano de prato de algodão (kit com 3)", quantity: 1, price: 44.9 },
  { id: "pote", name: "Pote de vidro com tampa de bambu 1 L", quantity: 1, price: 38.5 },
];

export const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

/** O título do painel e uma linha de contexto. */
export function PanelHeader({ title, detail }: { title: string; detail: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-title">{title}</h3>
      <p className="text-meta text-muted-foreground">{detail}</p>
    </div>
  );
}

export function CartPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Confira o carrinho" detail={`Pedido #4821 · ${items.length} itens`} />
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-ui">
            <span className="min-w-0">
              {item.name}
              <span className="tabular-nums text-muted-foreground"> × {item.quantity}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantity * item.price)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PaymentPanel() {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Forma de pagamento" detail="O valor é cobrado quando o pedido sai." />
      <RadioField
        label="Pagar com"
        defaultValue="pix"
        options={[
          { value: "pix", label: "Pix", description: "Aprovação na hora" },
          { value: "cartao", label: "Cartão de crédito", description: "Em até 3 vezes" },
          { value: "boleto", label: "Boleto", description: "Compensa em até 2 dias úteis" },
        ]}
      />
    </div>
  );
}

/** O CEP no formato 00000-000. */
export const POSTAL_CODE = /^\d{5}-?\d{3}$/;

export function ShippingPanel({
  postalCode,
  onPostalCodeChange,
  error,
}: {
  postalCode: string;
  onPostalCodeChange: (postalCode: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Endereço de entrega" detail="Chega em 3 dias úteis pela Rota Sul." />
      <TextField label="Rua e número" defaultValue="Rua das Acácias, 128" />
      <TextField
        label="CEP"
        placeholder="01310-100"
        value={postalCode}
        onChange={(value) => onPostalCodeChange(value ?? "")}
        error={error}
      />
    </div>
  );
}
```

### Slots

#### Bolinha

O slot `indicator` troca o que vai dentro da bolinha e recebe `{ index, status, step }` e o padrão; o kit mantém a bolinha. O slot `content` cobre o bloco de texto inteiro da etapa, e o `step`, a etapa inteira (com `onSelect` quando ela é clicável; `renderDefault` mantém o nome do painel). Os botões do assistente aceitam `slotProps.back`, `next` e `finish` (só o Concluir).

```tsx title="indicador.tsx"
import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

function Indicator() {
  return (
    <Stepper
      label="Etapas do pedido"
      steps={checkoutSteps}
      defaultValue="entrega"
      // A bolinha mostra uma letra; concluída, segue o ✓ do kit.
      slots={{
        indicator: ({ index, status }, renderDefault) =>
          status === "done" ? renderDefault() : String.fromCharCode(65 + index),
      }}
    />
  );
}
```

```ts title="etapas.ts"
import type { StepConfig } from "@geminexus/reactify";

// As etapas do checkout, sem painel: o Stepper só mostra onde a pessoa está.
export const checkoutSteps: StepConfig[] = [
  { id: "carrinho", title: "Carrinho", description: "Itens e quantidades" },
  { id: "entrega", title: "Entrega", description: "Endereço e frete" },
  { id: "pagamento", title: "Pagamento", description: "Pix, cartão ou boleto" },
  { id: "confirmacao", title: "Confirmação", description: "Revise e feche o pedido" },
];

// Três etapas de título curto, sem descrição: cabem em linha no palco do Uso
// também no `horizontal`, com a seta entre elas, e os três layouts se distinguem.
export const orderSteps: StepConfig[] = [
  { id: "itens", title: "Itens" },
  { id: "pagamento", title: "Pagamento" },
  { id: "revisao", title: "Revisão" },
];
```

### Exemplos

#### Checkout com pagamento recusado

A etapa de pagamento abre com erro, e o `canAdvance` a segura até a pessoa trocar a forma. Na confirmação, o `onFinish` fecha o pedido com o botão carregando, e o cartão mostra o resultado.

```tsx title="checkout.tsx"
import { Button, Card, Stepper, type StepConfig } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, PaymentPanel } from "./paineis";

/** Fechar o pedido leva 1 s, como uma chamada ao servidor. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

function Checkout() {
  const [declined, setDeclined] = useState(true);
  const [placed, setPlaced] = useState(false);
  const steps: StepConfig[] = [
    { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
    {
      id: "pagamento",
      title: "Pagamento",
      error: declined,
      description: declined ? "Cartão recusado" : undefined,
      panel: declined ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-body">
            O banco recusou o cartão final 4821. Pague com Pix para seguir com o pedido.
          </p>
          <Button variant="outlined" onClick={() => setDeclined(false)}>
            Pagar com Pix
          </Button>
        </div>
      ) : (
        <PaymentPanel />
      ),
    },
    {
      id: "confirmacao",
      title: "Confirmação",
      panel: <p className="text-body">Revise o endereço e o pagamento e feche o pedido.</p>,
    },
  ];
  return (
    <Card
      className="w-full"
      title={placed ? "Pedido confirmado" : "Finalize o pedido"}
      subtitle="Pedido #4821 · 3 itens"
    >
      {placed ? (
        <p role="status" className="text-body">
          O QR Code do Pix chegou no e-mail do cliente; o pedido sai assim que o pagamento cair.
        </p>
      ) : (
        <Stepper
          label="Etapas do checkout"
          steps={steps}
          defaultValue="pagamento"
          // O pagamento recusado segura a etapa até a pessoa trocar a forma.
          canAdvance={(id) => id !== "pagamento" || !declined}
          finishLabel="Confirmar pedido"
          onFinish={async () => {
            await placeOrder();
            setPlaced(true);
          }}
        />
      )}
    </Card>
  );
}
```

```tsx title="paineis.tsx"
import { RadioField, TextField, useFormat } from "@geminexus/reactify";
import type { ReactNode } from "react";

// Os painéis do checkout do pedido #4821: o carrinho, a entrega, o pagamento.
export const items = [
  { id: "caneca", name: "Caneca esmaltada 350 ml", quantity: 2, price: 59.9 },
  { id: "pano", name: "Pano de prato de algodão (kit com 3)", quantity: 1, price: 44.9 },
  { id: "pote", name: "Pote de vidro com tampa de bambu 1 L", quantity: 1, price: 38.5 },
];

export const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

/** O título do painel e uma linha de contexto. */
export function PanelHeader({ title, detail }: { title: string; detail: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-title">{title}</h3>
      <p className="text-meta text-muted-foreground">{detail}</p>
    </div>
  );
}

export function CartPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Confira o carrinho" detail={`Pedido #4821 · ${items.length} itens`} />
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-ui">
            <span className="min-w-0">
              {item.name}
              <span className="tabular-nums text-muted-foreground"> × {item.quantity}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantity * item.price)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PaymentPanel() {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Forma de pagamento" detail="O valor é cobrado quando o pedido sai." />
      <RadioField
        label="Pagar com"
        defaultValue="pix"
        options={[
          { value: "pix", label: "Pix", description: "Aprovação na hora" },
          { value: "cartao", label: "Cartão de crédito", description: "Em até 3 vezes" },
          { value: "boleto", label: "Boleto", description: "Compensa em até 2 dias úteis" },
        ]}
      />
    </div>
  );
}

/** O CEP no formato 00000-000. */
export const POSTAL_CODE = /^\d{5}-?\d{3}$/;

export function ShippingPanel({
  postalCode,
  onPostalCodeChange,
  error,
}: {
  postalCode: string;
  onPostalCodeChange: (postalCode: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Endereço de entrega" detail="Chega em 3 dias úteis pela Rota Sul." />
      <TextField label="Rua e número" defaultValue="Rua das Acácias, 128" />
      <TextField
        label="CEP"
        placeholder="01310-100"
        value={postalCode}
        onChange={(value) => onPostalCodeChange(value ?? "")}
        error={error}
      />
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Passa pelas etapas clicáveis e pelas ações do assistente. |
| `Enter` `Espaço` | Na etapa clicável, vai a ela. |

- As etapas são uma lista com o nome do `label`; a atual traz `aria-current="step"`.
- O estado de cada etapa é lido junto do título (concluída, com erro, indisponível).
- No assistente, o painel é uma região com o nome da etapa e recebe o foco ao trocar de etapa.

## Quando usar e quando não usar

Use para um processo em etapas ordenadas (checkout, cadastro em partes, emissão de fatura).

- Para seções que a pessoa visita em qualquer ordem, use as **Tabs**.
- Para um formulário curto, uma tela só basta.

## Veja também

- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md)
- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
