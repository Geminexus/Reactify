import { useState } from "react";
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
      {/* `collapsible="icon"` recolhe a barra aos ícones; no celular, ela vira gaveta. */}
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
                    {/* No app, `render={<a href="/pedidos" />}` e o ativo pela rota. */}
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
            {atual.badge ? `${atual.badge} itens pedem atenção.` : "Nada pendente nesta seção."}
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
