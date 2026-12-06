import { exampleRef } from "../../../app/doc/define";
import { definePrimitiveFamily } from "../../../app/doc/primitive-family";
import buscaDeProdutos from "../../../examples/sobreposicao/busca-de-produtos.example.tsx?raw";
import cancelarPedido from "../../../examples/sobreposicao/cancelar-pedido.example.tsx?raw";
import editarCliente from "../../../examples/sobreposicao/editar-cliente.example.tsx?raw";
import fatura from "../../../examples/sobreposicao/fatura.example.tsx?raw";
import filtros from "../../../examples/sobreposicao/filtros.example.tsx?raw";
import frete from "../../../examples/sobreposicao/frete.example.tsx?raw";
import ordenarProdutos from "../../../examples/sobreposicao/ordenar-produtos.example.tsx?raw";
import prazoDeEntrega from "../../../examples/sobreposicao/prazo-de-entrega.example.tsx?raw";
import resumoDoPedido from "../../../examples/sobreposicao/resumo-do-pedido.example.tsx?raw";

export default definePrimitiveFamily({
  name: "Sobreposição",
  slug: "sobreposicao",
  summary:
    "As camadas sobre a página, por partes e sobre o Base UI: diálogos, painéis, menus e dicas, cada uma num portal. No uso comum, prefira o [Dialog](/componentes/dialog), o [Popover](/componentes/popover) e o [Tooltip](/componentes/tooltip) do kit.",
  sections: [
    {
      title: "Dialog",
      text: "O diálogo modal montado por partes. O `DialogClose` com `render` vira qualquer botão que fecha.",
      api: ["Dialog", "DialogTrigger", "DialogContent", "DialogFooter", "DialogClose"],
      example: exampleRef("sobreposicao-editar-cliente", { "editar-cliente.tsx": editarCliente }),
    },
    {
      title: "AlertDialog",
      text: "Pede uma decisão e não fecha com clique fora. A ação não fecha sozinha: o app fecha depois de concluir.",
      api: [
        "AlertDialog",
        "AlertDialogTrigger",
        "AlertDialogContent",
        "AlertDialogAction",
        "AlertDialogCancel",
      ],
      example: exampleRef("sobreposicao-cancelar-pedido", {
        "cancelar-pedido.tsx": cancelarPedido,
      }),
    },
    {
      title: "Sheet",
      text: "Um painel que desliza de uma borda (`side`), para filtros ou o detalhe de um registro.",
      api: ["Sheet", "SheetTrigger", "SheetContent", "SheetClose"],
      example: exampleRef("sobreposicao-filtros", { "filtros.tsx": filtros }),
    },
    {
      title: "Drawer",
      text: "Uma gaveta que segue o dedo e fecha ao arrastar; `showSwipeHandle` mostra a alça. O [Dialog do kit](/componentes/dialog) já vira gaveta no celular.",
      api: ["Drawer", "DrawerTrigger", "DrawerContent", "DrawerClose"],
      example: exampleRef("sobreposicao-resumo-do-pedido", {
        "resumo-do-pedido.tsx": resumoDoPedido,
      }),
    },
    {
      title: "Popover",
      text: "Um balão preso ao gatilho, que abre no clique e aceita conteúdo com foco.",
      api: ["Popover", "PopoverTrigger", "PopoverContent"],
      example: exampleRef("sobreposicao-prazo-de-entrega", {
        "prazo-de-entrega.tsx": prazoDeEntrega,
      }),
    },
    {
      title: "Tooltip",
      text: "Uma dica curta no mouse e no foco. Botão só de ícone leva `aria-label`: a dica não substitui o nome.",
      api: ["Tooltip", "TooltipTrigger", "TooltipContent", "TooltipProvider"],
      example: exampleRef("sobreposicao-frete", { "frete.tsx": frete }),
    },
    {
      title: "DropdownMenu",
      text: "Um menu de escolha no clique, com grupos, itens de rádio e de caixa e submenus.",
      api: [
        "DropdownMenu",
        "DropdownMenuTrigger",
        "DropdownMenuContent",
        "DropdownMenuItem",
        "DropdownMenuRadioGroup",
        "DropdownMenuCheckboxItem",
      ],
      example: exampleRef("sobreposicao-ordenar-produtos", {
        "ordenar-produtos.tsx": ordenarProdutos,
      }),
    },
    {
      title: "ContextMenu",
      text: "O menu do clique direito ou do toque longo numa área, com os itens do `DropdownMenu`.",
      api: ["ContextMenu", "ContextMenuTrigger", "ContextMenuContent", "ContextMenuItem"],
      example: exampleRef("sobreposicao-fatura", { "fatura.tsx": fatura }),
    },
    {
      title: "Command",
      text: "Uma lista com busca que filtra enquanto se digita, embutida na tela; o `CommandDialog` a abre num diálogo. A [CommandPalette](/componentes/command-palette) recebe as ações e abre pelo atalho.",
      api: [
        "Command",
        "CommandInput",
        "CommandList",
        "CommandGroup",
        "CommandItem",
        "CommandDialog",
      ],
      example: exampleRef("sobreposicao-busca-de-produtos", {
        "busca-de-produtos.tsx": buscaDeProdutos,
      }),
    },
  ],
});
