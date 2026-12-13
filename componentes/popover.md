# Popover

Painel flutuante ancorado a um botão, para filtros, ajustes rápidos e um resumo de contexto. Guarda o próprio estado, e o conteúdo fecha o painel por `{ close }`.

```tsx
import { Popover } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `trigger` (obrigatória) | `ReactElement` | — | O botão que abre o popover. |
| `title` | `ReactNode` | — | Título e nome acessível do painel. Sem título, não há cabeçalho: passe `label`. |
| `label` | `string` | — | Nome acessível do painel quando não há `title` (uma paleta de cores, um seletor). Sem `title` nem `label`, avisa em desenvolvimento. |
| `description` | `ReactNode` | — | Frase de apoio sob o título. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`), para seguir a hierarquia da página. Sem ele, `h2`. |
| `children` | `ReactNode \| ((controls: PopoverControls) => ReactNode)` | — | Conteúdo do painel, abaixo do cabeçalho. Em função, recebe `{ close }`: `{({ close }) => <Button onClick={close}>Aplicar</Button>}`. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | Lado do botão em que o painel abre (troca sozinho sem espaço). Padrão: `bottom`. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alinhamento do painel no lado escolhido. Padrão: `start`. |
| `offset` | `number` | — | Distância, em px, entre o botão e o painel. Padrão: a do primitivo (4). |
| `open` | `boolean` | — | Controlado. Sem `open`, o popover guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Estado inicial sem `open`. Padrão: `false`. |
| `openOnHover` | `boolean` | `false` | Abre também ao passar o mouse no botão, com o atraso do `Tooltip` (a chave `Tooltip.delay` dos padrões, ou 300 ms). O clique continua abrindo, e no toque só ele vale. Padrão: `false`. |
| `className` | `string` | — | Classes extras no painel (o popup); vencem as do kit no merge. A largura vai aqui: `w-96` troca o `w-72` padrão. |
| `classNames` | `ClassNames<PopoverPart>` | — | Classes por parte (`popoverParts`): `header`, `title` e `description`. A parte que não aparece (a descrição sem texto) não recebe classe. |
| `slots` | `Slots<{ header: PopoverHeaderSlot; }>` | — | Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um ícone ao lado do título, um link "Limpar" no canto). Recebe o `title`, a `description`, as peças do kit (`renderTitle`, `renderDescription`) e o padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do cabeçalho e a parte `header` do `classNames`; o slot desenha o cabeçalho mesmo sem `title` (passe `label` para o nome), e `null` o tira. Aceita padrão pelo `KitDefaults` (chave `Popover`). @example slots={{ header: (_, renderDefault) => <div className="flex justify-between">{renderDefault()}<ClearButton /></div> }} |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (botão, Esc, clique fora, `close()`). |

### Slots

- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<PopoverHeaderSlot>`

### Partes

- `classNames.header`
- `classNames.title`
- `classNames.description`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [PopoverControls](https://geminexus.github.io/Reactify/api/tipos/PopoverControls.md), [PopoverHeaderSlot](https://geminexus.github.io/Reactify/api/tipos/PopoverHeaderSlot.md), [PopoverPart](https://geminexus.github.io/Reactify/api/tipos/PopoverPart.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Guia

### Props

#### Fechar por dentro

Em função, `children` recebe `{ close }`: o Aplicar troca o filtro da lista e fecha o painel, sem estado de aberto no app. O rascunho do painel só vale no Aplicar.

```tsx title="filtro-de-pedidos.tsx"
import { Button, CheckboxField, Popover, useFormat } from "@geminexus/reactify";
import { FilterIcon } from "lucide-react";
import { useState } from "react";

const statuses = [
  { value: "pending", label: "Aguardando pagamento" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "canceled", label: "Cancelado" },
];

const orders = [
  { id: "4821", customer: "Mercado Boa Safra", status: "picking", total: 1289.5 },
  { id: "4822", customer: "Padaria Trigo Fino", status: "pending", total: 342.8 },
  { id: "4825", customer: "Oficina do Bairro", status: "shipped", total: 918 },
  { id: "4830", customer: "Farmácia Vida Nova", status: "picking", total: 2075.4 },
  { id: "4833", customer: "Livraria Horizonte", status: "canceled", total: 156.9 },
];

const initialStatuses = ["pending", "picking"];

function OrderFilter() {
  const { formatNumber } = useFormat();
  // O filtro aplicado e o rascunho do painel: só o Aplicar troca a lista.
  const [applied, setApplied] = useState(initialStatuses);
  const [draft, setDraft] = useState<string[] | undefined>(applied);
  const visible = orders.filter((order) => applied.includes(order.status));
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Popover
        title="Filtrar pedidos"
        description="Mostra só os pedidos nos estados marcados."
        onOpenChange={(open) => open && setDraft(applied)}
        trigger={
          <Button
            variant="outlined"
            color="neutral"
            className="self-start"
            prependIcon={<FilterIcon aria-hidden />}
          >
            Filtrar ({applied.length})
          </Button>
        }
      >
        {({ close }) => (
          <div className="flex flex-col gap-3">
            <CheckboxField
              label="Estado do pedido"
              options={statuses}
              value={draft}
              onChange={setDraft}
            />
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button
                variant="text"
                color="neutral"
                size="sm"
                onClick={() => {
                  setApplied(statuses.map((status) => status.value));
                  close();
                }}
              >
                Mostrar todos
              </Button>
              <Button
                variant="flat"
                color="primary"
                size="sm"
                onClick={() => {
                  setApplied(draft ?? []);
                  close();
                }}
              >
                Aplicar
              </Button>
            </div>
          </div>
        )}
      </Popover>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {visible.map((order) => (
          <li key={order.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body tabular-nums">Pedido {order.id}</span>
              <span className="text-meta text-muted-foreground">
                {order.customer} · {statuses.find((s) => s.value === order.status)?.label}
              </span>
            </span>
            <span className="shrink-0 text-body tabular-nums">
              {formatNumber("currency", order.total)}
            </span>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="px-4 py-6 text-center text-meta text-muted-foreground">
            Nenhum pedido nos estados marcados.
          </li>
        )}
      </ul>
    </div>
  );
}
```

#### Sem título

Quando o conteúdo se explica (uma paleta de cores), o painel fica sem cabeçalho, e o `label` dá o nome lido pelo leitor de tela. Sem `title` nem `label`, o kit avisa em desenvolvimento.

```tsx title="cor-da-etiqueta.tsx"
import { Button, Popover } from "@geminexus/reactify";
import { useState } from "react";

const colors = [
  { id: "coral", label: "Coral", swatch: "bg-chart-1" },
  { id: "graphite", label: "Grafite", swatch: "bg-chart-2" },
  { id: "mustard", label: "Mostarda", swatch: "bg-chart-3" },
  { id: "pink", label: "Rosa", swatch: "bg-chart-4" },
  { id: "green", label: "Verde", swatch: "bg-chart-5" },
];

function TagColor() {
  const [color, setColor] = useState(colors[3]);
  return (
    <Popover
      // Sem título: a paleta se explica, e o `label` é o nome lido pelo leitor de tela.
      label="Cor da etiqueta"
      className="w-auto"
      trigger={
        <Button variant="outlined" color="neutral">
          <span aria-hidden className={`size-4 rounded-full ${color.swatch}`} />
          Etiqueta: {color.label}
        </Button>
      }
    >
      {({ close }) => (
        <div className="flex gap-1">
          {colors.map((option) => (
            <Button
              key={option.id}
              variant="text"
              color="neutral"
              size="icon"
              aria-label={option.label}
              aria-pressed={option.id === color.id}
              onClick={() => {
                setColor(option);
                close();
              }}
            >
              <span
                aria-hidden
                className={`size-6 rounded-full ring-offset-2 ring-offset-popover ${option.swatch} ${option.id === color.id ? "ring-2 ring-foreground" : ""}`}
              />
            </Button>
          ))}
        </div>
      )}
    </Popover>
  );
}
```

#### Cabeçalho próprio

`slots.header` troca o conteúdo do cabeçalho e recebe `renderTitle`, `renderDescription` e `renderDefault`, para reaproveitar as peças do kit. O slot desenha o cabeçalho mesmo sem `title`; aí o nome vem do `label` (sem os dois, o kit avisa em desenvolvimento).

```tsx title="cabecalho-proprio.tsx"
import { Button, Popover } from "@geminexus/reactify";
import { FilterIcon } from "lucide-react";

const status = ["Aguardando", "Em separação", "Enviado", "Entregue"];

function CabecalhoProprio() {
  return (
    <Popover
      // Sem título: o `label` dá o nome, e o slot desenha o cabeçalho.
      label="Filtrar entregas"
      description="Mostra só as entregas destes status."
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<FilterIcon aria-hidden />}>
          Status
        </Button>
      }
      slots={{
        header: ({ renderDescription }) => (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ui font-medium">2 de 4 status</span>
              <Button variant="text" size="sm">
                Limpar
              </Button>
            </div>
            {renderDescription()}
          </>
        ),
      }}
    >
      <ul className="flex flex-col gap-1 text-ui font-normal">
        {status.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Popover>
  );
}
```

#### Abrir no hover

`openOnHover` abre o resumo do cliente ao passar o mouse no nome, com o atraso do `Tooltip`; o clique continua abrindo, e no toque só ele vale.

```tsx title="contato-no-hover.tsx"
import { Button, Popover } from "@geminexus/reactify";
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

function CustomerContact() {
  return (
    <div className="text-body">
      Pedido 4821 de{" "}
      <Popover
        title="Mercado Boa Safra"
        description="Cliente desde março de 2021"
        // Abre também no hover, com o atraso das dicas; o clique e o toque continuam valendo.
        openOnHover
        trigger={
          <Button variant="plain" color="primary">
            Mercado Boa Safra
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-ui">
          <dt>
            <MailIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">E-mail</span>
          </dt>
          <dd className="[overflow-wrap:anywhere]">compras@boasafra.com.br</dd>
          <dt>
            <PhoneIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Telefone</span>
          </dt>
          <dd className="tabular-nums">(62) 3200-1234</dd>
          <dt>
            <MapPinIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Endereço</span>
          </dt>
          <dd>Rua 7, 120, Setor Central, Goiânia</dd>
        </dl>
      </Popover>
    </div>
  );
}
```

#### Largura

A largura vai no `className` (`w-96`), para o conteúdo que pede mais espaço; em tela estreita, o painel não passa da largura da tela. As props nativas (`id`, `data-*`) e a `ref` também vão no painel. Aqui o exemplo abre já aberto (`defaultOpen`).

```tsx title="entregas-do-pedido.tsx"
import { Button, Popover } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";

const shipments = [
  { id: "ENT-1032", items: "3 caixas de café em grãos", status: "Entregue em 02/12" },
  { id: "ENT-1033", items: "1 moedor elétrico", status: "Em trânsito, previsão 09/12" },
  { id: "ENT-1034", items: "12 filtros de papel e 2 jarras de vidro", status: "Aguardando coleta" },
];

function OrderShipments() {
  return (
    // O respiro em volta do gatilho e a altura do painel aberto, reservada no quadro.
    <div className="flex min-h-96 justify-center p-6">
      <Popover
        // Abre já aberto, para o quadro mostrar o painel; no app, quem abre é o botão.
        defaultOpen
        title="Entregas do pedido 4821"
        description="O pedido saiu em três volumes."
        // A largura vai no `className`: `w-96` troca a padrão do kit.
        className="w-96"
        trigger={
          <Button variant="outlined" color="neutral" prependIcon={<PackageIcon aria-hidden />}>
            Ver entregas
          </Button>
        }
      >
        <ul className="flex flex-col divide-y divide-border">
          {shipments.map((shipment) => (
            <li key={shipment.id} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
              <span className="flex justify-between gap-3 text-ui">
                <span>{shipment.items}</span>
                <span className="shrink-0 font-mono text-meta text-muted-foreground">
                  {shipment.id}
                </span>
              </span>
              <span className="text-meta text-muted-foreground">{shipment.status}</span>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Enter` `Espaço` | No botão, abre o painel e leva o foco para dentro. |
| `Tab` | Percorre o conteúdo do painel. |
| `Esc` | Fecha o painel e devolve o foco ao botão. |

- O painel tem o papel `dialog`, com o `title` (ou o `label`) como nome e a `description` como descrição.
- O botão anuncia que abre um painel e se ele está aberto (`aria-expanded`).
- Para só um texto de ajuda, use o **Tooltip**; o Popover é para conteúdo que se usa.

## Quando usar e quando não usar

Use para controles pequenos que não merecem uma página (filtros, uma cor, um ajuste) ou para um resumo de contexto sem sair da tela.

- Para só um texto de ajuda, use o **Tooltip**.
- Para uma tarefa com várias etapas ou que pede foco, use o **Dialog**.
- Para uma lista de ações, use o **ActionMenu**.

## Veja também

- [Tooltip](https://geminexus.github.io/Reactify/componentes/tooltip.md)
- [Dialog](https://geminexus.github.io/Reactify/componentes/dialog.md)
