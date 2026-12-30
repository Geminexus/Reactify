import{t as e}from"./card-BnqFn36M.js";import{f as t}from"./i18n-By0H2G2G.js";import{t as n}from"./use-format-CXWm3Uug.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{t as a}from"./pedido-BnD1tn8O.js";import{Nn as o}from"./base-ui-DhyQ_J3G.js";var s=`import { Card, KitProvider, Stack, useFormat } from "@geminexus/reactify";

interface Fatura {
  numero: string;
  cliente: string;
  vencimento: string;
  valor: number;
}

const nacional: Fatura = {
  numero: "FT-2026-0318",
  cliente: "Mercado Bom Preço",
  vencimento: "2026-04-10",
  valor: 1284.9,
};

const exportacao: Fatura = {
  numero: "FT-2026-0319",
  cliente: "Harbor Foods Inc.",
  vencimento: "2026-04-15",
  valor: 2450,
};

function CartaoDaFatura({ fatura, rotulos }: { fatura: Fatura; rotulos: [string, string] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <Card title={fatura.numero} subtitle={fatura.cliente} className="w-full">
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">{rotulos[0]}</dt>
        <dd className="m-0 tabular-nums">{formatDate(fatura.vencimento, "date")}</dd>
        <dt className="text-muted-foreground">{rotulos[1]}</dt>
        <dd className="m-0 font-semibold tabular-nums">{formatNumber("currency", fatura.valor)}</dd>
      </dl>
    </Card>
  );
}

export default function FaturaEmOutroIdioma() {
  return (
    <Stack direction={{ base: "vertical", md: "horizontal" }} className="w-full">
      {/* No provider do app: pt-BR e real. */}
      <CartaoDaFatura fatura={nacional} rotulos={["Vencimento", "Valor"]} />
      {/* Só este quadro em inglês e dólar; o resto da tela segue o app. */}
      <div lang="en-US" className="w-full">
        <KitProvider locale="en-US" currency="USD">
          <CartaoDaFatura fatura={exportacao} rotulos={["Due date", "Amount"]} />
        </KitProvider>
      </div>
    </Stack>
  );
}
`,c=`import { ButtonToggle, Card, DateField, KitProvider, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { pedido } from "./pedido";

// O texto do app segue o idioma escolhido; o do kit (calendário, formato da
// data digitada) e os números vêm do \`locale\` do provider.
const opcoes = {
  "pt-BR": {
    moeda: "BRL",
    pedido: "Pedido",
    criado: "Criado em",
    total: "Total",
    entrega: "Entrega prevista",
  },
  "en-US": {
    moeda: "USD",
    pedido: "Order",
    criado: "Created on",
    total: "Total",
    entrega: "Expected delivery",
  },
} as const;

type Idioma = keyof typeof opcoes;

function ResumoDoPedido({ idioma }: { idioma: Idioma }) {
  const { formatDate, formatNumber } = useFormat();
  const rotulos = opcoes[idioma];
  return (
    <Card
      title={\`\${rotulos.pedido} \${pedido.codigo}\`}
      subtitle={pedido.cliente}
      className="w-full max-w-md"
    >
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">{rotulos.criado}</dt>
        <dd className="m-0 tabular-nums">{formatDate(pedido.criadoEm, "datetime")}</dd>
        <dt className="text-muted-foreground">{rotulos.total}</dt>
        <dd className="m-0 font-semibold tabular-nums">{formatNumber("currency", pedido.total)}</dd>
      </dl>
      <DateField
        label={rotulos.entrega}
        defaultValue={pedido.entregaPrevista}
        valueFormat="iso"
        className="mt-4"
      />
    </Card>
  );
}

export default function Idioma() {
  const [idioma, setIdioma] = useState<Idioma>("pt-BR");
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ButtonToggle
        label="Idioma do pedido"
        mandatory
        value={[idioma]}
        onValueChange={([proximo]) => proximo && setIdioma(proximo as Idioma)}
        items={[
          { value: "pt-BR", label: "pt-BR · BRL" },
          { value: "en-US", label: "en-US · USD" },
        ]}
      />
      {/* O \`lang\` diz ao leitor de tela em que língua ler o quadro. */}
      <div lang={idioma} className="flex w-full justify-center">
        <KitProvider locale={idioma} currency={opcoes[idioma].moeda}>
          <ResumoDoPedido idioma={idioma} />
        </KitProvider>
      </div>
    </div>
  );
}
`,l=`import { Breadcrumbs, Button, Chip, KitProvider, createLinkRenderer } from "@geminexus/reactify";
import { FileTextIcon, UserIcon } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ComponentProps } from "react";

import { pedido } from "./pedido";

// Faz o papel do router do app: o \`<Link>\` dele navega sem recarregar a página.
const NavigateContext = createContext<(to: string) => void>(() => {});

function RouterLink({ to, onClick, ...props }: ComponentProps<"a"> & { to: string }) {
  const navigate = useContext(NavigateContext);
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        // O clique do kit (menu, aba) roda antes; se ele cancelar, não navega.
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        navigate(to);
      }}
    />
  );
}

// Uma vez, fora do componente: a função é estável. Com o React Router é
// \`createLinkRenderer(Link)\`; no Next e no TanStack Router, a opção \`router\`.
const linkRenderer = createLinkRenderer(RouterLink);

function useVisitas() {
  const [visitas, setVisitas] = useState<string[]>([]);
  const navegar = useCallback(
    (to: string) => setVisitas((atuais) => [to, ...atuais].slice(0, 3)),
    [],
  );
  return { visitas, navegar };
}

export default function LinkDoRouter() {
  const { visitas, navegar } = useVisitas();
  return (
    <NavigateContext value={navegar}>
      <KitProvider linkRenderer={linkRenderer}>
        <div className="flex w-full flex-col gap-4">
          <Breadcrumbs
            items={[{ label: "Pedidos", href: "/pedidos" }, { label: \`Pedido \${pedido.codigo}\` }]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button href={\`/faturas/\${pedido.codigo}\`} prependIcon={<FileTextIcon aria-hidden />}>
              Abrir a fatura
            </Button>
            <Chip href="/clientes/88" variant="tonal" prependIcon={<UserIcon aria-hidden />}>
              {pedido.cliente}
            </Chip>
          </div>
          <div aria-live="polite" className="text-meta text-muted-foreground">
            {visitas.length === 0 ? (
              "Clique num link: o router navega, sem recarregar."
            ) : (
              <>
                Navegou para <code className="font-mono">{visitas[0]}</code>
                {visitas.length > 1 && \` (antes: \${visitas.slice(1).join(", ")})\`}
              </>
            )}
          </div>
        </div>
      </KitProvider>
    </NavigateContext>
  );
}
`,u=`import { Button, Card, Chip, KitDefaults } from "@geminexus/reactify";
import { CopyIcon, MailIcon, PrinterIcon, TruckIcon } from "lucide-react";

import { pedido } from "./pedido";

// A barra de ações rápidas é compacta e discreta; o resto da tela segue o app.
// \`KitDefaults\` é também o tipo do objeto de padrões.
const acoesRapidas: KitDefaults = {
  global: { density: "compact" },
  Button: { variant: "text", size: "sm" },
};

// Aninha: dentro da barra, só o envio muda de estilo; a densidade vem de fora.
const destaque: KitDefaults = { Button: { variant: "tonal", color: "primary" } };

export default function PadroesDaArea() {
  return (
    <Card
      title={\`Pedido \${pedido.codigo}\`}
      subtitle={\`\${pedido.cliente} · \${pedido.itens} itens\`}
      className="w-full"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="tonal" color="success">
            Pago
          </Chip>
          <Button prependIcon={<TruckIcon aria-hidden />}>Agendar entrega</Button>
        </div>
        <KitDefaults value={acoesRapidas}>
          <div
            role="group"
            aria-label="Ações rápidas"
            className="flex flex-wrap items-center gap-1 rounded-md border border-border p-1"
          >
            <Button prependIcon={<PrinterIcon aria-hidden />}>Imprimir</Button>
            <Button prependIcon={<CopyIcon aria-hidden />}>Duplicar</Button>
            <KitDefaults value={destaque}>
              <Button prependIcon={<MailIcon aria-hidden />}>Enviar ao cliente</Button>
            </KitDefaults>
          </div>
        </KitDefaults>
      </div>
    </Card>
  );
}
`,d=`import {
  Button,
  Card,
  Chip,
  KitProvider,
  SwitchField,
  type KitDefaults,
} from "@geminexus/reactify";
import { CheckIcon, PrinterIcon } from "lucide-react";
import { useState } from "react";

import { pedido } from "./pedido";

// Constante de módulo: o objeto não muda a cada render.
const padroes: KitDefaults = {
  // O vocabulário comum, para toda peça que o aceita.
  global: { rounded: "full", density: "compact" },
  // Por peça; \`block\` por breakpoint: a linha toda só no celular.
  Button: { variant: "tonal", block: { mobile: true } },
};

function Pedido() {
  return (
    <Card
      title={\`Pedido \${pedido.codigo}\`}
      subtitle={\`\${pedido.cliente} · \${pedido.itens} itens\`}
      className="w-full"
      actions={
        <>
          <Button prependIcon={<PrinterIcon aria-hidden />}>Imprimir</Button>
          {/* A prop escrita no uso vence o padrão. */}
          <Button variant="flat" color="primary" prependIcon={<CheckIcon aria-hidden />}>
            Aprovar
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        <Chip variant="tonal" color="warning">
          Aguardando aprovação
        </Chip>
        <Chip variant="outlined">Entrega expressa</Chip>
      </div>
    </Card>
  );
}

export default function PadroesGlobais() {
  const [ligado, setLigado] = useState(true);
  return (
    <div className="flex w-full flex-col gap-4">
      <SwitchField
        label="Aplicar os padrões do app"
        value={ligado}
        onChange={(valor) => setLigado(valor === true)}
      />
      <KitProvider defaults={ligado ? padroes : undefined}>
        <Pedido />
      </KitProvider>
    </div>
  );
}
`,f=`export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o \`useFormat\` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
`,p=`import { Breadcrumbs, KitProvider, Tabs, type LinkRenderer } from "@geminexus/reactify";
import { BoxIcon, FileTextIcon, TruckIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { pedido } from "./pedido";

const base = \`/pedidos/\${pedido.codigo}\`;

const paginas: Record<string, { titulo?: string; texto: string }> = {
  "/pedidos": { texto: "Todos os pedidos da semana." },
  [base]: { texto: \`\${pedido.cliente} · \${pedido.itens} itens\` },
  [\`\${base}/itens\`]: {
    titulo: "Itens",
    texto: "Arroz 5 kg, feijão 1 kg, óleo 900 ml e mais 3 itens.",
  },
  [\`\${base}/entregas\`]: {
    titulo: "Entregas",
    texto: "Saiu para entrega às 9h; previsão até as 14h.",
  },
};

export default function RotaAtiva() {
  // No app, o caminho e a navegação vêm do router; aqui, um estado faz o papel dele.
  const [caminho, setCaminho] = useState(\`\${base}/itens\`);
  // Estável: um \`linkRenderer\` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (a aba) roda antes; se ele cancelar, não navega.
          props.onClick?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  const pagina = paginas[caminho] ?? paginas["/pedidos"];
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      <div className="flex w-full flex-col gap-3">
        <Breadcrumbs
          items={[
            { label: "Pedidos", href: "/pedidos" },
            ...(caminho.startsWith(base) ? [{ label: \`Pedido \${pedido.codigo}\`, href: base }] : []),
            ...(pagina.titulo ? [{ label: pagina.titulo }] : []),
          ]}
        />
        {/* Sem \`value\`: a aba ativa sai do \`currentPath\`, pelo \`href\` mais longo que casa. */}
        <Tabs
          label={\`Seções do pedido \${pedido.codigo}\`}
          tabs={[
            {
              value: "resumo",
              label: "Resumo",
              href: base,
              exact: true,
              icon: <FileTextIcon aria-hidden />,
            },
            {
              value: "itens",
              label: "Itens",
              href: \`\${base}/itens\`,
              count: pedido.itens,
              icon: <BoxIcon aria-hidden />,
            },
            {
              value: "entregas",
              label: "Entregas",
              href: \`\${base}/entregas\`,
              icon: <TruckIcon aria-hidden />,
            },
          ]}
        />
        <p className="m-0 text-body">{pagina.texto}</p>
        <p className="m-0 text-meta text-muted-foreground">
          currentPath: <code className="font-mono">{caminho}</code>
        </p>
      </div>
    </KitProvider>
  );
}
`,m=`import {
  Breadcrumbs,
  Button,
  Card,
  KitProvider,
  Tabs,
  useFormat,
  type KitDefaults,
  type LinkRenderer,
} from "@geminexus/reactify";
import { FileTextIcon, PackageIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { pedido } from "./pedido";

// Fora do componente: o mesmo objeto a cada render.
const padroes: KitDefaults = { Button: { variant: "tonal" } };

// No app, este é o \`<Link>\` e o caminho do router (React Router, Next, TanStack);
// aqui, um estado faz o papel dele.
function useRouterFalso() {
  const [caminho, setCaminho] = useState(\`/pedidos/\${pedido.codigo}\`);
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (a aba) roda antes; se ele cancelar, não navega.
          props.onClick?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return { caminho, linkRenderer };
}

const doPedido = \`/pedidos/\${pedido.codigo}\`;
const daFatura = \`/faturas/\${pedido.codigo}\`;

// A tela de cada rota, como o router do app a escolheria.
function Tela({ caminho }: { caminho: string }) {
  const { formatDate, formatNumber } = useFormat();
  const total = (
    <span className="font-semibold tabular-nums">{formatNumber("currency", pedido.total)}</span>
  );
  if (caminho.startsWith("/faturas")) {
    return (
      <>
        <Breadcrumbs
          items={[{ label: "Faturas", href: "/faturas" }, { label: \`Fatura \${pedido.codigo}\` }]}
        />
        <Card
          title={\`Fatura \${pedido.codigo}\`}
          subtitle={pedido.cliente}
          actions={
            <Button href={doPedido} prependIcon={<PackageIcon aria-hidden />}>
              Ver o pedido
            </Button>
          }
        >
          <p className="m-0 text-body">Valor: {total}</p>
        </Card>
      </>
    );
  }
  if (caminho === doPedido) {
    return (
      <>
        <Breadcrumbs
          items={[{ label: "Pedidos", href: "/pedidos" }, { label: \`Pedido \${pedido.codigo}\` }]}
        />
        <Card
          title={\`Pedido \${pedido.codigo}\`}
          subtitle={\`\${pedido.cliente} · \${formatDate(pedido.criadoEm, "date")}\`}
          actions={
            <Button href={daFatura} prependIcon={<FileTextIcon aria-hidden />}>
              Abrir a fatura
            </Button>
          }
        >
          <p className="m-0 text-body">
            {pedido.itens} itens · {total}
          </p>
        </Card>
      </>
    );
  }
  return (
    <>
      <Breadcrumbs items={[{ label: "Pedidos" }]} />
      <Card
        title="Pedidos da semana"
        actions={
          <Button href={doPedido} prependIcon={<PackageIcon aria-hidden />}>
            Abrir o pedido {pedido.codigo}
          </Button>
        }
      >
        <p className="m-0 text-body">
          {pedido.cliente} · {total}
        </p>
      </Card>
    </>
  );
}

function TelaDoApp({ caminho }: { caminho: string }) {
  return (
    <div className="flex w-full flex-col gap-3">
      {/* A navegação do app: a aba ativa sai do \`currentPath\`. */}
      <Tabs
        label="Áreas do app"
        tabs={[
          {
            value: "pedidos",
            label: "Pedidos",
            href: "/pedidos",
            icon: <PackageIcon aria-hidden />,
          },
          {
            value: "faturas",
            label: "Faturas",
            href: "/faturas",
            icon: <FileTextIcon aria-hidden />,
          },
        ]}
      />
      <Tela caminho={caminho} />
      <p className="m-0 text-meta text-muted-foreground">
        Rota: <code className="font-mono">{caminho}</code>
      </p>
    </div>
  );
}

// A raiz do app: um provider só, em volta de tudo.
export default function App() {
  const { caminho, linkRenderer } = useRouterFalso();
  return (
    <KitProvider
      locale="pt-BR"
      currency="BRL"
      linkRenderer={linkRenderer}
      currentPath={caminho}
      defaults={padroes}
    >
      <TelaDoApp caminho={caminho} />
    </KitProvider>
  );
}
`,h=`import { Button, ButtonToggle, Chip, KitProvider, useDisplay } from "@geminexus/reactify";
import { CheckIcon, PrinterIcon, SmartphoneIcon, MonitorIcon } from "lucide-react";
import { useState } from "react";

type Breakpoint = "md" | "lg" | "xl";

const larguras = { sm: "640px", md: "768px", lg: "1024px", xl: "1280px" } as const;

function AcoesDoPedido() {
  const { mobile, mobileBreakpoint } = useDisplay();
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 flex flex-wrap items-center gap-2 text-body">
        <Chip
          variant="tonal"
          color={mobile ? "info" : "neutral"}
          density="compact"
          prependIcon={mobile ? <SmartphoneIcon aria-hidden /> : <MonitorIcon aria-hidden />}
        >
          {mobile ? "Celular" : "Mesa"}
        </Chip>
        <span className="text-meta text-muted-foreground">
          Celular abaixo de {larguras[mobileBreakpoint]} ({mobileBreakpoint})
        </span>
      </p>
      {/* No celular, o Imprimir fica só com o ícone e o Aprovar ocupa a linha. */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size={{ mobile: "icon" }}
          aria-label="Imprimir pedido"
          prependIcon={<PrinterIcon aria-hidden />}
        >
          Imprimir
        </Button>
        <Button
          variant="flat"
          color="primary"
          block={{ mobile: true }}
          prependIcon={<CheckIcon aria-hidden />}
        >
          Aprovar pedido
        </Button>
      </div>
    </div>
  );
}

export default function TelaDoCelular() {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("md");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Breakpoint do celular"
        mandatory
        value={[breakpoint]}
        onValueChange={([proximo]) => proximo && setBreakpoint(proximo as Breakpoint)}
        items={(["md", "lg", "xl"] as const).map((value) => ({ value, label: value }))}
      />
      <KitProvider display={{ mobileBreakpoint: breakpoint }}>
        <AcoesDoPedido />
      </KitProvider>
    </div>
  );
}
`,g=o(),_={"pt-BR":{pedido:`Pedido`,itens:`itens`},"en-US":{pedido:`Order`,itens:`items`}};function v({locale:t}){let{formatDate:r,formatNumber:i}=n(),o=_[t]??_[`pt-BR`];return(0,g.jsxs)(e,{title:`${o.pedido} ${a.codigo}`,subtitle:`${a.cliente} · ${a.itens} ${o.itens}`,className:`w-72 max-w-full`,children:[(0,g.jsx)(`p`,{className:`m-0 text-body tabular-nums`,children:r(a.criadoEm,`datetime`)}),(0,g.jsx)(`p`,{className:`m-0 text-title font-semibold tabular-nums`,children:i(`currency`,a.total)})]})}function y({locale:e,currency:n}){return(0,g.jsx)(`div`,{lang:e,children:(0,g.jsx)(t,{locale:e,currency:n,children:(0,g.jsx)(v,{locale:e})})})}var b=i({name:`KitProvider`,slug:`kit-provider`,category:`provedores`,summary:`A fronteira do kit com o app: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, num provider só na raiz.`,thumbnail:(0,g.jsxs)(`div`,{className:`flex gap-4`,children:[(0,g.jsx)(y,{locale:`pt-BR`,currency:`BRL`}),(0,g.jsx)(y,{locale:`en-US`,currency:`USD`})]}),thumbnailScale:.4,usage:{component:y,children:`<App />`,controls:[{prop:`locale`,kind:`segment`,options:[`pt-BR`,`en-US`],initial:`pt-BR`,initialIsDefault:!0},{prop:`currency`,kind:`segment`,options:[`BRL`,`USD`,`EUR`],initial:`BRL`,initialIsDefault:!0}]},api:[`KitProvider`,`KitDefaults`],members:[{name:`KitDefaults`,text:"Padrões de props para uma área da tela: uma barra de ações compacta, um formulário com campos `outlined`. Aninha, e o de dentro vence o de fora; `className` e `classNames` somam.",example:r(`kit-provider-padroes-da-area`,{"padroes-da-area.tsx":u,"pedido.ts":f})}],guide:{props:[{title:`Setup do app`,text:"Monte um `KitProvider` na raiz, em volta do app todo, com o `locale`, a `currency`, o `linkRenderer` e o `currentPath` do router. Clique nos links: a tela troca e a aba ativa segue a rota. Ele monta sozinho o `Toaster`, o host do `confirm()` e o tema.",example:r(`kit-provider-setup-do-app`,{"setup-do-app.tsx":m,"pedido.ts":f},`wide`)},{title:`Idioma e moeda`,text:"O `locale` muda junto os textos do kit, o formato de números e datas, a data digitada e o calendário; a `currency` é a moeda do formato `currency`. Abra o calendário nos dois idiomas.",example:r(`kit-provider-idioma`,{"idioma.tsx":c,"pedido.ts":f})},{title:`Rota ativa`,text:"Com o `currentPath`, as `Tabs`, a `Drawer` e a `BottomNav` com `href` marcam o item ativo sozinhas, pelo `href` mais longo que casa; `exact` exige o caminho inteiro.",example:r(`kit-provider-rota-ativa`,{"rota-ativa.tsx":p,"pedido.ts":f},`wide`)},{title:`Link do router`,text:'O `linkRenderer` desenha todo link do kit com o `<Link>` do router, sem recarregar a página. Crie com `createLinkRenderer(Link)`, uma vez, fora do componente: destino interno vai pelo `Link`, e o externo (`https:`, `mailto:`) fica num `<a>` comum. No Next, `createLinkRenderer(Link, { router: "next" })`; no TanStack Router, `{ router: "tanstack" }`, que parte o destino em `to`, `search` e `hash`. Para outro router, `linkProps(href)` devolve as props do destino.',example:r(`kit-provider-link-do-router`,{"link-do-router.tsx":l,"pedido.ts":f},`wide`)},{title:`Tela do celular`,text:"`display.mobileBreakpoint` diz abaixo de qual breakpoint a tela conta como celular (padrão `md`, 768px): o `mobile` das props, o `useDisplay`, o sheet do `Dialog` e a casca do `AppShell` seguem ele. Troque a largura do quadro para Tablet e mude o breakpoint.",example:r(`kit-provider-tela-do-celular`,{"tela-do-celular.tsx":h})},{title:`Padrões globais`,text:"`defaults` dá padrões ao app inteiro: `global` para o vocabulário comum e uma chave por peça, também por breakpoint. Aqui, `block: { mobile: true }` faz o `Button` ocupar a linha toda abaixo de 768px (`md`, o breakpoint do celular). A prop escrita no uso vence; para uma área só, use o `KitDefaults`.",example:r(`kit-provider-padroes-globais`,{"padroes-globais.tsx":d,"pedido.ts":f},`wide`)}],examples:[{title:`Fatura em outro idioma`,text:"Um `KitProvider` aninhado herda o de fora e troca só o que recebe: aqui, uma fatura de exportação em inglês e dólar ao lado da fatura em pt-BR. Abaixo de 768px (`md`), as duas ficam uma embaixo da outra; dele para cima, lado a lado. O tema continua o do app.",example:r(`kit-provider-fatura-em-outro-idioma`,{"fatura-em-outro-idioma.tsx":s},`wide`)}]},a11y:{notes:[`O provider não desenha nada nem recebe foco: só configura as peças de dentro.`,'O `locale` não põe `lang` na página: ponha no `<html>` o idioma do app e, num quadro aninhado em outro idioma, `lang` no contêiner dele (`<div lang="en-US">`), para o leitor de tela pronunciar certo.',"Os textos que o leitor de tela ouve (fechar, carregando, paginação, o calendário) vêm de `messages` e seguem o `locale`.","O `createLinkRenderer` já repassa as `props` do kit ao link. Num `linkRenderer` escrito à mão, espalhe as `props`: elas trazem o `aria-current` da página aberta e o `aria-label` do item só de ícone. Sem elas, o link perde o estado e o nome acessível."]},whenToUse:"Monte um `KitProvider` na raiz de todo app que usa o kit.\n\n- Para a marca, o raio, a fonte, a escala e as preferências da pessoa, crie a config com `createKit` e passe em `kit`; `useKitConfig()` troca a config com o app rodando e `onConfigChange` avisa cada troca (veja [Configuração](/recursos/configuracao)).\n- Para mudar padrões de props numa área, prefira o **KitDefaults**.\n- Para um quadro em outro idioma ou moeda, aninhe outro `KitProvider` em volta dele."});export{b as default};