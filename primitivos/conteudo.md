# Conteúdo

As peças cruas para mostrar dados: cartão, linha, tabela, selo, avatar e bloco de código. Para uma lista ou tabela com busca, ordem e página, use os [componentes de dados](https://geminexus.github.io/Reactify/componentes.md#dados).

## Card

Uma caixa com cabeçalho, conteúdo e rodapé. O `CardAction` põe um selo ou um botão no canto do cabeçalho.

```tsx
import { Card, CardHeader, CardAction } from "@geminexus/reactify/primitives";
```

```tsx title="cartao.tsx"
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@geminexus/reactify/primitives";

function OrderCard() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Pedido #1042</CardTitle>
        <CardDescription>Papelaria Modelo · 3 itens</CardDescription>
        <CardAction>
          <Badge variant="secondary">Em separação</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex-row items-baseline justify-between text-ui">
        <span className="text-muted-foreground">Total</span>
        <span className="font-medium tabular-nums">R$ 284,40</span>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline" size="sm">
          Imprimir etiqueta
        </Button>
        <Button size="sm">Ver pedido</Button>
      </CardFooter>
    </Card>
  );
}
```

### Card

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm"` | `"default"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CardHeader

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CardAction

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Item

Uma linha com mídia, título, descrição e ações. O `ItemGroup` empilha as linhas como lista.

```tsx
import { Item, ItemMedia, ItemGroup } from "@geminexus/reactify/primitives";
```

```tsx title="estoque.tsx"
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@geminexus/reactify/primitives";
import { NotebookIcon, PenLineIcon, PrinterIcon } from "lucide-react";

const products = [
  { id: "PRD-0042", name: "Caderno universitário", stock: 12, icon: NotebookIcon },
  { id: "PRD-0107", name: "Caneta esferográfica azul (caixa com 50)", stock: 3, icon: PenLineIcon },
  { id: "PRD-0215", name: "Papel A4 (500 folhas)", stock: 48, icon: PrinterIcon },
];

function LowStock() {
  return (
    <ItemGroup className="w-full max-w-md gap-2">
      {products.map((product) => (
        // O `ItemGroup` é uma lista: cada `Item` entra como item dela.
        <Item key={product.id} role="listitem" variant="outline">
          <ItemMedia variant="icon">
            <product.icon aria-hidden />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{product.name}</ItemTitle>
            <ItemDescription>
              {product.id} · <span className="tabular-nums">{product.stock}</span> em estoque
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              Repor
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
```

### Item

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline" \| "muted" \| null` | `"default"` |  |
| `size` | `"sm" \| "default" \| "xs" \| null` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ItemMedia

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"image" \| "default" \| "icon" \| null` | `"default"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ItemGroup

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Table

A tabela HTML com o estilo do kit, que rola na horizontal quando não cabe. Sem busca, ordem nem página: isso é da `DataTable`.

```tsx
import { Table } from "@geminexus/reactify/primitives";
```

```tsx title="faturas.tsx"
import {
  Badge,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@geminexus/reactify/primitives";

const invoices = [
  { id: "F-0042", customer: "Papelaria Modelo", status: "Paga", total: "R$ 284,40" },
  { id: "F-0043", customer: "Mercado Central", status: "Em aberto", total: "R$ 1.120,00" },
  { id: "F-0044", customer: "Livraria Horizonte", status: "Vencida", total: "R$ 96,90" },
];

function InvoiceTable() {
  return (
    <Table>
      <TableCaption>Faturas de dezembro</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Fatura</TableHead>
          <TableHead>Cliente</TableHead>
          <TableHead>Situação</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-mono">{invoice.id}</TableCell>
            <TableCell>{invoice.customer}</TableCell>
            <TableCell>
              <Badge variant={invoice.status === "Vencida" ? "destructive" : "outline"}>
                {invoice.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">{invoice.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right tabular-nums">R$ 1.501,30</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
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

## Separator

Um fio entre blocos, na horizontal ou na vertical (`orientation`).

```tsx
import { Separator } from "@geminexus/reactify/primitives";
```

```tsx title="separador.tsx"
import { Separator } from "@geminexus/reactify/primitives";

function CustomerSummary() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 text-ui">
      <div>
        <p className="font-medium">Mercado Central</p>
        <p className="text-muted-foreground">Cliente desde março de 2024</p>
      </div>
      <Separator />
      <div className="flex h-5 items-center gap-3 text-muted-foreground">
        <span>18 pedidos</span>
        <Separator orientation="vertical" />
        <span>2 faturas em aberto</span>
        <Separator orientation="vertical" />
        <span>Frete grátis</span>
      </div>
    </div>
  );
}
```

### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## ScrollArea

Uma área de altura fixa que rola por dentro, com a barra fina do kit.

```tsx
import { ScrollArea } from "@geminexus/reactify/primitives";
```

```tsx title="tarefas.tsx"
import { ScrollArea, Separator } from "@geminexus/reactify/primitives";

const tasks = [
  "Conferir o estoque de cadernos",
  "Emitir a nota do pedido #1042",
  "Ligar para o Mercado Central",
  "Agendar a coleta da transportadora",
  "Revisar as faturas vencidas",
  "Separar o pedido #1045",
  "Atualizar o preço do papel A4",
  "Responder a devolução #D-18",
  "Etiquetar as caixas da rota norte",
  "Fechar o caixa do dia",
];

function TaskList() {
  return (
    <ScrollArea className="h-56 w-full max-w-xs rounded-lg border border-border">
      <div className="p-4">
        <p className="mb-3 text-ui font-medium">Tarefas de hoje</p>
        {tasks.map((task, index) => (
          <div key={task}>
            {index > 0 && <Separator className="my-2" />}
            <p className="text-ui">{task}</p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
```

### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Collapsible

Mostra e esconde um trecho pelo gatilho. O `render` do gatilho troca o elemento, aqui por um botão de ícone.

```tsx
import { Collapsible, CollapsibleTrigger } from "@geminexus/reactify/primitives";
```

```tsx title="endereco.tsx"
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geminexus/reactify/primitives";
import { ChevronDownIcon } from "lucide-react";

function DeliveryAddress() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-ui font-medium">Endereço de entrega</span>
        <CollapsibleTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label="Mostrar endereço" />}
          className="data-panel-open:[&_svg]:rotate-180"
        >
          <ChevronDownIcon aria-hidden />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="text-ui text-muted-foreground">
        Rua das Flores, 120 · Centro · Belo Horizonte, MG · 30110-012
      </CollapsibleContent>
    </Collapsible>
  );
}
```

### Collapsible

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CollapsibleTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## CodeBlock

Um bloco de código por partes, com título, botão de copiar e linhas marcadas (`added`, `removed`). Para destacar a sintaxe, use o `CodeBlock` do kit.

```tsx
import { CodeBlock, CodeBlockContent, CodeBlockLine, CodeBlockCopyButton } from "@geminexus/reactify/primitives";
```

```tsx title="diferenca.tsx"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@geminexus/reactify/primitives";

const code = `const total = sum(items, (item) => item.price * item.qty);`;

function TotalDiff() {
  return (
    <CodeBlock className="w-full max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>total-do-pedido.ts</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        <CodeBlockLine variant="removed">
          {"const total = sum(items, (item) => item.price);"}
        </CodeBlockLine>
        <CodeBlockLine variant="added">{code}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  );
}
```

### CodeBlock

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "destructive" \| null` | `"default"` |  |
| `size` | `"default" \| "sm"` | `"default"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CodeBlockContent

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `wrap` | `boolean` | `false` |  |
| `lineNumbers` | `boolean` | `false` |  |
| `startLine` | `number` | `1` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CodeBlockLine

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "added" \| "removed" \| "highlighted" \| null` | `"default"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CodeBlockCopyButton

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | `"ghost"` |  |
| `size` | `"sm" \| "lg" \| "default" \| "xs" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg" \| null` | `"icon-xs"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Avatar

A foto redonda de uma pessoa ou marca, com as iniciais enquanto a imagem não carrega. O `AvatarGroup` sobrepõe vários.

```tsx
import { Avatar, AvatarGroup } from "@geminexus/reactify/primitives";
```

```tsx title="equipe.tsx"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@geminexus/reactify/primitives";

const team = [
  { initials: "AS", name: "Ana Souza" },
  { initials: "BL", name: "Bruno Lima" },
  { initials: "CR", name: "Carla Rocha" },
];

function DeliveryTeam() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarFallback>MC</AvatarFallback>
          <AvatarBadge className="bg-state-success-solid" />
        </Avatar>
        <div className="text-ui">
          <p className="font-medium">Mercado Central</p>
          <p className="text-muted-foreground">Cliente on-line</p>
        </div>
      </div>
      <AvatarGroup role="group" aria-label="Equipe da rota norte">
        {team.map((person) => (
          <Avatar key={person.initials} size="lg" role="img" aria-label={person.name}>
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount>+4</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
```

### Avatar

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### AvatarGroup

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Badge

Um selo curto de estado ou categoria, com ícone opcional.

```tsx
import { Badge } from "@geminexus/reactify/primitives";
```

```tsx title="selos.tsx"
import { Badge } from "@geminexus/reactify/primitives";
import { TruckIcon } from "lucide-react";

function ProductBadges() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Novo</Badge>
      <Badge variant="secondary">
        <TruckIcon aria-hidden />
        Frete grátis
      </Badge>
      <Badge variant="outline">Atacado</Badge>
      <Badge variant="destructive">Esgotado</Badge>
      <Badge variant="ghost">Sob encomenda</Badge>
    </div>
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Marker

Uma marca de texto apagado numa linha: solta, entre fios (`separator`) ou com fio embaixo (`border`).

```tsx
import { Marker } from "@geminexus/reactify/primitives";
```

```tsx title="marcas.tsx"
import { Marker, MarkerContent, MarkerIcon } from "@geminexus/reactify/primitives";
import { CalendarIcon } from "lucide-react";

function OrderTimelineMarks() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Marker variant="separator">
        <MarkerContent>Hoje</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerIcon>
          <CalendarIcon aria-hidden />
        </MarkerIcon>
        <MarkerContent>Entregas de 15 de dezembro</MarkerContent>
      </Marker>
      <Marker>
        <MarkerContent>3 pedidos novos desde a última visita</MarkerContent>
      </Marker>
    </div>
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "separator" \| "border" \| null` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.
