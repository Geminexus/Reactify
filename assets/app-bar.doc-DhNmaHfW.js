import{n as e,t}from"./app-bar-D-Oq2ciy.js";import{t as n}from"./button-BxEbUFJd.js";import{i as r,n as i,t as a}from"./input-group-DlciBrm-.js";import{t as o}from"./list-filter-CHXHup4E.js";import{at as s,rt as c}from"./i18n-ZHmQ7Wpb.js";import{r as l,t as u}from"./define-CIHRzsRu.js";import{i as d,t as f}from"./loja-BHiM6OIH.js";import{On as p}from"./base-ui-BfAuwm1M.js";var m=`import { AppBar, Button, hideClass } from "@geminexus/reactify";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { PlusIcon, SearchIcon, StoreIcon } from "lucide-react";

export default function BuscaEAcoes() {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border">
      <AppBar
        brand={
          <>
            <StoreIcon aria-hidden className="size-5 text-primary" />
            Loja Aurora
          </>
        }
        actions={
          <>
            {/* No celular, só o ícone: a busca fica com o espaço. */}
            <Button
              variant="flat"
              color="primary"
              size={{ mobile: "icon" }}
              aria-label="Novo pedido"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
            {/* No celular, o avatar sai (\`hideClass\`): mais espaço para a busca. */}
            <span
              role="img"
              aria-label="Marina Alves"
              className={\`\${hideClass("mobile")} flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground\`}
            >
              MA
            </span>
          </>
        }
      >
        {/* O \`children\` fica no meio e ocupa o espaço que sobra. */}
        <InputGroup className="max-w-96">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Buscar pedido, cliente ou produto"
            placeholder="Buscar pedido, cliente ou produto"
          />
        </InputGroup>
      </AppBar>
    </div>
  );
}
`,h=`import {
  AppBar,
  AppShell,
  Button,
  Chip,
  Drawer,
  Page,
  SwitchField,
  useAppShell,
} from "@geminexus/reactify";
import { ListFilterIcon } from "lucide-react";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, navegacao } from "./loja";

const pedidos = [
  { codigo: "4821", cliente: "Mercado Bom Preço", pendente: true, hoje: true },
  { codigo: "4820", cliente: "Padaria Trigo Fino", pendente: false, hoje: true },
  { codigo: "4819", cliente: "Café Serra Azul", pendente: true, hoje: false },
  { codigo: "4818", cliente: "Empório Vila Rica", pendente: false, hoje: false },
];

interface Filtros {
  pendentes: boolean;
  hoje: boolean;
}

// O botão da barra: o kit só o posiciona; o clique abre a drawer \`end\`.
function BotaoDeFiltros({ ativos }: { ativos: number }) {
  const shell = useAppShell();
  return (
    <Button
      variant="outlined"
      prependIcon={<ListFilterIcon aria-hidden />}
      onClick={() => shell?.setEndOpen(true)}
    >
      Filtros{ativos > 0 ? \` (\${ativos})\` : ""}
    </Button>
  );
}

// O conteúdo da drawer age nela: Aplicar filtra e fecha.
function PainelDeFiltros({
  filtros,
  onAplicar,
}: {
  filtros: Filtros;
  onAplicar: (f: Filtros) => void;
}) {
  const shell = useAppShell();
  const [rascunho, setRascunho] = useState(filtros);
  return (
    <div className="flex flex-col gap-4 px-3 py-2">
      <SwitchField
        label="Só pagamento pendente"
        value={rascunho.pendentes}
        onChange={(valor) => setRascunho({ ...rascunho, pendentes: valor === true })}
      />
      <SwitchField
        label="Só entrega hoje"
        value={rascunho.hoje}
        onChange={(valor) => setRascunho({ ...rascunho, hoje: valor === true })}
      />
      <Button
        variant="flat"
        color="primary"
        block
        onClick={() => {
          onAplicar(rascunho);
          shell?.setEndOpen(false);
        }}
      >
        Aplicar filtros
      </Button>
    </div>
  );
}

export default function FiltrosNoFim() {
  const [filtros, setFiltros] = useState<Filtros>({ pendentes: false, hoje: false });
  const visiveis = pedidos.filter(
    (pedido) => (!filtros.pendentes || pedido.pendente) && (!filtros.hoje || pedido.hoje),
  );
  const ativos = Number(filtros.pendentes) + Number(filtros.hoje);
  return (
    <AppDeExemplo>
      {() => (
        <AppShell
          nav={navegacao}
          appBar={
            <AppBar
              brand={<Marca />}
              actions={<AcoesDaBarra />}
              endButton={<BotaoDeFiltros ativos={ativos} />}
            />
          }
          start={<Drawer footer={<Conta />} />}
          end={
            // Temporária também no desktop: abre por cima, pelo \`endButton\`.
            <Drawer location="end" mode="temporary" label="Filtros dos pedidos">
              <PainelDeFiltros filtros={filtros} onAplicar={setFiltros} />
            </Drawer>
          }
        >
          <Page title="Pedidos" description={\`\${visiveis.length} de \${pedidos.length} pedidos\`}>
            <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
              {visiveis.map((pedido) => (
                <li
                  key={pedido.codigo}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3"
                >
                  <span className="font-mono text-meta">#{pedido.codigo}</span>
                  <span className="min-w-0 flex-1 text-body">{pedido.cliente}</span>
                  {pedido.pendente && (
                    <Chip variant="tonal" color="warning" density="compact">
                      Pagamento pendente
                    </Chip>
                  )}
                  {pedido.hoje && (
                    <Chip variant="tonal" color="info" density="compact">
                      Entrega hoje
                    </Chip>
                  )}
                </li>
              ))}
            </ul>
          </Page>
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,g=`import {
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
`,_=`import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function MenuSempre() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            // No desktop, o botão esconde e mostra a drawer permanente.
            <AppBar menuButton="always" brand={<Marca />} actions={<AcoesDaBarra />} />
          }
          start={<Drawer footer={<Conta />} />}
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,v=`import { AppBar, AppShell, BottomNav } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Marca, Tela, navegacao } from "./loja";

export default function NavEmLinha() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            // \`nav\` lê a navegação do AppShell; a marca leva ao início.
            <AppBar brand={<Marca />} brandHref="/inicio" nav actions={<AcoesDaBarra />} />
          }
          // No celular a fila some e a BottomNav cuida.
          mobileNav={<BottomNav />}
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,y=p();function b(){return(0,y.jsxs)(a,{className:`max-w-72`,children:[(0,y.jsx)(i,{children:(0,y.jsx)(c,{"aria-hidden":!0})}),(0,y.jsx)(r,{"aria-label":`Buscar pedido`,placeholder:`Buscar pedido`})]})}function x(e){return(0,y.jsx)(`div`,{className:`w-full overflow-hidden rounded-lg border border-border bg-background pb-16`,children:(0,y.jsx)(t,{...e,brand:(0,y.jsx)(d,{}),title:`Pedidos`,actions:(0,y.jsx)(f,{})})})}var S=u({name:`AppBar`,slug:`app-bar`,category:`casca`,summary:`A barra do topo da casca: botão de menu, marca, navegação em linha, título, uma busca no meio e as ações à direita.`,thumbnail:(0,y.jsx)(`div`,{className:`w-[40rem] overflow-hidden rounded-lg border border-border bg-background pb-6`,children:(0,y.jsx)(t,{brand:(0,y.jsx)(d,{}),actions:(0,y.jsx)(f,{}),children:(0,y.jsx)(b,{})})}),thumbnailScale:.35,usage:{component:x,codeProps:{brand:`<Marca />`,title:`"Pedidos"`,actions:`<AcoesDaBarra />`},controls:[{prop:`variant`,kind:`segment`,options:[`docked`,`floating`,`plain`]}]},api:[`AppBar`],anatomy:{parts:e,labels:{menuButton:`Botão de menu`,brand:`Marca`,nav:`Navegação em linha`,navItem:`Item da navegação`,navMenu:`Menu do grupo`,title:`Título`,content:`Meio (children)`,actions:`Ações`,endButton:`Botão da drawer do fim`},render:e=>(0,y.jsx)(t,{classNames:e,className:`w-[44rem] max-w-full`,brand:(0,y.jsx)(d,{}),nav:[{id:`loja`,items:[{id:`pedidos`,label:`Pedidos`,href:`/pedidos`},{id:`clientes`,label:`Clientes`,href:`/clientes`}]}],slotProps:{nav:{hide:!1}},title:`Pedidos`,actions:(0,y.jsx)(n,{variant:`flat`,color:`primary`,prependIcon:(0,y.jsx)(s,{"aria-hidden":!0}),children:`Novo pedido`}),endButton:(0,y.jsx)(n,{variant:`text`,size:`icon`,"aria-label":`Filtros`,children:(0,y.jsx)(o,{"aria-hidden":!0})}),children:(0,y.jsx)(b,{})})},guide:{props:[{title:`Busca e ações`,text:"O `children` fica entre o título e as `actions` e ocupa o espaço que sobra: uma busca, um filtro. A `brand` vai à esquerda.",example:l(`app-bar-busca-e-acoes`,{"busca-e-acoes.tsx":m},`wide`)},{title:`Navegação em linha e marca como link`,text:"`nav` põe a navegação depois da marca, a partir do breakpoint de celular: `true` lê a `nav` do `AppShell`, e uma `NavConfig` própria vence. As seções viram uma fila só, o ativo sai da rota (`currentPath`) e o grupo abre um menu embaixo. Sem espaço, a fila rola com esmaecimento nas pontas; no celular ela some e a `BottomNav` cuida (`slotProps.nav.hide` troca a faixa). `brandHref` faz da marca um link para o início.",example:l(`app-bar-nav-em-linha`,{"nav-em-linha.tsx":v,"loja.tsx":g},`app`)},{title:`Botão de menu no desktop`,text:'O botão de menu aparece no celular, onde abre a drawer temporária. Com `menuButton="always"` ele fica também no desktop e esconde ou mostra a drawer permanente (no rail, fixa a expansão).',example:l(`app-bar-menu-sempre`,{"menu-sempre.tsx":_,"loja.tsx":g},`app`)},{title:`Botão da drawer do fim`,text:"`endButton` fica depois das ações; o kit só o posiciona, e o clique chama `useAppShell().setEndOpen(true)`. O painel de filtros age na drawer: Aplicar filtra e fecha.",example:l(`app-bar-filtros-no-fim`,{"filtros-no-fim.tsx":h,"loja.tsx":g},`app`)}],examples:[]},a11y:{notes:["A raiz é um `header`; o título é um `div`, não heading: o `h1` da tela é o da `Page`.","O botão de menu tem nome (“Abrir menu”) e `aria-expanded`; no celular, abre a drawer como diálogo.",'A navegação em linha é um `nav` com um Tab por item; o ativo leva `aria-current="page"`, e o grupo abre com Enter, Espaço ou seta para baixo (Esc fecha e devolve o foco).',"Com `brandHref`, o nome do link é o texto da marca ou o `alt` do logo.","Botão só de ícone nas ações precisa de `aria-label`."]},related:[`AppShell`,`Drawer`,`Page`],whenToUse:`Use no \`appBar\` do **AppShell**, uma por tela.

- Para o título e as ações da página aberta, use a **Page**; a barra fica com o que vale para o app inteiro.`});export{S as default};