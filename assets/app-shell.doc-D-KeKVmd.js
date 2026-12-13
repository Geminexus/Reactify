import{t as e}from"./app-bar-D-Oq2ciy.js";import{n as t,t as n}from"./app-shell-Crn_HLAr.js";import{t as r}from"./utils-DZFTGwh7.js";import{t as i}from"./drawer-Isml_0QY.js";import{Ut as a}from"./i18n-ZHmQ7Wpb.js";import{t as o}from"./page-DzoJGjrI.js";import{r as s,t as c}from"./define-D4OSswxm.js";import{n as l}from"./page-title-as-text-BRxG28HH.js";import{a as u,i as d,n as f,o as p,r as m,t as h}from"./loja-CHMUWzOF.js";import{On as g}from"./base-ui-BfAuwm1M.js";var _=`import { AppBar, AppShell, ButtonToggle, Drawer, type AppShellVariant } from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function Acabamento() {
  const [variant, setVariant] = useState<AppShellVariant>("inset");
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-2">
        <span aria-hidden className="text-ui font-semibold">
          Acabamento
        </span>
        <ButtonToggle
          label="Acabamento"
          density="compact"
          mandatory
          value={[variant]}
          onValueChange={([proximo]) => proximo && setVariant(proximo as AppShellVariant)}
          items={[
            { value: "flat", label: "flat" },
            { value: "inset", label: "inset" },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1">
        <AppDeExemplo inicial="/estoque">
          {(caminho) => (
            <AppShell
              variant={variant}
              nav={navegacao}
              appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
              start={<Drawer footer={<Conta />} />}
            >
              <Tela caminho={caminho} />
            </AppShell>
          )}
        </AppDeExemplo>
      </div>
    </div>
  );
}
`,v=`import { Alert, AppBar, AppShell, ButtonToggle, Drawer, useOnline } from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function Banner() {
  const online = useOnline();
  // O botão simula a queda; sem ele, \`useOnline()\` já acompanha a rede real.
  const [simulado, setSimulado] = useState(true);
  const semConexao = simulado || !online;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-2">
        <span aria-hidden className="text-ui font-semibold">
          Conexão
        </span>
        <ButtonToggle
          label="Conexão"
          density="compact"
          mandatory
          value={[simulado ? "off" : "on"]}
          onValueChange={([proximo]) => proximo && setSimulado(proximo === "off")}
          items={[
            { value: "on", label: "Online" },
            { value: "off", label: "Sem conexão" },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1">
        <AppDeExemplo inicial="/pedidos">
          {(caminho) => (
            <AppShell
              nav={navegacao}
              appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
              // O \`Alert\` anuncia o aviso; a caixa do banner some sem conteúdo.
              banner={
                semConexao ? (
                  <Alert
                    tone="warning"
                    density="compact"
                    rounded="none"
                    title="Você está sem conexão."
                  />
                ) : null
              }
              start={<Drawer footer={<Conta />} />}
            >
              <Tela caminho={caminho} />
            </AppShell>
          )}
        </AppDeExemplo>
      </div>
    </div>
  );
}
`,y=`import {
  AppBar,
  AppShell,
  BottomNav,
  ButtonToggle,
  Drawer,
  type KitBreakpoint,
} from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function Celular() {
  const [breakpoint, setBreakpoint] = useState<KitBreakpoint>("md");
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-2">
        <code aria-hidden className="font-mono text-meta font-semibold">
          mobileBreakpoint
        </code>
        <ButtonToggle
          label="mobileBreakpoint"
          density="compact"
          mandatory
          value={[breakpoint]}
          onValueChange={([proximo]) => proximo && setBreakpoint(proximo as KitBreakpoint)}
          items={(["md", "lg", "xl"] as const).map((value) => ({ value, label: value }))}
        />
      </div>
      <div className="min-h-0 flex-1">
        <AppDeExemplo inicial="/entregas">
          {(caminho) => (
            <AppShell
              mobileBreakpoint={breakpoint}
              nav={navegacao}
              appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
              start={<Drawer footer={<Conta />} />}
              // Só aparece abaixo do \`mobileBreakpoint\`, com os links \`mobile: true\`.
              mobileNav={<BottomNav />}
            >
              <Tela caminho={caminho} />
            </AppShell>
          )}
        </AppDeExemplo>
      </div>
    </div>
  );
}
`,b=`import {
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
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        href: "/entregas",
        mobile: true,
      },
      { id: "estoque", label: "Estoque", icon: <BoxesIcon aria-hidden />, href: "/estoque" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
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
`,x=`import {
  AppBar,
  AppShell,
  Button,
  Drawer,
  Page,
  useAppShell,
  useFormat,
} from "@geminexus/reactify";
import { useState } from "react";

import { pedidos, type PedidoDoCliente } from "./pedidos";
import { AcoesDaBarra, AppDeExemplo, Conta, Marca, navegacao } from "./loja";

function ListaDePedidos({
  selecionado,
  onSelecionar,
}: {
  selecionado: PedidoDoCliente;
  onSelecionar: (pedido: PedidoDoCliente) => void;
}) {
  const { formatNumber } = useFormat();
  const shell = useAppShell();
  return (
    <Page title="Pedidos" description="Escolha um pedido para ver o cliente.">
      <ul className="m-0 flex list-none flex-col divide-y divide-border overflow-hidden rounded-lg border border-border bg-card p-0">
        {pedidos.map((pedido) => (
          <li key={pedido.codigo}>
            <button
              type="button"
              aria-pressed={pedido.codigo === selecionado.codigo}
              onClick={() => {
                onSelecionar(pedido);
                // No celular a drawer \`end\` é temporária: o clique a abre.
                shell?.setEndOpen(true);
              }}
              className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-start hover:bg-muted focus-visible:focus-outline-inset aria-pressed:bg-accent"
            >
              <span className="font-mono text-meta">#{pedido.codigo}</span>
              <span className="min-w-32 flex-1 break-words text-body">{pedido.cliente.nome}</span>
              <span className="text-body tabular-nums">
                {formatNumber("currency", pedido.total)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Page>
  );
}

function Cliente({ pedido }: { pedido: PedidoDoCliente }) {
  const { formatNumber } = useFormat();
  const { cliente } = pedido;
  return (
    <div className="flex flex-col gap-4 px-3 py-2 text-ui">
      <div>
        <p className="m-0 text-body font-semibold">{cliente.nome}</p>
        <p className="m-0 text-meta text-muted-foreground">Cliente desde {cliente.desde}</p>
      </div>
      {/* Rótulo em cima do valor: na largura da drawer, o CNPJ cabe numa linha. */}
      <dl className="m-0 flex flex-col gap-3">
        <div>
          <dt className="text-meta text-muted-foreground">CNPJ</dt>
          <dd className="m-0 tabular-nums">{cliente.cnpj}</dd>
        </div>
        <div>
          <dt className="text-meta text-muted-foreground">Contato</dt>
          <dd className="m-0">{cliente.contato}</dd>
        </div>
        <div>
          <dt className="text-meta text-muted-foreground">Telefone</dt>
          <dd className="m-0 tabular-nums">{cliente.telefone}</dd>
        </div>
        <div>
          <dt className="text-meta text-muted-foreground">Crédito livre</dt>
          <dd className="m-0 tabular-nums">{formatNumber("currency", cliente.creditoLivre)}</dd>
        </div>
      </dl>
      <Button variant="outlined" block>
        Abrir o cadastro
      </Button>
    </div>
  );
}

export default function PainelDoCliente() {
  const [selecionado, setSelecionado] = useState(pedidos[0]);
  return (
    <AppDeExemplo>
      {() => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
          start={<Drawer footer={<Conta />} />}
          // A \`end\` tem nome próprio: não é a navegação do app.
          end={
            <Drawer location="end" label="Cliente do pedido">
              <Cliente pedido={selecionado} />
            </Drawer>
          }
        >
          <ListaDePedidos selecionado={selecionado} onSelecionar={setSelecionado} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,S=`export interface PedidoDoCliente {
  codigo: string;
  total: number;
  cliente: {
    nome: string;
    desde: string;
    cnpj: string;
    contato: string;
    telefone: string;
    creditoLivre: number;
  };
}

export const pedidos: PedidoDoCliente[] = [
  {
    codigo: "4821",
    total: 1249.9,
    cliente: {
      nome: "Mercado Bom Preço Ltda.",
      desde: "março de 2021",
      cnpj: "12.345.678/0001-90",
      contato: "Renata Souza",
      telefone: "(31) 3274-1180",
      creditoLivre: 5700,
    },
  },
  {
    codigo: "4820",
    total: 386,
    cliente: {
      nome: "Padaria Trigo Fino",
      desde: "agosto de 2022",
      cnpj: "23.456.789/0001-01",
      contato: "Carlos Menezes",
      telefone: "(31) 3352-0947",
      creditoLivre: 2140,
    },
  },
  {
    codigo: "4819",
    total: 2180.5,
    cliente: {
      nome: "Café Serra Azul",
      desde: "janeiro de 2020",
      cnpj: "34.567.890/0001-12",
      contato: "Lúcia Andrade",
      telefone: "(31) 3541-2236",
      creditoLivre: 8320,
    },
  },
  {
    codigo: "4818",
    total: 714.2,
    cliente: {
      nome: "Empório Vila Rica",
      desde: "maio de 2023",
      cnpj: "45.678.901/0001-23",
      contato: "Paulo Teixeira",
      telefone: "(31) 3412-5508",
      creditoLivre: 1460,
    },
  },
];
`,C=g();function w(t){return(0,C.jsx)(f,{children:r=>(0,C.jsx)(n,{...t,nav:p,appBar:(0,C.jsx)(e,{brand:(0,C.jsx)(d,{}),actions:(0,C.jsx)(h,{})}),start:(0,C.jsx)(i,{footer:(0,C.jsx)(m,{})}),children:(0,C.jsx)(a,{value:l,children:(0,C.jsx)(u,{caminho:r})})})})}function T({children:e}){return(0,C.jsx)(`div`,{className:`grid h-full place-items-center p-3 text-meta text-muted-foreground`,children:e})}var E=c({name:`AppShell`,slug:`app-shell`,category:`casca`,summary:`A casca da tela: barra do topo, painéis laterais, conteúdo e a navegação do celular, numa grade só.`,thumbnail:(0,C.jsxs)(`div`,{className:`grid h-[30rem] w-[60rem] grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-background`,children:[(0,C.jsx)(e,{className:`col-span-2`,brand:(0,C.jsx)(d,{}),actions:(0,C.jsx)(h,{})}),(0,C.jsx)(i,{nav:p,activeId:`pedidos`,footer:(0,C.jsx)(m,{})}),(0,C.jsx)(o,{title:`Pedidos`,description:`128 pedidos · 3 aguardando pagamento`,slots:{title:({title:e})=>(0,C.jsx)(`p`,{className:`m-0 text-heading text-foreground`,children:e})},children:(0,C.jsx)(`ul`,{className:`m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0 text-ui`,children:[[`Mercado Bom Preço`,`R$ 1.249,90`],[`Padaria Trigo Fino`,`R$ 386,00`],[`Café Serra Azul`,`R$ 2.180,50`],[`Empório Vila Rica`,`R$ 714,20`]].map(([e,t])=>(0,C.jsxs)(`li`,{className:`flex justify-between px-4 py-3`,children:[(0,C.jsx)(`span`,{children:e}),(0,C.jsx)(`span`,{className:`tabular-nums`,children:t})]},e))})})]}),thumbnailScale:.24,usage:{component:w,children:`<Tela caminho="/pedidos" />`,layout:`app`,codeProps:{nav:`navegacao`,appBar:`<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />`,start:`<Drawer footer={<Conta />} />`},controls:[{prop:`variant`,kind:`segment`,options:[`flat`,`inset`],initial:`inset`},{prop:`layout`,kind:`segment`,options:[`appBarFirst`,`drawerFirst`]}]},agent:{extras:[{name:`useShellGeometry`,text:"Devolve `scroller` (o `main` que rola, ou `null` quando é o documento), `scrollMode`, `insets` (o que a app bar, a `BottomNav` e a área segura cobrem, em px), `inShell` e `scrollToTop()` (suave; instantâneo com movimento reduzido). Serve a quem rola ou posiciona algo por conta própria: rolar ao topo, medir o que a casca cobre.",usage:`const { scrollToTop } = useShellGeometry();`}]},api:[`AppShell`],anatomy:{parts:t,labels:{appBar:`Barra do topo`,start:`Drawer do início`,end:`Drawer do fim`,main:`Conteúdo`,footer:`Rodapé`,mobileNav:`Navegação do celular`,skipLink:`Pular para o conteúdo`},render:t=>(0,C.jsxs)(`div`,{className:`grid h-[22rem] w-[40rem] max-w-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg border border-border bg-background [grid-template-areas:'bar_bar_bar'_'start_main_end'_'footer_footer_footer']`,children:[(0,C.jsx)(`span`,{className:r(`sr-only`,t.skipLink),children:`Pular para o conteúdo`}),(0,C.jsx)(`div`,{className:r(`min-w-0 [grid-area:bar]`,t.appBar),children:(0,C.jsx)(e,{brand:(0,C.jsx)(d,{})})}),(0,C.jsx)(`div`,{className:r(`min-h-0 border-e border-border [grid-area:start]`,t.start),children:(0,C.jsx)(T,{children:`Navegação`})}),(0,C.jsx)(`div`,{className:r(`min-h-0 min-w-0 [grid-area:main]`,t.main),children:(0,C.jsx)(T,{children:`A página aberta`})}),(0,C.jsx)(`div`,{className:r(`min-h-0 border-s border-border [grid-area:end]`,t.end),children:(0,C.jsx)(T,{children:`Detalhes`})}),(0,C.jsx)(`div`,{className:r(`min-w-0 border-t border-border [grid-area:footer]`,t.footer),children:(0,C.jsx)(T,{children:`Sincronizado às 14h32`})})]})},guide:{props:[{title:`Acabamento: flat e inset`,text:"`flat` (padrão) cola as regiões, separadas por filetes; `inset` solta a barra, as drawers e o conteúdo em painéis com borda e raio sobre o fundo da lateral. Troque no próprio exemplo.",example:s(`app-shell-acabamento`,{"acabamento.tsx":_,"loja.tsx":b},`app`)},{title:`Banner de aviso`,text:"`banner` é uma faixa sob a `AppBar`, na largura dela, presa com a barra quando o documento rola e só presente com conteúdo. Serve ao aviso global (sem conexão, manutenção): `useOnline()` decide quando mostrar. Quem anuncia é o `Alert` de dentro, a caixa não é região viva. Troque a conexão no exemplo.",example:s(`app-shell-banner`,{"banner.tsx":v,"loja.tsx":b},`app`)},{title:`Breakpoint do celular`,text:'Abaixo de 768px (`md`, o `mobileBreakpoint` padrão), a drawer `start` vira painel temporário aberto pelo botão de menu da `AppBar`, o `inset` vale como `flat` e a `mobileNav` aparece fixa no pé. O `navItemProps` põe eventos e `data-*` (preload, rastreio) nos itens da `Drawer` e da `BottomNav` de uma vez. O quadro abre na largura Celular; em Tablet, `mobileBreakpoint="lg"` já vale o celular.',example:s(`app-shell-celular`,{"celular.tsx":y,"loja.tsx":b},{layout:`app`,width:`mobile`})},{title:`Rolagem, restauração e variáveis`,text:"O `main` rola; `restoreScroll` (padrão `true`, também no `KitDefaults.AppShell`) faz o voltar e o avançar do navegador devolverem a posição de cada `scrollKey`, e a navegação nova vai ao topo. A troca é sempre instantânea (ignora o `scroll-behavior: smooth`), vale enquanto a casca vive (remontar o `AppShell` por página perde a restauração) e, com o documento rolando no celular, fica com o navegador. A casca publica no `:root` `--shell-top`, `--shell-bottom`, `--shell-left` e `--shell-right` (a app bar, o rodapé preso e a `mobileNav`, no mínimo a área segura do aparelho): use `var(--shell-bottom)` para fugir da `BottomNav` e deixe `scroll-padding` por conta do kit. `useShellGeometry()` (em `helpers`) dá os mesmos números e o `scroller`, o `scrollMode`, o `inShell` e o `scrollToTop()` do botão de voltar ao topo. Com `viewport-fit=cover` no `meta viewport`, a `AppBar`, a `BottomNav`, o link de pular e a `Drawer` temporária respeitam a área segura.",example:s(`app-shell-celular`,{"celular.tsx":y,"loja.tsx":b},{layout:`app`,width:`mobile`})}],examples:[{title:`Painel do cliente`,text:"A drawer `end` mostra o cliente do pedido escolhido ao lado da lista. No celular, ela vira painel temporário e o clique no pedido a abre por `useAppShell().setEndOpen(true)`.",example:s(`app-shell-painel-do-cliente`,{"painel-do-cliente.tsx":x,"pedidos.ts":S,"loja.tsx":b},`app`)}]},a11y:{keys:[{keys:[`Tab`],action:"O primeiro Tab mostra “Pular para o conteúdo”, que leva o foco ao `main`."},{keys:[`Esc`],action:`Fecha a drawer temporária e devolve o foco ao botão que a abriu.`}],notes:["O conteúdo é a região `main`, a única que rola; ele entra na ordem do Tab para rolar pelo teclado.","As drawers permanentes são `aside` com nome; dê à `end` um `label` próprio (“Cliente do pedido”).",'No celular, a `BottomNav` é um `nav`, e o item da página aberta traz `aria-current="page"`.']},related:[`AppBar`,`Drawer`,`BottomNav`,`Page`],whenToUse:`Use uma vez, na raiz do app, em volta de todas as telas.

- Para o layout de dentro da tela (colunas, painéis), use **Row**, **Stack** ou **SplitLayout**.
- Para uma tela sem navegação (login), deixe o **AppShell** de fora.`});export{E as default};