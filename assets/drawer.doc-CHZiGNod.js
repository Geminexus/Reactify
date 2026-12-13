import{t as e}from"./app-bar-D-Oq2ciy.js";import{t}from"./app-shell-Crn_HLAr.js";import{t as n}from"./button-BxEbUFJd.js";import{t as r}from"./drawer-Isml_0QY.js";import{Ut as i}from"./i18n-ZHmQ7Wpb.js";import{r as a}from"./app-shell-context-BTqnA2SK.js";import{t as o}from"./createLucideIcon-y-9L3enc.js";import{r as s,t as c}from"./define-D4OSswxm.js";import{n as l}from"./page-title-as-text-BRxG28HH.js";import{a as u,i as d,n as f,o as p,r as m,t as h}from"./loja-ZzDnEAZc.js";import{On as g}from"./base-ui-BfAuwm1M.js";var _={name:`panel-right`,size:24,node:[[`rect`,{width:`18`,height:`18`,x:`3`,y:`3`,rx:`2`,key:`afitv7`}],[`path`,{d:`M15 3v18`,key:`14nvp0`}]]};_.node;var v=o(_),y=`import { AppShell, Drawer } from "@geminexus/reactify";

import { AppDeExemplo, Marca, Tela, navegacao } from "./loja";

export default function FundoDoPainel() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          start={<Drawer header={<Marca />} />}
          end={
            <Drawer
              location="end"
              label="Detalhes do pedido"
              header={<span className="text-title">Pedido 1042</span>}
              // Atrás do painel inteiro, parado enquanto o conteúdo rola.
              background={
                <div className="h-full bg-linear-to-b from-primary/35 via-primary/10 to-transparent" />
              }
            >
              <div className="flex flex-col gap-2 px-3 pb-6 text-body">
                <span>Cliente: Marina Alves</span>
                <span className="text-muted-foreground">3 itens · R$ 418,90</span>
              </div>
            </Drawer>
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,b=`import { AppBar, AppShell, Button, Drawer } from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function FundoSoNoConteudo() {
  const [aberta, setAberta] = useState(false);
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            <AppBar
              actions={
                <>
                  <Button variant="tonal" onClick={() => setAberta(true)}>
                    Detalhes do pedido
                  </Button>
                  <AcoesDaBarra />
                </>
              }
            />
          }
          start={<Drawer header={<Marca />} footer={<Conta />} />}
          end={
            <Drawer
              location="end"
              mode="temporary"
              // O fundo cobre só o conteúdo: o menu da esquerda fica nítido e
              // clicável, e o clique nele fecha os detalhes.
              backdrop="content"
              open={aberta}
              onOpenChange={setAberta}
              label="Detalhes do pedido"
              header={<span className="text-title">Pedido 1042</span>}
            >
              <div className="flex flex-col gap-2 px-4 pb-6 text-body">
                <span>Cliente: Marina Alves</span>
                <span className="text-muted-foreground">3 itens · R$ 418,90</span>
              </div>
            </Drawer>
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,x=`import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com \`submenu\`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; \`compacta\` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o \`KitProvider\` marca o item ativo pelo
 * \`currentPath\`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um \`linkRenderer\` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* \`basis-44\`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
`,S=`import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function ModoPorBreakpoint() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar menuButton="always" actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              // Temporária no celular, rail no tablet e permanente a partir de 1280px.
              mode={{ base: "temporary", md: "rail", xl: "permanent" }}
              header={({ collapsed }) => <Marca compacta={collapsed} />}
              footer={({ collapsed }) => <Conta compacta={collapsed} />}
            />
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,C=`import { NavIconBadge } from "@geminexus/reactify";
import { PackageIcon, TruckIcon } from "lucide-react";

const itens = [
  { label: "Pedidos", icon: <PackageIcon aria-hidden />, badge: 3 },
  { label: "Entregas", icon: <TruckIcon aria-hidden />, badge: 12 },
  // Sem ícone: a inicial do rótulo ocupa o lugar dele.
  { label: "Centro", icon: undefined, badge: undefined },
];

export default function IconeComSelo() {
  return (
    <ul className="m-0 flex list-none flex-wrap justify-center gap-6 p-0">
      {itens.map((item) => (
        <li key={item.label} className="flex flex-col items-center gap-2">
          <span className="flex size-11 items-center justify-center rounded-sm bg-sidebar text-foreground">
            <NavIconBadge icon={item.icon} label={item.label} badge={item.badge} />
          </span>
          <span className="text-meta text-muted-foreground">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
`,w=`import { NavItemLabel, useKit } from "@geminexus/reactify";
import { ClipboardCheckIcon } from "lucide-react";

const aprovacoes = 4;

export default function RotuloComContagem() {
  const { messages } = useKit();
  return (
    <div className="flex flex-col items-center gap-3">
      {/* Um item próprio, fora da NavList: o número aparece, e o nome acessível o inclui. */}
      <button
        type="button"
        className="flex h-11 w-56 items-center gap-3 rounded-sm bg-sidebar-accent px-3 text-start text-ui font-semibold text-foreground focus-visible:focus-outline-inset"
      >
        <ClipboardCheckIcon aria-hidden className="size-4 shrink-0" />
        <NavItemLabel
          label="Aprovações"
          badge={aprovacoes}
          className="min-w-0 flex-1 break-words"
        />
        <span
          aria-hidden
          className="rounded-full bg-muted px-1.5 text-meta tabular-nums text-foreground"
        >
          {aprovacoes}
        </span>
      </button>
      <p className="m-0 text-meta text-muted-foreground">
        Nome acessível:{" "}
        <code className="font-mono">{messages.navItemWithCount("Aprovações", aprovacoes)}</code>
      </p>
    </div>
  );
}
`,T=`import { NavList, type NavConfig } from "@geminexus/reactify";
import { BoxesIcon, FileTextIcon, PackageIcon, TruckIcon, UsersIcon } from "lucide-react";

import { AppDeExemplo } from "./loja";

const navegacao: NavConfig = [
  {
    id: "vendas",
    label: "Vendas",
    items: [
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
      },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    id: "logistica",
    label: "Logística",
    items: [
      {
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: abre dentro do grupo, com um fio que liga os links a ele.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        href: "/estoque",
        disabled: "O inventário de dezembro está em andamento.",
      },
    ],
  },
];

export default function ListaDeNavegacao() {
  return (
    <AppDeExemplo inicial="/entregas/transportadoras/contratos">
      {() => (
        // A mesma navegação da Drawer, num painel próprio: o ativo sai do \`currentPath\`.
        <div className="w-64 rounded-lg border border-border bg-sidebar p-2">
          <NavList nav={navegacao} label="Navegação da loja" />
        </div>
      )}
    </AppDeExemplo>
  );
}
`,E=`import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function RailComFlyout() {
  return (
    <AppDeExemplo inicial="/estoque/inventario/divergencias">
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              mode="rail"
              // O grupo abre ao lado; o grupo de dentro (Inventário, Transportadoras)
              // abre outro submenu, pela seta para a direita ou pelo hover.
              submenu="flyout"
              header={({ collapsed }) => <Marca compacta={collapsed} />}
              footer={({ collapsed }) => <Conta compacta={collapsed} />}
            />
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,D=`import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function RailComMarca() {
  return (
    <AppDeExemplo inicial="/clientes">
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              mode="rail"
              // Recolhido, a marca vira o símbolo e o pé mostra só as iniciais.
              header={({ collapsed }) => <Marca compacta={collapsed} />}
              footer={({ collapsed }) => <Conta compacta={collapsed} />}
            />
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,O=g();function k(){let e=a();return(0,O.jsx)(n,{variant:`text`,size:`icon`,"aria-label":`Navegação`,"aria-expanded":e?.endOpen??!1,onClick:()=>e?.setEndOpen(!e.endOpen),children:(0,O.jsx)(v,{"aria-hidden":!0})})}function A({location:n=`start`,...a}){let o=(0,O.jsx)(r,{...a,location:n,nav:p,header:({collapsed:e})=>(0,O.jsx)(d,{compacta:e}),footer:({collapsed:e})=>(0,O.jsx)(m,{compacta:e})});return(0,O.jsx)(f,{children:r=>(0,O.jsx)(t,{nav:p,appBar:(0,O.jsx)(e,{menuButton:n===`start`?`always`:`mobile`,actions:(0,O.jsx)(h,{}),endButton:n===`end`?(0,O.jsx)(k,{}):void 0}),start:n===`start`?o:void 0,end:n===`end`?o:void 0,children:(0,O.jsx)(i,{value:l,children:(0,O.jsx)(u,{caminho:r})})},`${String(a.mode)}-${n}-${String(a.defaultOpen)}`)})}var j=c({name:`Drawer`,slug:`drawer`,category:`casca`,summary:`O painel lateral da casca: permanente, rail ou temporário, com a navegação por config ou um conteúdo livre.`,thumbnail:(0,O.jsx)(r,{className:`h-[28rem] rounded-lg border border-sidebar-border`,nav:p,activeId:`pedidos`,header:(0,O.jsx)(d,{}),footer:(0,O.jsx)(m,{})}),thumbnailScale:.29,usage:{component:A,layout:`app`,codeProps:{nav:`navegacao`,header:`({ collapsed }) => <Marca compacta={collapsed} />`,footer:`({ collapsed }) => <Conta compacta={collapsed} />`},controls:[{prop:`mode`,kind:`segment`,options:[`permanent`,`rail`,`temporary`],initial:`rail`},{prop:`location`,kind:`segment`,options:[`start`,`end`]},{prop:`submenu`,kind:`segment`,options:[`accordion`,`flyout`]},{prop:`defaultOpen`,kind:`switch`}]},api:[`Drawer`,`NavList`,`NavItemLabel`,`NavIconBadge`],members:[{name:`NavList`,text:"A lista que a `Drawer` desenha, para pôr a mesma navegação noutro painel: seções com rótulo, grupos em acordeão ou flyout, contagem, item desabilitado com o motivo (focável, dito na dica e na descrição acessível), ação em qualquer nível (`onSelect`, `badge`, `disabled`), `itemProps` com eventos e `data-*` por item (preload) e o ativo pela rota. O `label` aceita `ReactNode`, com `textValue` para o nome acessível.",example:s(`drawer-nav-list`,{"nav-list.tsx":T,"loja.tsx":x})},{name:`NavItemLabel`,text:`O rótulo de um item próprio com a contagem: o número aparece, e o leitor de tela ouve o nome inteiro.`,example:s(`drawer-nav-item-label`,{"nav-item-label.tsx":w})},{name:`NavIconBadge`,text:"O ícone com o selo da contagem no canto, como no rail e na `BottomNav`. Sem ícone, a inicial do rótulo ocupa o lugar.",example:s(`drawer-nav-icon-badge`,{"nav-icon-badge.tsx":C})}],guide:{props:[{title:`Modo por breakpoint`,text:'`mode` aceita um valor por breakpoint. Com `{ base: "temporary", md: "rail", xl: "permanent" }`, abaixo de 768px (`md`) a drawer é temporária e abre pelo menu; de 768px a 1279px é o rail, que expande no hover e no foco; a partir de 1280px (`xl`), fica aberta. Troque a largura do exemplo.',example:s(`drawer-modo-por-breakpoint`,{"modo-por-breakpoint.tsx":S,"loja.tsx":x},`app`)},{title:`Fundo da temporária`,text:"`backdrop` escolhe o fundo da temporária. `screen` (o padrão) escurece e desfoca a tela toda. `content` cobre só o conteúdo: o menu permanente (ou o rail) do `AppShell` fica nítido por cima e continua clicável, e o clique nele fecha a drawer, como um clique fora; o foco segue preso no painel. `none` não desenha fundo nem prende o foco. Vale também pelo `KitDefaults` (`Drawer.backdrop`).",example:s(`drawer-fundo-so-no-conteudo`,{"fundo-so-no-conteudo.tsx":b,"loja.tsx":x},`app`)},{title:`Fundo do painel`,text:"`background` desenha atrás do painel inteiro, do header ao fim, na permanente e na temporária: fica parado enquanto o conteúdo rola e não recebe toque. A camada é a parte `background`; posicione o conteúdo dentro dela (um degradê de altura toda, uma capa borrada no topo). O rail não desenha fundo.",example:s(`drawer-fundo-do-painel`,{"fundo-do-painel.tsx":y,"loja.tsx":x},`app`)},{title:`Rail com marca e iniciais`,text:"`header` e `footer` recebem `{ collapsed }`: recolhido, a marca vira o símbolo e o pé mostra só as iniciais. O item sem ícone (as lojas) mostra a inicial do rótulo. Passe o mouse ou o foco para expandir.",example:s(`drawer-rail-com-marca`,{"rail-com-marca.tsx":D,"loja.tsx":x},`app`)},{title:`Submenus em três níveis`,text:'Um grupo aceita, entre os filhos, outro grupo de links (`NavChildGroup`): o terceiro nível. Com `submenu="flyout"`, ele abre outro menu ao lado; no acordeão, abre embaixo. O caminho até a página aberta fica marcado nos dois. No rail, o ponteiro no submenu mantém o painel aberto, e sair dos dois o recolhe.',example:s(`drawer-rail-com-flyout`,{"rail-com-flyout.tsx":E,"loja.tsx":x},`app`)}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:`Percorre os itens; no rail, o foco expande o painel como o hover.`},{keys:[`Enter`,`Espaço`],action:`Abre ou fecha o grupo; no flyout, abre o submenu.`},{keys:[`→`,`←`],action:`No flyout, abrem e fecham o submenu do terceiro nível.`},{keys:[`Esc`],action:`Fecha um nível do flyout (ou a drawer temporária) e devolve o foco ao item que o abriu.`}],notes:["Permanente e rail são `aside` com o nome de `label`; a temporária é um diálogo.",'O item ativo traz `aria-current="page"`; a contagem entra no nome (“Pedidos, 3 pendentes”).',`No rail recolhido, o rótulo vira o nome do link e uma dica no hover e no foco.`,'O botão do rail alterna o nome entre "Fixar menu" e "Soltar menu"; fixado, ele leva `data-pinned`.','Com `backdrop="content"`, o foco continua preso no painel, mas o menu da esquerda recebe o clique; com `backdrop="none"`, a temporária não é modal (o resto da página segue usável).']},related:[`AppShell`,`BottomNav`,`AppBar`],whenToUse:"Use dentro do **AppShell**, em `start` (a navegação) ou `end` (detalhes, filtros).\n\n- Para um painel de detalhe que abre e fecha numa tela só, prefira o **Dialog**.\n- Para a navegação do celular, some a **BottomNav**."});export{j as default};