import { ChevronDownIcon, InboxIcon, PackageIcon } from "lucide-react";

import { PrimitiveCell, PrimitiveGallery } from "./primitive-cell";
import { Avatar, AvatarFallback } from "@geminexus/reactify/primitives/avatar";
import { Badge } from "@geminexus/reactify/primitives/badge";
import { Button } from "@geminexus/reactify/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@geminexus/reactify/primitives/card";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@geminexus/reactify/primitives/code-block";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geminexus/reactify/primitives/collapsible";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@geminexus/reactify/primitives/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@geminexus/reactify/primitives/item";
import { Kbd, KbdGroup } from "@geminexus/reactify/primitives/kbd";
import { Marker, MarkerContent } from "@geminexus/reactify/primitives/marker";
import { Progress, ProgressLabel, ProgressValue } from "@geminexus/reactify/primitives/progress";
import { ScrollArea } from "@geminexus/reactify/primitives/scroll-area";
import { Separator } from "@geminexus/reactify/primitives/separator";
import { Skeleton } from "@geminexus/reactify/primitives/skeleton";
import { Spinner } from "@geminexus/reactify/primitives/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@geminexus/reactify/primitives/table";

const invoices = [
  { id: "0042", customer: "Papelaria Modelo", total: "R$ 284,40" },
  { id: "0043", customer: "Mercado Central", total: "R$ 1.120,00" },
];

const sampleCode = `const total = items.reduce((sum, item) => sum + item.price, 0);`;

/** Conteúdo e estado: cartões, selos, marcas, linhas, vazio, carga e tabela. */
export function PrimitiveContent() {
  return (
    <PrimitiveGallery>
      <PrimitiveCell name="card">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Pedido 1042</CardTitle>
            <CardDescription>Papelaria Modelo</CardDescription>
          </CardHeader>
          <CardContent>3 itens · R$ 284,40</CardContent>
          <CardFooter>
            <Button variant="outline" size="sm">
              Ver pedido
            </Button>
          </CardFooter>
        </Card>
      </PrimitiveCell>
      <PrimitiveCell name="badge">
        <Badge>Novo</Badge>
        <Badge variant="secondary">Frete grátis</Badge>
        <Badge variant="outline">Atacado</Badge>
      </PrimitiveCell>
      <PrimitiveCell name="avatar">
        <Avatar>
          <AvatarFallback>PM</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>MC</AvatarFallback>
        </Avatar>
      </PrimitiveCell>
      <PrimitiveCell name="kbd">
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
        <span className="text-meta text-muted-foreground">abre a busca</span>
      </PrimitiveCell>
      <PrimitiveCell name="separator">
        <span>Pedidos</span>
        <Separator orientation="vertical" className="h-5" />
        <span>Faturas</span>
      </PrimitiveCell>
      <PrimitiveCell name="marker">
        <Marker variant="separator">
          <MarkerContent>Hoje</MarkerContent>
        </Marker>
      </PrimitiveCell>
      <PrimitiveCell name="item">
        <Item variant="outline" className="w-full">
          <ItemMedia variant="icon">
            <PackageIcon aria-hidden />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Caderno universitário</ItemTitle>
            <ItemDescription>12 unidades em estoque</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              Repor
            </Button>
          </ItemActions>
        </Item>
      </PrimitiveCell>
      <PrimitiveCell name="empty">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <InboxIcon aria-hidden />
            </EmptyMedia>
            <EmptyTitle>Nenhuma fatura em aberto</EmptyTitle>
            <EmptyDescription>As faturas novas aparecem aqui.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </PrimitiveCell>
      <PrimitiveCell name="skeleton">
        <div className="flex w-full flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </PrimitiveCell>
      <PrimitiveCell name="spinner">
        <Spinner />
        <span className="text-meta text-muted-foreground">Calculando o frete</span>
      </PrimitiveCell>
      <PrimitiveCell name="progress">
        <Progress value={60} className="w-full">
          <ProgressLabel>Separação do pedido</ProgressLabel>
          <ProgressValue />
        </Progress>
      </PrimitiveCell>
      <PrimitiveCell name="collapsible">
        <Collapsible className="w-full">
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
            Endereço de entrega
            <ChevronDownIcon aria-hidden />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <p className="pt-2 text-meta">Rua das Flores, 120 · Centro</p>
          </CollapsibleContent>
        </Collapsible>
      </PrimitiveCell>
      <PrimitiveCell name="scroll-area">
        <ScrollArea className="h-24 w-full rounded-md border border-border">
          <ul className="p-3 text-meta">
            {Array.from({ length: 8 }, (_, index) => (
              <li key={index}>Tarefa {index + 1}: conferir estoque</li>
            ))}
          </ul>
        </ScrollArea>
      </PrimitiveCell>
      <PrimitiveCell name="table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fatura</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>{invoice.id}</TableCell>
                <TableCell>{invoice.customer}</TableCell>
                <TableCell className="text-right tabular-nums">{invoice.total}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PrimitiveCell>
      <PrimitiveCell name="code-block">
        <CodeBlock className="w-full">
          <CodeBlockHeader>
            <CodeBlockTitle>total.ts</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={sampleCode} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent>{sampleCode}</CodeBlockContent>
        </CodeBlock>
      </PrimitiveCell>
    </PrimitiveGallery>
  );
}
