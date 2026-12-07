# Composição

Troque o elemento de uma peça com render, ponha uma peça dentro de outra e deixe o conteúdo agir na peça que o abriga.

As peças feitas sobre o Base UI aceitam `render`: ele troca o elemento que a peça desenha sem perder o comportamento nem o visual. Para navegar, prefira `href`, que passa pelo link do app; para mudar o visual, `variant`, `color` e `density`.

## O que vai para o DOM

O mesmo Button pode virar três elementos: `<button>` sem nada, `<a>` com `href` e qualquer outro com `render` (`render={<span />}` desenha um `<span role="button" tabindex="0">`). O visual não muda, e no `<span>` o Base UI põe o papel e o foco de botão.

## Elemento

`render={<a … />}`: a peça junta as props dela (classe, ARIA, eventos) às do elemento e desenha o elemento. Fora de um `<button>`, passe `nativeButton={false}`. Aqui o `<a download>` baixa os pedidos, coisa que o `href` do Button não faz.

### Botão que baixa um arquivo

```tsx title="elemento.tsx"
import { Button } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const rows = [
  ["pedido", "cliente", "total"],
  ["4821", "Mercado Bom Preço", "1249,90"],
  ["4820", "Padaria Trigo Fino", "386,00"],
  ["4819", "Café Serra Azul", "2180,50"],
];
const csv = rows.map((row) => row.join(";")).join("\n");

function DownloadOrders() {
  return (
    <Button
      variant="outlined"
      prependIcon={<DownloadIcon aria-hidden />}
      // O `href` do Button não baixa arquivo: o `<a download>` entra pelo
      // `render`, com o visual e o foco do Button. Fora do `<button>`, passe
      // `nativeButton={false}`.
      nativeButton={false}
      render={
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          download="pedidos-de-hoje.csv"
        />
      }
    >
      Baixar pedidos em CSV
    </Button>
  );
}
```

## Função

`render={(props, state) => …}` quando o elemento depende do estado da peça. Espalhe sempre as `props`: sem elas, somem o foco, o teclado e o ARIA. O primitivo `Toggle` entrega `state.pressed`, e o ícone muda sem `useState`.

### Fixar no topo

```tsx title="funcao.tsx"
import { Toggle } from "@geminexus/reactify/primitives";
import { PinIcon } from "lucide-react";

function PinOrder() {
  return (
    <Toggle
      variant="outline"
      // A função recebe as props da peça e o estado dela. Espalhe sempre as
      // `props`: sem elas, somem o foco, o teclado e o `aria-pressed`.
      render={(props, state) => (
        <button {...props} type="button">
          <PinIcon aria-hidden className={state.pressed ? "fill-current" : undefined} />
          {state.pressed ? "Fixado no topo" : "Fixar no topo"}
        </button>
      )}
    />
  );
}
```

## Peça dentro de peça

As sobreposições usam o `render` por dentro: o `trigger` do Popover e o filho do Tooltip viram o próprio gatilho, sem um `<button>` a mais em volta.

### Barra da lista de pedidos

```tsx title="gatilho.tsx"
import { Button, ChipGroup, Popover, Tooltip } from "@geminexus/reactify";
import { PrinterIcon, SlidersHorizontalIcon } from "lucide-react";

const statuses = [
  { value: "awaitingPayment", label: "Aguardando pagamento" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
];

function ListToolbar() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* O Button vira o gatilho do Popover: sem `<button>` a mais em volta. */}
      <Popover
        title="Filtrar pedidos"
        description="Mostre só as situações marcadas."
        trigger={<Button prependIcon={<SlidersHorizontalIcon aria-hidden />}>Filtros</Button>}
      >
        <ChipGroup label="Situação" items={statuses} defaultValue={["picking"]} multiple filter />
      </Popover>
      {/* A dica abre no foco e no mouse do próprio botão. */}
      <Tooltip content="Imprimir as etiquetas dos pedidos marcados">
        <Button size="icon" aria-label="Imprimir etiquetas">
          <PrinterIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  );
}
```

## O conteúdo controla a peça

O conteúdo de dentro age na peça que o abriga sem estado no app: o `Dialog` e o `Popover` aceitam `children` como função e entregam `close`. Escolha a transportadora e o diálogo fecha.

### Trocar a transportadora

```tsx title="conteudo.tsx"
import { Button, Dialog, List, toast } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

const carriers = [
  { id: "expressa", name: "Expressa Sul", detail: "Entrega amanhã · R$ 38,00" },
  { id: "rodovia", name: "Rodovia Cargas", detail: "Entrega em 3 dias úteis · R$ 21,50" },
  { id: "retirada", name: "Retirada na loja", detail: "Pronto hoje às 16h · sem custo" },
];

function ChooseCarrier() {
  const [carrier, setCarrier] = useState(carriers[1]);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-body">
        Pedido #4820 · <span className="font-medium">{carrier.name}</span>
      </p>
      <Dialog
        title="Trocar a transportadora"
        description="A etiqueta é gerada de novo com a escolhida."
        trigger={<Button prependIcon={<TruckIcon aria-hidden />}>Trocar</Button>}
      >
        {/* O conteúdo recebe `close`: a escolha fecha o diálogo, sem estado de aberto no app. */}
        {({ close }) => (
          <List
            label="Transportadoras"
            divider="line"
            items={carriers}
            render={(item) => ({
              id: item.id,
              title: item.name,
              description: item.detail,
              selected: item.id === carrier.id,
              onClick: () => {
                setCarrier(item);
                toast.success(`Pedido #4820 vai por ${item.name}`);
                close();
              },
            })}
          />
        )}
      </Dialog>
    </div>
  );
}
```
