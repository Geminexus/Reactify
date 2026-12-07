# Estado

As peças cruas de progresso, carga, vazio e aviso. No dia a dia, os [componentes de feedback](https://geminexus.github.io/Reactify/componentes.md#feedback) já trazem tons, anúncio ao leitor de tela e movimento reduzido.

## Progress

Uma barra de quanto já foi feito, com rótulo e valor. O `ProgressValue` aceita uma função para escrever o texto.

```tsx
import { Progress, ProgressValue } from "@geminexus/reactify/primitives";
```

```tsx title="separacao.tsx"
import { Button, Progress, ProgressLabel, ProgressValue } from "@geminexus/reactify/primitives";
import { useState } from "react";

const totalItems = 8;

function OrderPicking() {
  const [picked, setPicked] = useState(3);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={picked} max={totalItems}>
        <ProgressLabel>Separação do pedido #1042</ProgressLabel>
        <ProgressValue>{() => `${picked} de ${totalItems} itens`}</ProgressValue>
      </Progress>
      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={picked === totalItems}
          onClick={() => setPicked((count) => Math.min(count + 1, totalItems))}
        >
          Separar mais um
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setPicked(0)}>
          Recomeçar
        </Button>
      </div>
    </div>
  );
}
```

### Progress

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ProgressValue

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Skeleton

Um bloco que pulsa no lugar do conteúdo, na forma exata da peça que vai chegar.

```tsx
import { Skeleton } from "@geminexus/reactify/primitives";
```

```tsx title="cartao-carregando.tsx"
import { Skeleton } from "@geminexus/reactify/primitives";

function CustomerCardLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando cliente"
      role="status"
      className="flex w-full max-w-sm items-center gap-4 rounded-lg border border-border p-4"
    >
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-8 w-20 shrink-0" />
    </div>
  );
}
```

### Props

Sem props próprias.

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Spinner

O indicador de carga solto, com o ícone `loading` do kit e o nome acessível do idioma. Para um botão, prefira o `loading` do Button.

```tsx
import { Spinner } from "@geminexus/reactify/primitives";
```

```tsx title="frete.tsx"
import { Button, Spinner } from "@geminexus/reactify/primitives";

function ShippingQuote() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-2 text-ui text-muted-foreground">
        <Spinner />
        Calculando o frete
      </div>
      <Button variant="outline" disabled>
        <Spinner />
        Gerando etiquetas
      </Button>
    </div>
  );
}
```

### Props

Sem props próprias.

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Empty

O estado vazio por partes: ícone, título, descrição e uma ação.

```tsx
import { Empty, EmptyMedia } from "@geminexus/reactify/primitives";
```

```tsx title="sem-faturas.tsx"
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@geminexus/reactify/primitives";
import { ReceiptTextIcon } from "lucide-react";

function NoOpenInvoices() {
  return (
    <Empty className="w-full max-w-md border border-dashed border-border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ReceiptTextIcon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Nenhuma fatura em aberto</EmptyTitle>
        <EmptyDescription>
          Todas as faturas de dezembro estão pagas. As novas aparecem aqui assim que o pedido é
          faturado.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          Ver faturas pagas
        </Button>
      </EmptyContent>
    </Empty>
  );
}
```

### Empty

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### EmptyMedia

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "icon" \| null` | `"default"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Toaster

O host do `sonner` com as cores do tema. O `KitProvider` já o monta (prop `toaster`): monte o primitivo só com `toaster={false}`, e dispare os avisos pelo `toast` do kit.

```tsx
import { Toaster } from "@geminexus/reactify/primitives";
```

```tsx title="aviso-de-envio.tsx"
import { toast } from "@geminexus/reactify";
import { Button } from "@geminexus/reactify/primitives";

// O `KitProvider` já monta o host do sonner (o primitivo `Toaster`, com as
// cores do tema): aqui só se dispara o aviso.
function ShippingNotice() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast("Pedido #1042 enviado", {
          description: "Chega em 3 dias úteis pela rota norte.",
        })
      }
    >
      Enviar pedido
    </Button>
  );
}
```

### Props

Sem props próprias.

Repassa também as props do sonner.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.
