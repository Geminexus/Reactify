import{r as e}from"./define-BPsh7KBR.js";import{t}from"./primitive-family-DSvpAPrf.js";var n=t({name:`Conteúdo`,slug:`conteudo`,summary:`As peças cruas para mostrar dados: cartão, linha, tabela, selo, avatar e bloco de código. Para uma lista ou tabela com busca, ordem e página, use os [componentes de dados](/componentes#dados).`,sections:[{title:`Card`,text:"Uma caixa com cabeçalho, conteúdo e rodapé. O `CardAction` põe um selo ou um botão no canto do cabeçalho.",api:[`Card`,`CardHeader`,`CardAction`],example:e(`conteudo-cartao`,{"cartao.tsx":`import {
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

export default function OrderCard() {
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
`})},{title:`Item`,text:"Uma linha com mídia, título, descrição e ações. O `ItemGroup` empilha as linhas como lista.",api:[`Item`,`ItemMedia`,`ItemGroup`],example:e(`conteudo-estoque`,{"estoque.tsx":`import {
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

export default function LowStock() {
  return (
    <ItemGroup className="w-full max-w-md gap-2">
      {products.map((product) => (
        // O \`ItemGroup\` é uma lista: cada \`Item\` entra como item dela.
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
`})},{title:`Table`,text:"A tabela HTML com o estilo do kit, que rola na horizontal quando não cabe. Sem busca, ordem nem página: isso é da `DataTable`.",api:[`Table`],example:e(`conteudo-faturas`,{"faturas.tsx":`import {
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

export default function InvoiceTable() {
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
`})},{title:`Separator`,text:"Um fio entre blocos, na horizontal ou na vertical (`orientation`).",api:[`Separator`],example:e(`conteudo-separador`,{"separador.tsx":`import { Separator } from "@geminexus/reactify/primitives";

export default function CustomerSummary() {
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
`})},{title:`ScrollArea`,text:`Uma área de altura fixa que rola por dentro, com a barra fina do kit.`,api:[`ScrollArea`],example:e(`conteudo-tarefas`,{"tarefas.tsx":`import { ScrollArea, Separator } from "@geminexus/reactify/primitives";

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

export default function TaskList() {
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
`})},{title:`Collapsible`,text:"Mostra e esconde um trecho pelo gatilho. O `render` do gatilho troca o elemento, aqui por um botão de ícone.",api:[`Collapsible`,`CollapsibleTrigger`],example:e(`conteudo-endereco`,{"endereco.tsx":`import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geminexus/reactify/primitives";
import { ChevronDownIcon } from "lucide-react";

export default function DeliveryAddress() {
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
`})},{title:`CodeBlock`,text:"Um bloco de código por partes, com título, botão de copiar e linhas marcadas (`added`, `removed`). Para destacar a sintaxe, use o `CodeBlock` do kit.",api:[`CodeBlock`,`CodeBlockContent`,`CodeBlockLine`,`CodeBlockCopyButton`],example:e(`conteudo-diferenca`,{"diferenca.tsx":`import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@geminexus/reactify/primitives";

const code = \`const total = sum(items, (item) => item.price * item.qty);\`;

export default function TotalDiff() {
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
`})},{title:`Avatar`,text:"A foto redonda de uma pessoa ou marca, com as iniciais enquanto a imagem não carrega. O `AvatarGroup` sobrepõe vários.",api:[`Avatar`,`AvatarGroup`],example:e(`conteudo-equipe`,{"equipe.tsx":`import {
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

export default function DeliveryTeam() {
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
`})},{title:`Badge`,text:`Um selo curto de estado ou categoria, com ícone opcional.`,api:[`Badge`],example:e(`conteudo-selos`,{"selos.tsx":`import { Badge } from "@geminexus/reactify/primitives";
import { TruckIcon } from "lucide-react";

export default function ProductBadges() {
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
`})},{title:`Marker`,text:"Uma marca de texto apagado numa linha: solta, entre fios (`separator`) ou com fio embaixo (`border`).",api:[`Marker`],example:e(`conteudo-marcas`,{"marcas.tsx":`import { Marker, MarkerContent, MarkerIcon } from "@geminexus/reactify/primitives";
import { CalendarIcon } from "lucide-react";

export default function OrderTimelineMarks() {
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
`})}]});export{n as default};