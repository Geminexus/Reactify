import{r as e}from"./define-BPsh7KBR.js";import{t}from"./primitive-family-DSvpAPrf.js";var n=t({name:`Sobreposição`,slug:`sobreposicao`,summary:`As camadas sobre a página, por partes e sobre o Base UI: diálogos, painéis, menus e dicas, cada uma num portal. No uso comum, prefira o [Dialog](/componentes/dialog), o [Popover](/componentes/popover) e o [Tooltip](/componentes/tooltip) do kit.`,sections:[{title:`Dialog`,text:"O diálogo modal montado por partes. O `DialogClose` com `render` vira qualquer botão que fecha.",api:[`Dialog`,`DialogTrigger`,`DialogContent`,`DialogFooter`,`DialogClose`],example:e(`sobreposicao-editar-cliente`,{"editar-cliente.tsx":`import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from "@geminexus/reactify/primitives";

export default function EditarCliente() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Editar cliente</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar cliente</DialogTitle>
          <DialogDescription>Papelaria Modelo, cliente desde 2021.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="cliente-email">E-mail de cobrança</Label>
          <Input id="cliente-email" type="email" defaultValue="financeiro@papelariamodelo.com.br" />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
          <DialogClose render={<Button />}>Salvar</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`})},{title:`AlertDialog`,text:`Pede uma decisão e não fecha com clique fora. A ação não fecha sozinha: o app fecha depois de concluir.`,api:[`AlertDialog`,`AlertDialogTrigger`,`AlertDialogContent`,`AlertDialogAction`,`AlertDialogCancel`],example:e(`sobreposicao-cancelar-pedido`,{"cancelar-pedido.tsx":`import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@geminexus/reactify/primitives";

export default function CancelarPedido() {
  const [open, setOpen] = useState(false);
  const [cancelado, setCancelado] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger render={<Button variant="outline" disabled={cancelado} />}>
          Cancelar pedido
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar o pedido 1042?</AlertDialogTitle>
            <AlertDialogDescription>
              O estoque dos 3 itens volta para o depósito e o cliente recebe um aviso por e-mail.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            {/* A ação não fecha sozinha: o app fecha depois de concluir. */}
            <AlertDialogAction
              color="destructive"
              onClick={() => {
                setCancelado(true);
                setOpen(false);
              }}
            >
              Cancelar pedido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {cancelado && <span className="text-sm text-muted-foreground">Pedido 1042 cancelado.</span>}
    </div>
  );
}
`})},{title:`Sheet`,text:"Um painel que desliza de uma borda (`side`), para filtros ou o detalhe de um registro.",api:[`Sheet`,`SheetTrigger`,`SheetContent`,`SheetClose`],example:e(`sobreposicao-filtros`,{"filtros.tsx":`import {
  Button,
  Checkbox,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@geminexus/reactify/primitives";
import { ListFilterIcon } from "lucide-react";

const situacoes = [
  { id: "em-aberto", label: "Em aberto", total: 14 },
  { id: "vencidas", label: "Vencidas", total: 3 },
  { id: "pagas", label: "Pagas", total: 52 },
];

export default function FiltrosDeFaturas() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        <ListFilterIcon data-icon="inline-start" aria-hidden />
        Filtros
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Filtrar faturas</SheetTitle>
          <SheetDescription>Escolha as situações que entram na lista.</SheetDescription>
        </SheetHeader>
        <fieldset className="grid gap-3 px-4">
          <legend className="sr-only">Situação</legend>
          {situacoes.map((situacao) => (
            <Label key={situacao.id} className="font-normal">
              <Checkbox defaultChecked={situacao.id !== "pagas"} />
              {situacao.label}
              <span className="ml-auto text-muted-foreground tabular-nums">{situacao.total}</span>
            </Label>
          ))}
        </fieldset>
        <SheetFooter>
          <SheetClose render={<Button />}>Aplicar filtros</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
`})},{title:`Drawer`,text:"Uma gaveta que segue o dedo e fecha ao arrastar; `showSwipeHandle` mostra a alça. O [Dialog do kit](/componentes/dialog) já vira gaveta no celular.",api:[`Drawer`,`DrawerTrigger`,`DrawerContent`,`DrawerClose`],example:e(`sobreposicao-resumo-do-pedido`,{"resumo-do-pedido.tsx":`import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@geminexus/reactify/primitives";

const itens = [
  { produto: "Caderno espiral A4", quantidade: 4, total: "R$ 95,60" },
  { produto: "Caneta gel azul (caixa)", quantidade: 2, total: "R$ 63,80" },
  { produto: "Grampeador de mesa", quantidade: 1, total: "R$ 125,00" },
];

export default function ResumoDoPedido() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant="outline" />}>Resumo do pedido</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Pedido 1042</DrawerTitle>
          <DrawerDescription>
            3 itens · R$ 284,40. Arraste para baixo para fechar.
          </DrawerDescription>
        </DrawerHeader>
        <ul className="grid gap-2 px-4 text-sm">
          {itens.map((item) => (
            <li key={item.produto} className="flex justify-between gap-4">
              <span>
                {item.quantidade}× {item.produto}
              </span>
              <span className="tabular-nums">{item.total}</span>
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Fechar</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
`})},{title:`Popover`,text:`Um balão preso ao gatilho, que abre no clique e aceita conteúdo com foco.`,api:[`Popover`,`PopoverTrigger`,`PopoverContent`],example:e(`sobreposicao-prazo-de-entrega`,{"prazo-de-entrega.tsx":`import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@geminexus/reactify/primitives";
import { TruckIcon } from "lucide-react";

export default function PrazoDeEntrega() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <TruckIcon data-icon="inline-start" aria-hidden />
        Prazo de entrega
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>3 dias úteis</PopoverTitle>
          <PopoverDescription>
            Contados a partir da confirmação do pagamento. Entregas para Belo Horizonte saem do
            Depósito Centro.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
`})},{title:`Tooltip`,text:"Uma dica curta no mouse e no foco. Botão só de ícone leva `aria-label`: a dica não substitui o nome.",api:[`Tooltip`,`TooltipTrigger`,`TooltipContent`,`TooltipProvider`],example:e(`sobreposicao-frete`,{"frete.tsx":`import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@geminexus/reactify/primitives";
import { InfoIcon } from "lucide-react";

export default function SobreOFrete() {
  return (
    <div className="flex items-center gap-1 text-sm">
      Frete: R$ 18,90
      <Tooltip>
        <TooltipTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label="Sobre o frete" />}
        >
          <InfoIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent>Frete grátis em pedidos acima de R$ 200,00</TooltipContent>
      </Tooltip>
    </div>
  );
}
`})},{title:`DropdownMenu`,text:`Um menu de escolha no clique, com grupos, itens de rádio e de caixa e submenus.`,api:[`DropdownMenu`,`DropdownMenuTrigger`,`DropdownMenuContent`,`DropdownMenuItem`,`DropdownMenuRadioGroup`,`DropdownMenuCheckboxItem`],example:e(`sobreposicao-ordenar-produtos`,{"ordenar-produtos.tsx":`import { useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geminexus/reactify/primitives";
import { ArrowDownUpIcon } from "lucide-react";

const ordens = [
  { value: "recentes", label: "Mais recentes" },
  { value: "preco", label: "Menor preço" },
  { value: "estoque", label: "Maior estoque" },
];

export default function OrdenarProdutos() {
  const [ordem, setOrdem] = useState("recentes");
  const [soComEstoque, setSoComEstoque] = useState(true);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <ArrowDownUpIcon data-icon="inline-start" aria-hidden />
        {ordens.find((item) => item.value === ordem)?.label}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Ordenar produtos</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={ordem} onValueChange={setOrdem}>
            {ordens.map((item) => (
              <DropdownMenuRadioItem key={item.value} value={item.value}>
                {item.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={soComEstoque} onCheckedChange={setSoComEstoque}>
          Só com estoque
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
`})},{title:`ContextMenu`,text:"O menu do clique direito ou do toque longo numa área, com os itens do `DropdownMenu`.",api:[`ContextMenu`,`ContextMenuTrigger`,`ContextMenuContent`,`ContextMenuItem`],example:e(`sobreposicao-fatura`,{"fatura.tsx":`import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@geminexus/reactify/primitives";
import { CopyIcon, DownloadIcon, SendIcon, Trash2Icon } from "lucide-react";

export default function MenuDaFatura() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid w-full max-w-xs gap-1 rounded-lg border border-dashed p-4 text-sm">
        <span className="font-medium">Fatura 2025-0318</span>
        <span className="text-muted-foreground">
          Clique com o botão direito, ou toque e segure, para ver as ações.
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem>
          <DownloadIcon aria-hidden />
          Baixar PDF
        </ContextMenuItem>
        <ContextMenuItem>
          <SendIcon aria-hidden />
          Reenviar ao cliente
        </ContextMenuItem>
        <ContextMenuItem>
          <CopyIcon aria-hidden />
          Duplicar
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon aria-hidden />
          Excluir
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
`})},{title:`Command`,text:"Uma lista com busca que filtra enquanto se digita, embutida na tela; o `CommandDialog` a abre num diálogo. A [CommandPalette](/componentes/command-palette) recebe as ações e abre pelo atalho.",api:[`Command`,`CommandInput`,`CommandList`,`CommandGroup`,`CommandItem`,`CommandDialog`],example:e(`sobreposicao-busca-de-produtos`,{"busca-de-produtos.tsx":`import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@geminexus/reactify/primitives";
import { PackageIcon, UserIcon } from "lucide-react";

const produtos = ["Caderno espiral A4", "Caneta gel azul", "Grampeador de mesa", "Pasta catálogo"];
const clientes = ["Papelaria Modelo", "Mercado Bom Preço"];

export default function BuscaDeProdutos() {
  return (
    <Command className="w-full max-w-sm border">
      <CommandInput placeholder="Buscar produto ou cliente" />
      <CommandList>
        <CommandEmpty>Nada encontrado.</CommandEmpty>
        <CommandGroup heading="Produtos">
          {produtos.map((produto) => (
            <CommandItem key={produto}>
              <PackageIcon aria-hidden />
              {produto}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Clientes">
          {clientes.map((cliente) => (
            <CommandItem key={cliente}>
              <UserIcon aria-hidden />
              {cliente}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
`})}]});export{n as default};