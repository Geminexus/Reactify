import{r as e}from"./define-BPsh7KBR.js";import{t}from"./primitive-family-DSvpAPrf.js";var n=t({name:`Navegação`,slug:`navegacao`,summary:`Trilha, paginação, abas e barra lateral montadas por partes. No uso comum, prefira as peças do kit, que recebem a lista e marcam o ativo pela rota: [Breadcrumbs](/componentes/breadcrumbs), [Pagination](/componentes/pagination), [Tabs](/componentes/tabs) e [AppShell](/componentes/app-shell).`,sections:[{title:`Breadcrumb`,text:"A trilha até a página atual. O último nível é o `BreadcrumbPage`, sem link; o `BreadcrumbSeparator` fica entre os itens.",api:[`Breadcrumb`,`BreadcrumbList`,`BreadcrumbItem`,`BreadcrumbLink`,`BreadcrumbPage`,`BreadcrumbSeparator`],example:e(`navegacao-pasta-do-catalogo`,{"pasta-do-catalogo.tsx":`import { Fragment, useState, type MouseEvent } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from "@geminexus/reactify/primitives";

const trilha = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo/escritorio", label: "Escritório" },
  { href: "/catalogo/escritorio/papelaria", label: "Papelaria" },
  { href: "/catalogo/escritorio/papelaria/cadernos", label: "Cadernos" },
];

export default function PastaDoCatalogo() {
  const [nivel, setNivel] = useState(trilha.length - 1);

  // No app, o \`href\` leva à rota; aqui o clique só volta o nível da trilha.
  const irPara = (indice: number) => (event: MouseEvent) => {
    event.preventDefault();
    setNivel(indice);
  };

  return (
    <div className="grid justify-items-start gap-3">
      <Breadcrumb>
        <BreadcrumbList>
          {trilha.slice(0, nivel + 1).map((item, indice) => (
            <Fragment key={item.href}>
              {indice > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {indice === nivel ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href={item.href} onClick={irPara(indice)}>
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      {nivel < trilha.length - 1 && (
        <Button
          variant="link"
          size="sm"
          className="px-0"
          onClick={() => setNivel(trilha.length - 1)}
        >
          Voltar para Cadernos
        </Button>
      )}
    </div>
  );
}
`})},{title:`Pagination`,text:"A paginação em links: quais páginas aparecem é o app que decide. `isActive` marca a atual.",api:[`Pagination`,`PaginationContent`,`PaginationItem`,`PaginationLink`,`PaginationPrevious`,`PaginationNext`,`PaginationEllipsis`],example:e(`navegacao-lista-de-pedidos`,{"lista-de-pedidos.tsx":`import { useState, type MouseEvent } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@geminexus/reactify/primitives";

const totalDePaginas = 12;

// As páginas à vista: a primeira, a última e as vizinhas da atual; \`null\` é o salto.
function paginasVisiveis(atual: number): (number | null)[] {
  const paginas = new Set([1, atual - 1, atual, atual + 1, totalDePaginas]);
  const ordenadas = [...paginas]
    .filter((pagina) => pagina >= 1 && pagina <= totalDePaginas)
    .sort((a, b) => a - b);
  return ordenadas.flatMap((pagina, indice) =>
    indice > 0 && pagina - ordenadas[indice - 1] > 1 ? [null, pagina] : [pagina],
  );
}

export default function ListaDePedidos() {
  const [atual, setAtual] = useState(5);

  // No app, o \`href\` leva à rota da página; aqui o clique só troca o estado.
  const irPara = (pagina: number) => (event: MouseEvent) => {
    event.preventDefault();
    setAtual(Math.min(Math.max(pagina, 1), totalDePaginas));
  };

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={\`?pagina=\${atual - 1}\`}
            aria-disabled={atual === 1}
            onClick={irPara(atual - 1)}
          />
        </PaginationItem>
        {paginasVisiveis(atual).map((pagina, indice) => (
          <PaginationItem key={pagina ?? \`salto-\${indice}\`}>
            {pagina === null ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href={\`?pagina=\${pagina}\`}
                isActive={pagina === atual}
                className="tabular-nums"
                onClick={irPara(pagina)}
              >
                {pagina}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={\`?pagina=\${atual + 1}\`}
            aria-disabled={atual === totalDePaginas}
            onClick={irPara(atual + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
`})},{title:`Tabs`,text:'Abas com o indicador que desliza. O `TabsList` tem o trilho segmentado (`default`), o fio (`variant="line"`) e a pílula (`pill`).',api:[`Tabs`,`TabsList`,`TabsTrigger`,`TabsContent`],example:e(`navegacao-faturas`,{"faturas.tsx":`import { Tabs, TabsContent, TabsList, TabsTrigger } from "@geminexus/reactify/primitives";

const abas = [
  { value: "em-aberto", label: "Em aberto", texto: "14 faturas em aberto, 4 vencem esta semana." },
  { value: "vencidas", label: "Vencidas", texto: "3 faturas vencidas somam R$ 1.870,00." },
  { value: "pagas", label: "Pagas", texto: "52 faturas pagas no mês." },
];

export default function AbasDeFaturas() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <Tabs defaultValue="em-aberto">
        <TabsList>
          {abas.map((aba) => (
            <TabsTrigger key={aba.value} value={aba.value}>
              {aba.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {abas.map((aba) => (
          <TabsContent key={aba.value} value={aba.value} className="text-sm">
            {aba.texto}
          </TabsContent>
        ))}
      </Tabs>
      <Tabs defaultValue="vencidas">
        <TabsList variant="line">
          {abas.map((aba) => (
            <TabsTrigger key={aba.value} value={aba.value}>
              {aba.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {abas.map((aba) => (
          <TabsContent key={aba.value} value={aba.value} className="text-sm">
            {aba.texto}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
`})},{title:`Sidebar`,text:'A barra lateral recolhível de uma casca própria, com o estado no `SidebarProvider`. Com `collapsible="icon"`, recolhe aos ícones; no celular (abaixo do breakpoint `md`, por padrão), vira gaveta aberta pelo `SidebarTrigger`.',api:[`SidebarProvider`,`Sidebar`,`SidebarTrigger`,`SidebarInset`,`SidebarMenu`,`SidebarMenuButton`,`SidebarMenuBadge`],example:e(`navegacao-painel-da-loja`,{"painel-da-loja.tsx":`import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@geminexus/reactify/primitives";
import {
  BoxesIcon,
  PackageIcon,
  ReceiptIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";

const secoes = [
  {
    id: "pedidos",
    label: "Pedidos",
    icon: <ShoppingCartIcon aria-hidden />,
    badge: 12,
    recentes: [
      "Pedido 1042 · Papelaria Modelo",
      "Pedido 1041 · Mercado Bom Preço",
      "Pedido 1040 · Gráfica Ponto",
    ],
  },
  {
    id: "clientes",
    label: "Clientes",
    icon: <UsersIcon aria-hidden />,
    recentes: ["Papelaria Modelo", "Mercado Bom Preço", "Gráfica Ponto"],
  },
  {
    id: "produtos",
    label: "Produtos",
    icon: <PackageIcon aria-hidden />,
    recentes: ["Caderno espiral A4", "Caneta gel azul", "Grampeador de mesa"],
  },
  {
    id: "estoque",
    label: "Estoque",
    icon: <BoxesIcon aria-hidden />,
    recentes: ["Depósito Centro · 1.284 itens", "Depósito Contagem · 612 itens"],
  },
  {
    id: "faturas",
    label: "Faturas",
    icon: <ReceiptIcon aria-hidden />,
    badge: 3,
    recentes: [
      "Fatura 2025-0318 · vencida",
      "Fatura 2025-0317 · vencida",
      "Fatura 2025-0311 · vencida",
    ],
  },
];

export default function PainelDaLoja() {
  const [ativa, setAtiva] = useState("pedidos");
  const atual = secoes.find((secao) => secao.id === ativa) ?? secoes[0];

  return (
    <SidebarProvider>
      {/* \`collapsible="icon"\` recolhe a barra aos ícones; no celular, ela vira gaveta. */}
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <span className="px-2 py-1 text-sm font-semibold group-data-[collapsible=icon]:hidden">
            Papelaria Modelo
          </span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Operação</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {secoes.map((secao) => (
                  <SidebarMenuItem key={secao.id}>
                    {/* No app, \`render={<a href="/pedidos" />}\` e o ativo pela rota. */}
                    <SidebarMenuButton
                      isActive={secao.id === ativa}
                      tooltip={secao.label}
                      onClick={() => setAtiva(secao.id)}
                    >
                      {secao.icon}
                      <span>{secao.label}</span>
                    </SidebarMenuButton>
                    {secao.badge !== undefined && (
                      <SidebarMenuBadge>{secao.badge}</SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Configurações">
                <SettingsIcon aria-hidden />
                <span>Configurações</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <h2 className="text-sm font-medium">{atual.label}</h2>
        </header>
        <div className="grid gap-3 p-4">
          <p className="text-sm text-muted-foreground">
            {atual.badge ? \`\${atual.badge} itens pedem atenção.\` : "Nada pendente nesta seção."}
          </p>
          <ul className="divide-y rounded-lg border text-sm">
            {atual.recentes.map((registro) => (
              <li key={registro} className="px-3 py-2">
                {registro}
              </li>
            ))}
          </ul>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
`},{layout:`app`,height:`content`})}]});export{n as default};