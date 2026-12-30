# Tour

O passeio guiado de boas-vindas: cada passo destaca uma parte da tela e explica o que ela faz, com Voltar, Próximo e Pular.

```tsx
import { Tour } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `steps` (obrigatória) | `ReadonlyArray<TourStep>` | — | Os passos, na ordem. |
| `open` | `boolean` | — | Passeio aberto (controlado). |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Com `storageKey`, só abre para quem ainda não viu. Padrão: `false`. |
| `step` | `number` | — | A posição do passo à vista, de 0 (controlado). |
| `defaultStep` | `number` | `0` | O passo inicial (não controlado). Padrão: `0`. |
| `storageKey` | `string` | — | Lembra que a pessoa já viu: ao concluir ou pular, o kit grava esta chave no `localStorage`, e o `defaultOpen` deixa de abrir o passeio nas próximas visitas. Para mostrar de novo, abra pelo `open` controlado (ou apague a chave). Sem `localStorage` (servidor, modo privado), não lembra. @example <Tour steps={steps} defaultOpen storageKey="tour-painel-v1" /> |
| `interactive` | `boolean` | `false` | Deixa clicar e digitar no alvo de todos os passos. Padrão: `false` (o alvo fica à vista, mas só o cartão recebe clique e foco). |
| `padding` | `number` | `6` | A folga, em px, entre o alvo e o contorno do destaque. Padrão: `6`. |
| `label` | `string` | — | Nome acessível do passeio quando o título do passo não é texto. Padrão: o das mensagens. |
| `className` | `string` | — | Classes do cartão. |
| `classNames` | `ClassNames<TourPart>` | — | Classes por parte (`tourParts`). |
| `slots` | `Slots<{ card: TourCardVars; }>` | — | `card` troca o conteúdo do cartão inteiro e recebe o passo, a posição e as funções que andam pelo passeio (`TourCardVars`), mais o padrão (`renderDefault`). O kit segue cuidando da posição, do destaque, do foco e do teclado. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (concluir, pular, Esc). |
| `onStepChange` | `(step: number) => void` | Chamado com a posição do passo a cada troca. |
| `onFinish` | `() => void` | A pessoa chegou ao fim e concluiu. |
| `onSkip` | `(step: number) => void` | A pessoa saiu antes do fim (Pular ou Esc); recebe a posição em que estava. |

### Slots

- `slots.card`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TourCardVars>`

### Partes

- `className`
  - `data-placement` (`"top" | "bottom" | "start" | "end" | "center" | "sheet"`): Onde o cartão ficou: um lado do alvo, o centro (passo sem alvo) ou a folha da tela estreita.
  - `data-step`: A posição do passo à vista, de 1.
  - `data-last`: O último passo: o botão de avançar conclui.
- `classNames.backdrop`
- `classNames.highlight`
- `classNames.title`
- `classNames.description`
- `classNames.content`
- `classNames.footer`
- `classNames.counter`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TourCardVars](https://geminexus.github.io/Reactify/api/tipos/TourCardVars.md), [TourPart](https://geminexus.github.io/Reactify/api/tipos/TourPart.md), [TourStep](https://geminexus.github.io/Reactify/api/tipos/TourStep.md).

## Guia

### Props

#### Passos, alvo e lado do cartão

Cada passo tem `title`, `description` e o `target`: um seletor CSS, um `ref` ou uma função que devolve o elemento. Sem `target`, o cartão abre no centro da tela (a abertura e o fim). `placement` pede um lado do alvo (`bottom` é o padrão); sem espaço, o kit troca de lado e nunca deixa o cartão sair da tela. O alvo fora da vista é rolado até ela, e o alvo que não está na tela é pulado, com aviso no console em desenvolvimento. Aberto e passo são controlados (`open`, `step`) ou não (`defaultOpen`, `defaultStep`).

```tsx title="boas-vindas.tsx"
import { Button, Tour, type TourStep } from "@geminexus/reactify";
import { useState } from "react";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  {
    // Sem `target`: o cartão abre no centro, para dar as boas-vindas.
    title: "Boas-vindas ao painel de pedidos",
    description: "Em quatro passos você conhece o que mais vai usar por aqui.",
  },
  {
    target: "#tour-metricas",
    title: "O dia em números",
    description: "Pedidos, receita e o que ainda está em separação, atualizados a cada venda.",
  },
  {
    target: "#tour-busca",
    title: "Ache um pedido",
    description: "Busque pelo código ou pelo nome do cliente.",
  },
  {
    target: "#tour-novo-pedido",
    title: "Crie o primeiro pedido",
    description: "O botão fica sempre no topo, em qualquer tela do painel.",
    placement: "start",
  },
];

function WelcomeTour() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <OrdersPanel
        actions={
          <Button variant="text" onClick={() => setOpen(true)}>
            Rever o passeio
          </Button>
        }
      />
      {/* O `key` recomeça do primeiro passo cada vez que o passeio abre. */}
      <Tour key={String(open)} steps={steps} open={open} onOpenChange={setOpen} />
    </>
  );
}
```

```tsx title="painel.tsx"
import { Button, Card, Grid, Metric, SearchField } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

/** O painel de pedidos que os passeios mostram: métricas, busca, ação e a lista. */
export function OrdersPanel({ actions }: { actions?: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="m-0 min-w-0 flex-1 basis-40 text-heading text-foreground">
          Pedidos de hoje
        </h2>
        {actions}
        <Button
          id="tour-novo-pedido"
          variant="flat"
          color="primary"
          prependIcon={<PlusIcon aria-hidden />}
        >
          Novo pedido
        </Button>
      </div>
      <Grid id="tour-metricas" minItemWidth="9rem" gap="md">
        <Metric label="Pedidos" value={128} />
        <Metric label="Receita" value={18420.5} format="currency" />
        <Metric label="Em separação" value={14} />
      </Grid>
      <div id="tour-busca">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Código ou cliente"
        />
      </div>
      <Card id="tour-lista" variant="plain" headingLevel={3} title="Últimos pedidos">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {[
            "PED-1042 · Mercado Bom Preço",
            "PED-1043 · Padaria Estrela",
            "PED-1044 · Farmácia Vida",
          ].map((order) => (
            <li key={order} className="py-2.5 text-body">
              {order}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
```

#### Ação extra e alvo clicável

`actions` põe ações do passo antes de Voltar e Próximo, no formato das ações do kit (`onSelect`, `href`, `dialog`). Por padrão o alvo fica à vista, mas só o cartão recebe clique e foco; com `interactive` (no passo ou no `Tour` inteiro), o alvo segue vivo: serve ao passo que pede para a pessoa experimentar.

```tsx title="acao-e-alvo-clicavel.tsx"
import { Tour, toast, type TourStep } from "@geminexus/reactify";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  {
    target: "#tour-lista",
    title: "Os últimos pedidos",
    description: "A lista mostra o que entrou por último. Quer ver um pedido de exemplo?",
    placement: "top",
    // Ações extras do passo, no formato das ações do kit.
    actions: [{ label: "Ver exemplo", onSelect: () => toast("Abrindo o pedido PED-1042") }],
  },
  {
    target: "#tour-novo-pedido",
    title: "Experimente agora",
    description: "Com o passeio aberto, este botão segue clicável: crie um pedido de teste.",
    placement: "start",
    // `interactive`: o alvo recebe clique e foco durante o passo.
    interactive: true,
  },
];

function TourWithActions() {
  return (
    <>
      <OrdersPanel />
      <Tour steps={steps} defaultOpen />
    </>
  );
}
```

```tsx title="painel.tsx"
import { Button, Card, Grid, Metric, SearchField } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

/** O painel de pedidos que os passeios mostram: métricas, busca, ação e a lista. */
export function OrdersPanel({ actions }: { actions?: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="m-0 min-w-0 flex-1 basis-40 text-heading text-foreground">
          Pedidos de hoje
        </h2>
        {actions}
        <Button
          id="tour-novo-pedido"
          variant="flat"
          color="primary"
          prependIcon={<PlusIcon aria-hidden />}
        >
          Novo pedido
        </Button>
      </div>
      <Grid id="tour-metricas" minItemWidth="9rem" gap="md">
        <Metric label="Pedidos" value={128} />
        <Metric label="Receita" value={18420.5} format="currency" />
        <Metric label="Em separação" value={14} />
      </Grid>
      <div id="tour-busca">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Código ou cliente"
        />
      </div>
      <Card id="tour-lista" variant="plain" headingLevel={3} title="Últimos pedidos">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {[
            "PED-1042 · Mercado Bom Preço",
            "PED-1043 · Padaria Estrela",
            "PED-1044 · Farmácia Vida",
          ].map((order) => (
            <li key={order} className="py-2.5 text-body">
              {order}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
```

#### Só na primeira visita

Com `storageKey`, o kit grava a chave no `localStorage` quando a pessoa conclui ou pula, e o `defaultOpen` deixa de abrir o passeio nas visitas seguintes. Troque a chave (`…-v2`) quando o passeio mudar e quiser mostrá-lo de novo a todos; para reabrir a pedido (“Rever o passeio”), use o `open` controlado. `onFinish` e `onSkip` dizem como a pessoa saiu.

```tsx title="so-na-primeira-visita.tsx"
import { Button, Tour, type TourStep } from "@geminexus/reactify";
import { useState } from "react";

import { OrdersPanel } from "./painel";

const STORAGE_KEY = "docs-tour-pedidos-v1";

const steps: TourStep[] = [
  { title: "Novidades do painel", description: "Duas mudanças desde a sua última visita." },
  {
    target: "#tour-busca",
    title: "Busca por cliente",
    description: "Agora a busca acha também pelo nome do cliente.",
  },
];

function FirstVisitTour() {
  // O `key` remonta o passeio depois de "esquecer": ele lê a chave ao montar.
  const [visit, setVisit] = useState(0);
  return (
    <>
      <OrdersPanel
        actions={
          <Button
            variant="text"
            onClick={() => {
              window.localStorage.removeItem(STORAGE_KEY);
              setVisit((current) => current + 1);
            }}
          >
            Esquecer e mostrar de novo
          </Button>
        }
      />
      {/* Com `storageKey`, o `defaultOpen` só abre para quem ainda não viu:
          conclua ou pule e recarregue o exemplo. */}
      <Tour key={visit} steps={steps} defaultOpen storageKey={STORAGE_KEY} />
    </>
  );
}
```

```tsx title="painel.tsx"
import { Button, Card, Grid, Metric, SearchField } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

/** O painel de pedidos que os passeios mostram: métricas, busca, ação e a lista. */
export function OrdersPanel({ actions }: { actions?: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="m-0 min-w-0 flex-1 basis-40 text-heading text-foreground">
          Pedidos de hoje
        </h2>
        {actions}
        <Button
          id="tour-novo-pedido"
          variant="flat"
          color="primary"
          prependIcon={<PlusIcon aria-hidden />}
        >
          Novo pedido
        </Button>
      </div>
      <Grid id="tour-metricas" minItemWidth="9rem" gap="md">
        <Metric label="Pedidos" value={128} />
        <Metric label="Receita" value={18420.5} format="currency" />
        <Metric label="Em separação" value={14} />
      </Grid>
      <div id="tour-busca">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Código ou cliente"
        />
      </div>
      <Card id="tour-lista" variant="plain" headingLevel={3} title="Últimos pedidos">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {[
            "PED-1042 · Mercado Bom Preço",
            "PED-1043 · Padaria Estrela",
            "PED-1044 · Farmácia Vida",
          ].map((order) => (
            <li key={order} className="py-2.5 text-body">
              {order}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
```

#### Cartão próprio

`slots.card` troca o conteúdo do cartão e recebe o passo, a posição e as funções que andam pelo passeio (`next`, `previous`, `goTo`, `skip`, `finish`), além do `renderDefault`. A posição, o destaque, o foco preso e o teclado continuam do kit. `classNames` alcança cada parte, e `padding` é a folga do contorno em volta do alvo.

```tsx title="cartao-proprio.tsx"
import { Button, Progress, Tour, type TourStep } from "@geminexus/reactify";

import { OrdersPanel } from "./painel";

const steps: TourStep[] = [
  { target: "#tour-metricas", title: "O dia em números" },
  { target: "#tour-busca", title: "Ache um pedido" },
  { target: "#tour-novo-pedido", title: "Crie o primeiro pedido", placement: "start" },
];

function TourWithOwnCard() {
  return (
    <>
      <OrdersPanel />
      <Tour
        steps={steps}
        defaultOpen
        slots={{
          // O cartão é seu; a posição, o destaque, o foco e o teclado seguem do kit.
          card: ({ step, index, count, isLast, next, skip }) => (
            <div className="flex flex-col gap-3">
              <Progress textValue="Progresso do passeio" value={index + 1} max={count} />
              <p className="m-0 text-title text-foreground">{step.title}</p>
              <div className="flex justify-end gap-2">
                {!isLast && (
                  <Button variant="text" color="neutral" size="sm" onClick={skip}>
                    Agora não
                  </Button>
                )}
                <Button variant="flat" color="primary" size="sm" onClick={next}>
                  {isLast ? "Entendi" : "Continuar"}
                </Button>
              </div>
            </div>
          ),
        }}
      />
    </>
  );
}
```

```tsx title="painel.tsx"
import { Button, Card, Grid, Metric, SearchField } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

/** O painel de pedidos que os passeios mostram: métricas, busca, ação e a lista. */
export function OrdersPanel({ actions }: { actions?: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="m-0 min-w-0 flex-1 basis-40 text-heading text-foreground">
          Pedidos de hoje
        </h2>
        {actions}
        <Button
          id="tour-novo-pedido"
          variant="flat"
          color="primary"
          prependIcon={<PlusIcon aria-hidden />}
        >
          Novo pedido
        </Button>
      </div>
      <Grid id="tour-metricas" minItemWidth="9rem" gap="md">
        <Metric label="Pedidos" value={128} />
        <Metric label="Receita" value={18420.5} format="currency" />
        <Metric label="Em separação" value={14} />
      </Grid>
      <div id="tour-busca">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Código ou cliente"
        />
      </div>
      <Card id="tour-lista" variant="plain" headingLevel={3} title="Últimos pedidos">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {[
            "PED-1042 · Mercado Bom Preço",
            "PED-1043 · Padaria Estrela",
            "PED-1044 · Farmácia Vida",
          ].map((order) => (
            <li key={order} className="py-2.5 text-body">
              {order}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `→` `←` | Próximo passo e passo anterior (fora de um campo de texto). |
| `Esc` | Pula o passeio e devolve o foco a onde ele estava. |
| `Tab` | Anda pelos botões do cartão; o foco não sai dele. |

- O cartão é um diálogo com o título do passo como nome; a posição e o título de cada passo são anunciados ao leitor de tela na troca.
- O foco fica preso no cartão e volta de onde saiu ao fechar. Com `interactive`, o alvo também recebe foco e clique.
- O destaque não depende só de cor: o resto da tela escurece e o alvo ganha um contorno.
- Em tela estreita (abaixo de 480px), o cartão vira folha presa à borda oposta ao alvo, para não cobrir o que mostra.
- O cartão e o recorte se movem sem animação com movimento reduzido.

## Quando usar e quando não usar

Use para apresentar uma tela a quem chega pela primeira vez, ou uma novidade a quem já usa, em poucos passos.

- Para explicar um controle só, use o **Tooltip** ou o `hint` do campo.
- Para um fluxo que a pessoa precisa concluir (cadastro, configuração inicial), use o **Stepper** ou o `FormDialog` com etapas.
- Mais de cinco ou seis passos cansam: corte, ou divida em passeios por tela.

## Veja também

- [Popover](https://geminexus.github.io/Reactify/componentes/popover.md)
- [Dialog](https://geminexus.github.io/Reactify/componentes/dialog.md)
- [Stepper](https://geminexus.github.io/Reactify/componentes/stepper.md)
