# Toaster

O host dos avisos passageiros: o `KitProvider` já o monta, e o app chama `toast()` de qualquer lugar.

```tsx
import { Toaster } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `position` | `Responsive<ToastPosition>` | `"bottom-right"` | Onde os toasts aparecem, ou um valor por breakpoint da tela. Padrão: `bottom-right`. Abaixo de 600px o toast ocupa a largura da tela e só o lado de cima ou de baixo vale. @example position={{ base: "bottom-center", md: "top-center" }} |
| `offset` | `Offset` | — | Distância da borda livre da tela: o kit soma a casca (`--shell-top`, `--shell-bottom`) e a área segura (`--shell-left`, `--shell-right`), então o toast nunca fica sob a app bar nem sob a `BottomNav`. Número (px), texto CSS ou um valor por lado. Padrão: 24px; abaixo de 600px, o `mobileOffset` (padrão 16px). |
| `mobileOffset` | `Offset` | — | Como `offset`, para telas abaixo de 600px. Padrão: 16px. |
| `actionDuration` | `number` | — | Tempo na tela do toast com `action`, em ms: o maior entre este e o `duration`. Padrão 8000. O `duration` da chamada sempre vence. Com mais de um host montado vale o maior `actionDuration` entre eles; um valor menor que o padrão de 8000 só vale se algum host o configurar. @example <KitProvider toaster={{ actionDuration: 10000 }}> |
| `actionPlacement` | `"start" \| "end"` | — | Onde fica o botão de ação do toast: `"start"` (padrão) no início, ou `"end"` no fim da linha (à direita no LTR), abaixo da descrição. A opção `actionPlacement` do `toast(...)` e a chave `Toast` dos padrões vencem este valor. @example <KitProvider toaster={{ actionPlacement: "end" }}> |

Repassa também as props do sonner.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [ToastPosition](https://geminexus.github.io/Reactify/api/tipos/ToastPosition.md).

## Anatomia

- `className`: Raiz
- `classNames.icon`: Ícone do tom
- `classNames.title`: Título
- `classNames.description`: Descrição
- `classNames.action`: Ação
- `classNames.close`: Dispensar (X)

## Guia

### Props

#### Tons

`toast()` é o aviso neutro, sem ícone; `toast.success`, `toast.info`, `toast.warning` e `toast.error` trazem o ícone do tom. O segundo argumento leva a `description`, abaixo do título.

```tsx title="tons.tsx"
import { Button, toast } from "@geminexus/reactify";

function ToastTones() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast("Pedido arquivado")}>Neutro</Button>
      <Button onClick={() => toast.success("Fatura #1093 emitida")}>Sucesso</Button>
      <Button onClick={() => toast.info("Entrega remarcada para sexta-feira")}>Informação</Button>
      <Button
        onClick={() =>
          toast.warning("Estoque baixo", {
            description: "Restam 3 unidades da cadeira ergonômica.",
          })
        }
      >
        Aviso
      </Button>
      <Button
        onClick={() =>
          toast.error("Não deu para salvar o pedido", {
            description: "A conexão caiu. Tente de novo.",
          })
        }
      >
        Erro
      </Button>
    </div>
  );
}
```

#### Ação desfazível

`action` é uma `ActionConfig`: clicar roda o `onSelect` e dispensa o toast. Com ação, o toast fica ao menos 8 s, para dar tempo de ler e clicar. Arquive um pedido e desfaça.

```tsx title="arquivar-com-desfazer.tsx"
import { Button, Card, toast } from "@geminexus/reactify";
import { ArchiveIcon } from "lucide-react";
import { useState } from "react";

import { openOrders, type Order } from "./pedidos";

function ArchiveWithUndo() {
  const [orders, setOrders] = useState(openOrders);

  function archive(order: Order) {
    const position = orders.indexOf(order);
    setOrders((current) => current.filter((item) => item.id !== order.id));
    toast(`Pedido #${order.id} arquivado`, {
      description: "Ele sai da lista de pedidos abertos.",
      action: {
        label: "Desfazer",
        // Volta o pedido ao mesmo lugar da lista.
        onSelect: () =>
          setOrders((current) => [
            ...current.slice(0, position),
            order,
            ...current.slice(position),
          ]),
      },
    });
  }

  return (
    <Card title="Pedidos abertos" className="w-full max-w-md">
      {orders.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-ui text-muted-foreground">Todos os pedidos foram arquivados.</p>
          <Button onClick={() => setOrders(openOrders)}>Trazer os pedidos de volta</Button>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0 text-ui break-words">
                #{order.id} · {order.customer}
              </span>
              <Button
                size="sm"
                variant="text"
                prependIcon={<ArchiveIcon aria-hidden />}
                onClick={() => archive(order)}
              >
                Arquivar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
```

```ts title="pedidos.ts"
export interface Order {
  id: string;
  customer: string;
}

export const openOrders: Order[] = [
  { id: "4821", customer: "Mercado Bom Preço" },
  { id: "4820", customer: "Padaria Trigo Fino" },
  { id: "4819", customer: "Café Serra Azul" },
];
```

#### Promessa

`toast.promise` acompanha uma promessa num toast só: carregando, depois sucesso ou erro, que podem ler o resultado. Devolve a mesma promessa, e a falha fica com o app (`.catch`).

```tsx title="promessa.tsx"
import { Button, toast } from "@geminexus/reactify";
import { DownloadIcon, FileBarChartIcon } from "lucide-react";

// O servidor de mentira do exemplo: responde em 2 s, com o total ou com falha.
function exportCustomers(fail: boolean) {
  return new Promise<number>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("timeout")) : resolve(128)), 2000),
  );
}

function PromiseToast() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        prependIcon={<DownloadIcon aria-hidden />}
        onClick={() =>
          void toast.promise(exportCustomers(false), {
            loading: "Exportando clientes",
            success: (total) => `${total} clientes exportados`,
            error: "Não deu para exportar os clientes",
          })
        }
      >
        Exportar clientes
      </Button>
      <Button
        prependIcon={<FileBarChartIcon aria-hidden />}
        onClick={() =>
          // A promessa devolvida rejeita junto: o `catch` fica com o app.
          toast
            .promise(exportCustomers(true), {
              loading: "Gerando relatório de vendas",
              success: "Relatório pronto",
              error: "O relatório demorou demais. Tente de novo em instantes.",
            })
            .catch(() => {})
        }
      >
        Gerar relatório (falha)
      </Button>
    </div>
  );
}
```

#### Duração e dispensável

O toast fica 4 s (o `duration` do `Toaster`); o `duration` da chamada vence, e `Infinity` fica até dispensar. `dismissible: false` tira o X e o gesto de arrastar.

```tsx title="duracao.tsx"
import { Button, toast } from "@geminexus/reactify";

function Duration() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast.success("Pedido salvo", { duration: 2000 })}>2 segundos</Button>
      <Button
        onClick={() =>
          toast.warning("Certificado digital vence em 3 dias", {
            description: "Renove antes para continuar emitindo notas.",
            duration: Infinity,
          })
        }
      >
        Até dispensar
      </Button>
      <Button
        onClick={() =>
          toast.info("Sincronizando o estoque", {
            id: "sync",
            dismissible: false,
            duration: 3000,
          })
        }
      >
        Sem o X
      </Button>
    </div>
  );
}
```

### Eventos

#### onClose

Chamado uma vez, quando o toast sai, com o motivo: `"action"`, `"dismiss"` ou `"timeout"`. Aqui, o cancelamento só vale quando o toast sai sem o Desfazer.

```tsx title="ao-fechar.tsx"
import { Button, toast, type ToastCloseReason } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

const reasons: Record<ToastCloseReason, string> = {
  action: "Desfeito: a entrega #E-207 continua agendada.",
  dismiss: "Dispensado: a entrega #E-207 foi cancelada.",
  timeout: "O tempo acabou: a entrega #E-207 foi cancelada.",
};

function OnCloseReason() {
  const [result, setResult] = useState<string>();
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Button
        color="destructive"
        prependIcon={<Trash2Icon aria-hidden />}
        onClick={() => {
          setResult(undefined);
          // O cancelamento só vale de fato quando o toast sai sem o Desfazer.
          toast("Entrega #E-207 cancelada", {
            action: { label: "Desfazer", onSelect: () => {} },
            onClose: (reason) => setResult(reasons[reason]),
          });
        }}
      >
        Cancelar entrega
      </Button>
      <p role="status" className="min-h-6 text-ui text-muted-foreground">
        {result}
      </p>
    </div>
  );
}
```

### Exemplos

#### Envio de nota com progresso

`toast.loading` fica na tela até um toast de mesmo `id` o trocar: cada etapa troca a descrição, com o **Progress**, e o `toast.success` de mesmo `id` fecha a série.

```tsx title="envio-de-nota.tsx"
import { Button, Progress, toast } from "@geminexus/reactify";
import { ReceiptTextIcon } from "lucide-react";
import { useState } from "react";

import { steps } from "./etapas";

const id = "nota-4821";

function InvoiceSendingToast() {
  const [sending, setSending] = useState(false);

  // Um toast só, com o mesmo `id`: cada etapa o troca, e o sucesso fecha a série.
  function send(step = 0) {
    if (step === steps.length) {
      toast.success("Nota 000.481 emitida", {
        id,
        description: "Autorizada e enviada ao cliente.",
      });
      setSending(false);
      return;
    }
    toast.loading("Emitindo a nota do pedido #4821", {
      id,
      description: (
        <Progress label={steps[step]} value={step} max={steps.length} size="sm" className="mt-2" />
      ),
    });
    setTimeout(() => send(step + 1), 900);
  }

  return (
    <Button
      variant="flat"
      color="primary"
      prependIcon={<ReceiptTextIcon aria-hidden />}
      loading={sending}
      onClick={() => {
        setSending(true);
        send();
      }}
    >
      Emitir nota
    </Button>
  );
}
```

```ts title="etapas.ts"
export const steps = [
  "Assinando a nota",
  "Enviando à Sefaz",
  "Aguardando a autorização",
  "Enviando ao cliente",
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Chega à ação e ao X do toast. |
| `Enter` `Espaço` | Na ação, roda e dispensa; no X, dispensa. |

- Cada tom tem ícone e texto (o neutro, só texto): a cor nunca é a única pista.
- O X fica visível, além do gesto de arrastar para o lado; `dismissible: false` tira os dois.
- No `toast.custom`, o conteúdo é anunciado inteiro; com `title` (texto), só o título é anunciado e o conteúdo segue alcançável pelo Tab.
- Abaixo de 600px, o toast ocupa a largura da tela (menos a margem), e só vale o lado de cima ou de baixo de `position`.
- `position` aceita um valor por breakpoint (`{ base: "bottom-center", md: "top-right" }`). O `offset` conta a partir da borda livre: o kit soma a app bar, a `BottomNav` e a área segura, então o toast nunca fica sob elas.

## Quando usar e quando não usar

Use para confirmar o que acabou de acontecer ("Pedido salvo") ou avisar uma falha que não bloqueia a tela.

- O `KitProvider` da raiz já monta o host: mude o canto por `toaster={{ position: "top-center" }}` nele. Monte um `<Toaster />` só com `toaster={false}` no provider, ou fora dele.
- Para um aviso que precisa continuar visível, use o **Alert**.
- Para uma decisão que exige resposta, use o `confirm()`.

## Veja também

- [Alert](https://geminexus.github.io/Reactify/componentes/alert.md)
- [Progress](https://geminexus.github.io/Reactify/componentes/progress.md)
