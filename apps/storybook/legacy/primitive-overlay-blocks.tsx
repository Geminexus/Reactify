import type { MouseEvent } from "react";
import { InfoIcon } from "lucide-react";

import { PrimitiveCell, PrimitiveGallery } from "./primitive-cell";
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
} from "@geminexus/reactify/primitives/alert-dialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@geminexus/reactify/primitives/breadcrumb";
import { Button } from "@geminexus/reactify/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@geminexus/reactify/primitives/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@geminexus/reactify/primitives/drawer";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@geminexus/reactify/primitives/pagination";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@geminexus/reactify/primitives/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@geminexus/reactify/primitives/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@geminexus/reactify/primitives/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@geminexus/reactify/primitives/tooltip";

// Na vitrine os links não saem da página.
const stay = (event: MouseEvent) => event.preventDefault();

/** Camadas sobre a página: diálogos, painéis, popover e tooltip. */
export function PrimitiveOverlays() {
  return (
    <PrimitiveGallery>
      <PrimitiveCell name="dialog">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Editar cliente</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar cliente</DialogTitle>
              <DialogDescription>Papelaria Modelo, desde 2021.</DialogDescription>
            </DialogHeader>
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
      </PrimitiveCell>
      <PrimitiveCell name="alert-dialog">
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="outline" />}>
            Cancelar pedido
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancelar o pedido 1042?</AlertDialogTitle>
              <AlertDialogDescription>O cliente recebe um aviso por e-mail.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Voltar</AlertDialogCancel>
              <AlertDialogAction color="destructive">Cancelar pedido</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PrimitiveCell>
      <PrimitiveCell name="sheet">
        <Sheet>
          <SheetTrigger render={<Button variant="outline" />}>Filtros</SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
              <SheetDescription>Faturas por vencimento e situação.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </PrimitiveCell>
      <PrimitiveCell name="drawer">
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>Resumo do pedido</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Pedido 1042</DrawerTitle>
              <DrawerDescription>
                3 itens · R$ 284,40. Arraste para baixo para fechar.
              </DrawerDescription>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>
      </PrimitiveCell>
      <PrimitiveCell name="popover">
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>Prazo de entrega</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>3 dias úteis</PopoverTitle>
              <PopoverDescription>
                Contados a partir da confirmação do pagamento.
              </PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      </PrimitiveCell>
      <PrimitiveCell name="tooltip">
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="ghost" size="icon" aria-label="Sobre o frete" />}
          >
            <InfoIcon aria-hidden />
          </TooltipTrigger>
          <TooltipContent>Frete grátis acima de R$ 200,00</TooltipContent>
        </Tooltip>
      </PrimitiveCell>
    </PrimitiveGallery>
  );
}

/** Navegação: abas, trilha e paginação montadas por partes. */
export function PrimitiveNavigation() {
  return (
    <PrimitiveGallery>
      <PrimitiveCell name="tabs">
        <Tabs defaultValue="open" className="w-full">
          <TabsList>
            <TabsTrigger value="open">Em aberto</TabsTrigger>
            <TabsTrigger value="paid">Pagas</TabsTrigger>
          </TabsList>
          <TabsContent value="open">4 faturas vencem esta semana.</TabsContent>
          <TabsContent value="paid">12 faturas pagas no mês.</TabsContent>
        </Tabs>
      </PrimitiveCell>
      <PrimitiveCell name="breadcrumb">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#clientes" onClick={stay}>
                Clientes
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Papelaria Modelo</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PrimitiveCell>
      <PrimitiveCell name="pagination">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#pagina-1" onClick={stay} />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#pagina-1" onClick={stay}>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#pagina-2" onClick={stay} isActive>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#pagina-3" onClick={stay} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </PrimitiveCell>
    </PrimitiveGallery>
  );
}
