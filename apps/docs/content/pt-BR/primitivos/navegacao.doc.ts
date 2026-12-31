import { exampleRef } from "../../../app/doc/define";
import { definePrimitiveFamily } from "../../../app/doc/primitive-family";
import faturas from "../../../examples/navegacao/faturas.example.tsx?raw";
import menuDoSite from "../../../examples/navegacao/menu-do-site.example.tsx?raw";
import listaDePedidos from "../../../examples/navegacao/lista-de-pedidos.example.tsx?raw";
import painelDaLoja from "../../../examples/navegacao/painel-da-loja.example.tsx?raw";
import pastaDoCatalogo from "../../../examples/navegacao/pasta-do-catalogo.example.tsx?raw";

export default definePrimitiveFamily({
  name: "Navegação",
  slug: "navegacao",
  summary:
    "Trilha, paginação, abas e barra lateral montadas por partes. No uso comum, prefira as peças do kit, que recebem a lista e marcam o ativo pela rota: [Breadcrumbs](/componentes/breadcrumbs), [Pagination](/componentes/pagination), [Tabs](/componentes/tabs) e [AppShell](/componentes/app-shell).",
  sections: [
    {
      title: "Breadcrumb",
      text: "A trilha até a página atual. O último nível é o `BreadcrumbPage`, sem link; o `BreadcrumbSeparator` fica entre os itens.",
      api: [
        "Breadcrumb",
        "BreadcrumbList",
        "BreadcrumbItem",
        "BreadcrumbLink",
        "BreadcrumbPage",
        "BreadcrumbSeparator",
      ],
      example: exampleRef("navegacao-pasta-do-catalogo", {
        "pasta-do-catalogo.tsx": pastaDoCatalogo,
      }),
    },
    {
      title: "Pagination",
      text: "A paginação em links: quais páginas aparecem é o app que decide. `isActive` marca a atual.",
      api: [
        "Pagination",
        "PaginationContent",
        "PaginationItem",
        "PaginationLink",
        "PaginationPrevious",
        "PaginationNext",
        "PaginationEllipsis",
      ],
      example: exampleRef("navegacao-lista-de-pedidos", {
        "lista-de-pedidos.tsx": listaDePedidos,
      }),
    },
    {
      title: "NavigationMenu",
      text: 'O menu de site em que o item abre um painel de links. O gatilho é um botão que expande (não um menu de ações) e um painel só serve a todos os itens: passar de um item ao outro move e redimensiona o painel aberto. Ponha o `NavigationMenuPositioner` dentro da raiz, depois da lista. Para receber os itens por dados e marcar o ativo pela rota, use a [AppBar](/componentes/app-bar) com um grupo `layout: "panel"`.',
      api: [
        "NavigationMenu",
        "NavigationMenuList",
        "NavigationMenuItem",
        "NavigationMenuTrigger",
        "NavigationMenuContent",
        "NavigationMenuLink",
        "NavigationMenuPositioner",
      ],
      example: exampleRef("navegacao-menu-do-site", { "menu-do-site.tsx": menuDoSite }),
    },
    {
      title: "Tabs",
      text: 'Abas com o indicador que desliza. O `TabsList` tem o trilho segmentado (`default`), o fio (`variant="line"`) e a pílula (`pill`).',
      api: ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
      example: exampleRef("navegacao-faturas", { "faturas.tsx": faturas }),
    },
    {
      title: "Sidebar",
      text: 'A barra lateral recolhível de uma casca própria, com o estado no `SidebarProvider`. Com `collapsible="icon"`, recolhe aos ícones; no celular (abaixo do breakpoint `md`, por padrão), vira gaveta aberta pelo `SidebarTrigger`.',
      api: [
        "SidebarProvider",
        "Sidebar",
        "SidebarTrigger",
        "SidebarInset",
        "SidebarMenu",
        "SidebarMenuButton",
        "SidebarMenuBadge",
      ],
      example: exampleRef(
        "navegacao-painel-da-loja",
        { "painel-da-loja.tsx": painelDaLoja },
        { layout: "app", height: "content" },
      ),
    },
  ],
});
