import{t as e}from"./breadcrumbs-C8faVhlZ.js";import{t}from"./chip-CztsuKVE.js";import{n,t as r}from"./page-BIVL4JqF.js";import{t as i}from"./download-B_OS9Pv8.js";import{Y as a}from"./i18n-By0H2G2G.js";import{t as o}from"./shopping-cart-TQcOZMhC.js";import{r as s,t as c}from"./define-C6gg7Qwt.js";import{t as l}from"./page-title-as-text-BHuYWgTK.js";import{Nn as u}from"./base-ui-DhyQ_J3G.js";var d=`import { Button, Page, TextField, useFormat } from "@geminexus/reactify";
import { SendIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

interface Mensagem {
  id: number;
  autor: "cliente" | "loja";
  texto: string;
  enviadaEm: string;
}

const conversa: Mensagem[] = [
  {
    id: 1,
    autor: "cliente",
    texto: "Bom dia! O pedido 4F2A9C já saiu? Preciso dele até sexta.",
    enviadaEm: "2026-03-09T08:12:00",
  },
  {
    id: 2,
    autor: "loja",
    texto: "Bom dia, Carla. Ele está em separação e sai hoje à tarde, na rota 3.",
    enviadaEm: "2026-03-09T08:20:00",
  },
  {
    id: 3,
    autor: "cliente",
    texto: "Ótimo. Dá para incluir mais 10 pacotes de café de 500 g?",
    enviadaEm: "2026-03-09T08:31:00",
  },
  {
    id: 4,
    autor: "loja",
    texto: "Dá, sim: temos 46 no estoque. Incluí no pedido e a fatura sai atualizada.",
    enviadaEm: "2026-03-09T08:40:00",
  },
  {
    id: 5,
    autor: "cliente",
    texto: "Perfeito, obrigada! Pode mandar a nota para o e-mail do financeiro.",
    enviadaEm: "2026-03-09T08:42:00",
  },
];

export default function Atendimento() {
  const { formatDate } = useFormat();
  const [mensagens, setMensagens] = useState(conversa);
  const [texto, setTexto] = useState<string | undefined>();

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!texto?.trim()) return;
    setMensagens((atuais) => [
      ...atuais,
      { id: atuais.length + 1, autor: "loja", texto, enviadaEm: new Date().toISOString() },
    ]);
    setTexto(undefined);
  }

  return (
    // \`fill\` precisa de um pai com altura: aqui, a altura da tela do exemplo.
    <div className="h-full">
      <Page fill title="Atendimento · Mercado Bom Preço" description="Pedido 4F2A9C">
        <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border">
          {/* Só a conversa rola; o campo fica sempre no pé. */}
          <ol
            tabIndex={0}
            aria-label="Conversa com o cliente"
            className="m-0 flex min-h-0 flex-1 list-none flex-col gap-3 overflow-y-auto p-4 focus-visible:focus-outline-inset"
          >
            {mensagens.map((mensagem) => (
              <li
                key={mensagem.id}
                className={
                  mensagem.autor === "loja"
                    ? "max-w-[80%] self-end rounded-lg bg-primary px-3 py-2 text-primary-foreground"
                    : "max-w-[80%] self-start rounded-lg bg-muted px-3 py-2 text-foreground"
                }
              >
                <p className="m-0 text-body">{mensagem.texto}</p>
                <p className="m-0 text-meta tabular-nums">
                  {formatDate(mensagem.enviadaEm, "time")}
                </p>
              </li>
            ))}
          </ol>
          <form onSubmit={enviar} className="flex items-end gap-2 border-t border-border p-3">
            <TextField label="Mensagem" value={texto} onChange={setTexto} className="flex-1" />
            <Button
              type="submit"
              variant="flat"
              color="primary"
              prependIcon={<SendIcon aria-hidden />}
            >
              Enviar
            </Button>
          </form>
        </div>
      </Page>
    </div>
  );
}
`,f=`import { Breadcrumbs, Chip, PageHeader, useFormat } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";

const fatura = {
  numero: "FT-2026-0318",
  cliente: "Mercado Bom Preço",
  vencimento: "2026-03-10",
  valor: 1284.9,
};

export default function CabecalhoDaFatura() {
  const { formatDate, formatNumber } = useFormat();
  return (
    // O cabeçalho da \`Page\` sozinho, sobre uma tela que monta o próprio corpo.
    <div className="flex w-full flex-col gap-4 p-4">
      <PageHeader
        headerVariant="surface"
        breadcrumbsPlacement="bottom"
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "Faturas", href: "#faturas" },
              { label: fatura.cliente, href: "#clientes" },
              { label: fatura.numero },
            ]}
          />
        }
        title={\`Fatura \${fatura.numero}\`}
        meta={
          <>
            <Chip variant="stamp" density="compact" color="warning">
              Vencida
            </Chip>
            <span className="tabular-nums">
              venceu em {formatDate(fatura.vencimento, "date")} ·{" "}
              {formatNumber("currency", fatura.valor)}
            </span>
          </>
        }
        primaryAction={{
          id: "cobrar",
          label: "Enviar cobrança",
          icon: <SendIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "baixar",
            label: "Baixar PDF",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
      />
      <p className="m-0 text-body text-muted-foreground">
        {fatura.cliente} foi avisado por e-mail no vencimento.
      </p>
    </div>
  );
}
`,p=`import { Chip, Page, useFormat } from "@geminexus/reactify";
import { DownloadIcon, TruckIcon } from "lucide-react";

const clientes = [
  "Mercado Bom Preço",
  "Padaria Estrela",
  "Farmácia Vida",
  "Oficina Rocha",
  "Hortifrúti Central",
  "Açougue Boi Gordo",
];

// Trinta entregas do dia, para a lista passar da altura da tela.
const entregas = Array.from({ length: 30 }, (_, indice) => ({
  codigo: \`E-\${String(2041 + indice)}\`,
  cliente: clientes[indice % clientes.length],
  volumes: (indice % 4) + 1,
  saida: \`2026-03-09T\${String(8 + Math.floor(indice / 4)).padStart(2, "0")}:\${indice % 2 ? "30" : "00"}:00\`,
  atrasada: indice % 9 === 4,
}));

export default function CabecalhoPreso() {
  const { formatDate } = useFormat();
  return (
    // Quem rola é este contêiner (no app, o \`main\` do \`AppShell\`).
    <div
      role="region"
      tabIndex={0}
      aria-label="Entregas do dia"
      className="h-full overflow-y-auto focus-visible:focus-outline-inset"
    >
      <Page
        stickyHeader
        title="Entregas de hoje"
        description="30 entregas na rota 3; role a lista e o cabeçalho fica no topo."
        primaryAction={{
          id: "roteirizar",
          label: "Roteirizar",
          icon: <TruckIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {entregas.map((entrega) => (
            <li key={entrega.codigo} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-mono text-meta">{entrega.codigo}</span>
              <span className="min-w-0 flex-1 text-body">{entrega.cliente}</span>
              <span className="text-meta text-muted-foreground tabular-nums">
                {entrega.volumes} vol. · sai {formatDate(entrega.saida, "time")}
              </span>
              {entrega.atrasada && (
                <Chip variant="tonal" color="warning" density="compact">
                  Atrasada
                </Chip>
              )}
            </li>
          ))}
        </ul>
      </Page>
    </div>
  );
}
`,m=`import { Button, Page, useFormat } from "@geminexus/reactify";
import { PlusIcon, StoreIcon } from "lucide-react";
import { useState } from "react";

interface Fatura {
  numero: string;
  vencimento: string;
  valor: number;
}

const faturasEmAberto: Fatura[] = [
  { numero: "FT-2026-0318", vencimento: "2026-03-10", valor: 1284.9 },
  { numero: "FT-2026-0331", vencimento: "2026-03-24", valor: 642.35 },
];

const vencida = faturasEmAberto[0];

function Faturas({ faturas }: { faturas: Fatura[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
      {faturas.map((fatura) => (
        <li key={fatura.numero} className="flex flex-wrap justify-between gap-x-4 py-3 text-body">
          <span className="font-mono">{fatura.numero}</span>
          <span className="text-muted-foreground tabular-nums">
            vence em {formatDate(fatura.vencimento, "date")}
          </span>
          <span className="font-semibold tabular-nums">
            {formatNumber("currency", fatura.valor)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function ClienteComAbas() {
  const [faturas, setFaturas] = useState(faturasEmAberto);
  const vencidaEmAberto = faturas.includes(vencida);
  return (
    <Page
      title="Mercado Bom Preço"
      icon={<StoreIcon aria-hidden />}
      description="Cliente desde 2019 · quatro lojas em Goiânia e Anápolis."
      primaryAction={{
        id: "novo-pedido",
        label: "Novo pedido",
        icon: <PlusIcon aria-hidden />,
        onSelect: () => {},
      }}
      alerts={
        vencidaEmAberto
          ? [
              {
                id: "fatura-vencida",
                tone: "warning",
                title: \`A fatura \${vencida.numero} venceu há 3 dias.\`,
                children: "Novos pedidos ficam em análise até o pagamento.",
                // Paga, a fatura sai da lista em aberto e o aviso some junto.
                actions: (
                  <Button
                    onClick={() =>
                      setFaturas((atuais) => atuais.filter((item) => item !== vencida))
                    }
                  >
                    Registrar pagamento
                  </Button>
                ),
              },
            ]
          : []
      }
      tabs={{
        label: "Seções do cliente",
        defaultValue: "faturas",
        tabs: [
          {
            value: "dados",
            label: "Dados",
            content: (
              <p className="m-0 py-3 text-body">
                CNPJ 12.345.678/0001-90 · compras@bompreco.example.com · (62) 3200-1234
              </p>
            ),
          },
          {
            value: "pedidos",
            label: "Pedidos",
            count: 128,
            content: (
              <p className="m-0 py-3 text-body text-muted-foreground">
                O último pedido, 4F2A9C, saiu para entrega ontem.
              </p>
            ),
          },
          {
            value: "faturas",
            label: "Faturas",
            count: faturas.length,
            content: <Faturas faturas={faturas} />,
          },
        ],
      }}
    />
  );
}
`,h=`import { Card, useFormat } from "@geminexus/reactify";

import { totalDoPedido, type Pedido } from "./pedido";

// Os itens do pedido numa seção da página, com o total no pé.
export function ItensDoPedido({ pedido }: { pedido: Pedido }) {
  const { formatNumber } = useFormat();
  return (
    <Card
      variant="plain"
      headingLevel={2}
      title="Itens"
      subtitle={\`\${pedido.itens.length} produtos\`}
    >
      <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
        {pedido.itens.map((item) => (
          <li key={item.sku} className="flex items-baseline justify-between gap-4 py-3 text-body">
            <span className="min-w-0">
              {item.produto}
              <span className="ms-2 text-meta whitespace-nowrap text-muted-foreground tabular-nums">
                × {item.quantidade}
              </span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantidade * item.preco)}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 flex justify-between border-t border-border pt-3 font-semibold">
        <span>Total</span>
        <span className="tabular-nums">{formatNumber("currency", totalDoPedido(pedido))}</span>
      </p>
    </Card>
  );
}
`,g=`import {
  ButtonToggle,
  Page,
  SwitchField,
  TextField,
  type ContainerWidth,
} from "@geminexus/reactify";
import { useState } from "react";

export default function Largura() {
  const [largura, setLargura] = useState<ContainerWidth>("narrow");
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <ButtonToggle
        label="Largura da página"
        mandatory
        value={[largura]}
        onValueChange={([proxima]) => proxima && setLargura(proxima as ContainerWidth)}
        items={[
          { value: "full", label: "full" },
          { value: "contained", label: "contained" },
          { value: "narrow", label: "narrow" },
        ]}
        classNames={{ item: "font-mono" }}
      />
      {/* O contorno mostra até onde o conteúdo vai; as calhas ficam fora dele. */}
      <div className="rounded-lg border border-dashed border-border">
        <Page
          width={largura}
          title="Dados da loja"
          description="Como a loja aparece nas faturas e nos e-mails aos clientes."
        >
          <div className="flex flex-col gap-4">
            <TextField label="Razão social" defaultValue="Distribuidora Bom Preço Ltda." />
            <TextField label="E-mail das faturas" defaultValue="financeiro@bompreco.example.com" />
            <SwitchField label="Mandar a segunda via da fatura no vencimento" defaultValue />
          </div>
        </Page>
      </div>
    </div>
  );
}
`,_=`export interface ItemDoPedido {
  sku: string;
  produto: string;
  quantidade: number;
  /** Preço unitário, na moeda do provider. */
  preco: number;
}

export interface Pedido {
  codigo: string;
  cliente: string;
  cidade: string;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  itens: ItemDoPedido[];
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  cidade: "Goiânia, GO",
  criadoEm: "2026-03-09T14:30:00",
  itens: [
    { sku: "ARZ-5KG", produto: "Arroz tipo 1, 5 kg", quantidade: 20, preco: 27.9 },
    { sku: "FEJ-1KG", produto: "Feijão carioca, 1 kg", quantidade: 30, preco: 8.49 },
    { sku: "OLE-900", produto: "Óleo de soja, 900 ml", quantidade: 24, preco: 7.99 },
    { sku: "CAF-500", produto: "Café torrado e moído, 500 g", quantidade: 12, preco: 18.5 },
    { sku: "ACU-1KG", produto: "Açúcar cristal, 1 kg", quantidade: 25, preco: 4.79 },
    { sku: "MAC-500", produto: "Macarrão espaguete, 500 g", quantidade: 40, preco: 4.29 },
  ],
};

/** Soma dos itens (quantidade × preço). */
export function totalDoPedido({ itens }: Pedido): number {
  return itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
}
`,v=`import { CurrencyField, Page, TextareaField, toast } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

interface Politica {
  freteGratisAcima: number | undefined;
  regras: string | undefined;
}

const salva: Politica = {
  freteGratisAcima: 299.9,
  regras: "Pedidos confirmados até as 14h saem no mesmo dia útil; depois disso, no dia seguinte.",
};

// Simula a ida ao servidor.
const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function PoliticaDeFrete() {
  const [gravada, setGravada] = useState(salva);
  const [rascunho, setRascunho] = useState(salva);
  const alterada =
    rascunho.freteGratisAcima !== gravada.freteGratisAcima || rascunho.regras !== gravada.regras;
  return (
    <Page
      title="Política de frete"
      icon={<TruckIcon aria-hidden />}
      description="Mude um campo: a barra de salvar aparece no pé."
      width="narrow"
      saveBar={{
        dirty: alterada,
        onDiscard: () => setRascunho(gravada),
        // Devolver a \`Promise\` mostra "salvando" até ela terminar.
        onSave: async () => {
          await esperar(900);
          setGravada(rascunho);
          toast.success("Política de frete salva");
        },
      }}
    >
      <div className="flex flex-col gap-4">
        <CurrencyField
          label="Frete grátis acima de"
          value={rascunho.freteGratisAcima}
          onChange={(valor) => setRascunho((atual) => ({ ...atual, freteGratisAcima: valor }))}
        />
        <TextareaField
          label="Regras de despacho"
          value={rascunho.regras}
          onChange={(valor) => setRascunho((atual) => ({ ...atual, regras: valor }))}
        />
      </div>
    </Page>
  );
}
`,y=`import { Breadcrumbs, Chip, Page, toast, useFormat } from "@geminexus/reactify";
import { PrinterIcon, TruckIcon, UserIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { ItensDoPedido } from "./itens-do-pedido";
import { pedido } from "./pedido";

type Situacao = "separacao" | "despachado" | "cancelado";

const carimbos = {
  separacao: { rotulo: "Em separação", cor: "progress" },
  despachado: { rotulo: "Despachado", cor: "success" },
  cancelado: { rotulo: "Cancelado", cor: "neutral" },
} as const;

export default function RegistroDoPedido() {
  const [situacao, setSituacao] = useState<Situacao>("separacao");
  const { formatDate } = useFormat();
  const aberto = situacao === "separacao";
  const carimbo = carimbos[situacao];
  return (
    <Page
      breadcrumbs={
        <Breadcrumbs items={[{ label: "Pedidos", href: "#pedidos" }, { label: pedido.codigo }]} />
      }
      // O \`&nbsp;\` prende o "·" ao nome: o "·" não começa a segunda linha.
      title={<>{pedido.cliente}&nbsp;· reposição de março</>}
      meta={
        <>
          <span className="font-mono text-foreground">{pedido.codigo}</span>
          <Chip variant="stamp" density="compact" color={carimbo.cor}>
            {carimbo.rotulo}
          </Chip>
          <span className="tabular-nums">{formatDate(pedido.criadoEm, "datetime")}</span>
        </>
      }
      description={\`Entrega em \${pedido.cidade}, pela transportadora da rota 3.\`}
      primaryAction={{
        id: "despachar",
        label: "Despachar",
        icon: <TruckIcon aria-hidden />,
        disabled: aberto ? false : "O pedido já saiu da separação.",
        onSelect: () => {
          setSituacao("despachado");
          toast.success(\`Pedido \${pedido.codigo} despachado\`);
        },
      }}
      actions={[
        {
          id: "cliente",
          label: "Abrir cliente",
          icon: <UserIcon aria-hidden />,
          href: "#clientes",
        },
        {
          id: "imprimir",
          label: "Imprimir",
          icon: <PrinterIcon aria-hidden />,
          onSelect: () => toast("Etiqueta enviada à impressora"),
        },
        {
          id: "cancelar",
          label: "Cancelar pedido",
          icon: <XIcon aria-hidden />,
          destructive: true,
          disabled: aberto ? false : "Só dá para cancelar um pedido em separação.",
          confirm: {
            title: \`Cancelar o pedido \${pedido.codigo}?\`,
            description: "Os itens voltam ao estoque e o cliente recebe um e-mail.",
          },
          onSelect: () => setSituacao("cancelado"),
        },
      ]}
    >
      <ItensDoPedido pedido={pedido} />
    </Page>
  );
}
`,b=`import { Chip, DescriptionList, Page, useFormat } from "@geminexus/reactify";

import { pedido } from "./pedido";

export default function OrderDetail() {
  const { formatDate, formatNumber } = useFormat();
  const total = pedido.itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
  return (
    <Page
      // O voltar leva à lista de onde a pessoa veio; o rótulo diz para onde.
      back={{ href: "#pedidos", label: "Pedidos" }}
      // A linha acima do título diz o que é o registro aberto.
      eyebrow="Pedido"
      title={pedido.codigo}
      meta={
        <>
          <Chip variant="tonal" color="warning">
            Em separação
          </Chip>
          <span>{formatDate(pedido.criadoEm, "datetime")}</span>
        </>
      }
      primaryAction={{ id: "dispatch", label: "Despachar", onSelect: () => {} }}
    >
      <DescriptionList
        items={[
          { label: "Cliente", value: pedido.cliente },
          { label: "Cidade", value: pedido.cidade },
          { label: "Itens", value: formatNumber("integer", pedido.itens.length) },
          { label: "Total", value: formatNumber("currency", total) },
        ]}
      />
    </Page>
  );
}
`,x=u(),S=[{codigo:`#4821`,cliente:`Mercado Bom Preço`,status:`Aguardando`,cor:`warning`,total:`R$ 1.249,90`},{codigo:`#4820`,cliente:`Padaria Trigo Fino`,status:`Em separação`,cor:`progress`,total:`R$ 386,00`},{codigo:`#4819`,cliente:`Café Serra Azul`,status:`Entregue`,cor:`success`,total:`R$ 2.180,50`}],C=(0,x.jsx)(e,{items:[{label:`Vendas`,href:`#vendas`},{label:`Pedidos`}]});function w(e){return(0,x.jsx)(`div`,{className:`w-full rounded-lg bg-background`,children:(0,x.jsx)(r,{...e,slots:{title:l()},breadcrumbs:C,title:`Pedidos`,icon:(0,x.jsx)(o,{"aria-hidden":!0}),description:`32 pedidos abertos, 3 aguardando aprovação.`,primaryAction:{id:`novo`,label:`Novo pedido`,icon:(0,x.jsx)(a,{"aria-hidden":!0}),onSelect:()=>{}},actions:[{id:`exportar`,label:`Exportar`,icon:(0,x.jsx)(i,{"aria-hidden":!0}),onSelect:()=>{}}],children:(0,x.jsx)(`p`,{className:`m-0 text-body text-muted-foreground`,children:`A lista de pedidos entra aqui.`})})})}var T=c({name:`Page`,slug:`page`,category:`casca`,summary:`A estrutura de uma página do app: trilha, cabeçalho com título e ações, avisos, abas, conteúdo e a barra de salvar.`,thumbnail:(0,x.jsx)(`div`,{className:`w-[34rem] rounded-xl border border-border bg-background py-4`,children:(0,x.jsx)(r,{breadcrumbs:(0,x.jsx)(e,{items:[{label:`Vendas`},{label:`Pedidos`}]}),title:`Pedidos`,icon:(0,x.jsx)(o,{"aria-hidden":!0}),primaryAction:{id:`novo`,label:`Novo pedido`,icon:(0,x.jsx)(a,{"aria-hidden":!0}),onSelect:()=>{}},actions:[{id:`exportar`,label:`Exportar`,icon:(0,x.jsx)(i,{"aria-hidden":!0}),onSelect:()=>{}}],slots:{title:({title:e})=>(0,x.jsx)(`p`,{className:`m-0 text-heading text-foreground`,children:e})},children:(0,x.jsx)(`ul`,{className:`m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0 text-ui`,children:S.map(e=>(0,x.jsxs)(`li`,{className:`flex items-center gap-3 px-3 py-2`,children:[(0,x.jsx)(`span`,{className:`font-mono text-meta`,children:e.codigo}),(0,x.jsx)(`span`,{className:`flex-1`,children:e.cliente}),(0,x.jsx)(t,{density:`compact`,color:e.cor,children:e.status}),(0,x.jsx)(`span`,{className:`tabular-nums`,children:e.total})]},e.codigo))})})}),thumbnailScale:.33,usage:{component:w,children:`<ListaDePedidos />`,codeProps:{title:`"Pedidos"`},controls:[{prop:`headerVariant`,kind:`segment`,options:[`plain`,`surface`]},{prop:`divider`,kind:`segment`,options:[`line`,`none`]},{prop:`actionsPlacement`,kind:`segment`,options:[`title`,`below`]},{prop:`breadcrumbsPlacement`,kind:`segment`,options:[`top`,`bottom`]}]},api:[`Page`,`PageHeader`],anatomy:{parts:n,labels:{header:`Cabeçalho`,breadcrumbs:`Trilha`,back:`Voltar`,eyebrow:`Linha acima do título`,icon:`Placa do ícone`,title:`Título`,meta:`Código e carimbo`,description:`Descrição`,actions:`Ações`,alerts:`Avisos`,tabs:`Abas`,content:`Conteúdo`},render:e=>(0,x.jsx)(r,{classNames:e,slots:{title:l(e.title)},breadcrumbs:C,back:{href:`#pedidos`,label:`Pedidos`},eyebrow:`Pedido`,icon:(0,x.jsx)(o,{"aria-hidden":!0}),title:`Pedido 4F2A9C`,meta:(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(`span`,{className:`font-mono text-foreground`,children:`4F2A9C`}),(0,x.jsx)(t,{variant:`stamp`,density:`compact`,color:`progress`,children:`Em separação`})]}),description:`Mercado Bom Preço · 6 itens`,primaryAction:{id:`aprovar`,label:`Aprovar`,onSelect:()=>{}},alerts:[{id:`atraso`,tone:`warning`,title:`A coleta atrasou 2 horas.`}],tabs:{label:`Seções do pedido`,tabs:[{value:`itens`,label:`Itens`},{value:`entrega`,label:`Entrega`}]},className:`w-[36rem] max-w-full`,children:(0,x.jsx)(`p`,{className:`m-0 text-body`,children:`Arroz, feijão, óleo, café, açúcar e macarrão.`})})},members:[{name:`PageHeader`,text:"O cabeçalho da `Page` sozinho, com as mesmas props: para uma tela que monta o próprio corpo e quer o título, o carimbo e as ações no padrão do app.",example:s(`page-cabecalho-da-fatura`,{"cabecalho-da-fatura.tsx":f},{layout:`app`,height:`content`})}],guide:{props:[{title:`Cabeçalho do registro`,text:"A trilha no topo; ao lado do título, o `meta` com o código e o carimbo do estado; a `primaryAction` sempre à vista e as `actions` na barra, com a destrutiva no menu e a confirmação. Despache ou cancele: o carimbo muda e as ações dizem por que ficaram desabilitadas. Abaixo de 640px (`sm`), as ações descem para baixo do título.",example:s(`page-registro-do-pedido`,{"registro-do-pedido.tsx":y,"itens-do-pedido.tsx":h,"pedido.ts":_},{layout:`app`,height:`content`})},{title:`Voltar e linha de contexto`,text:"Na página de detalhe, `back` põe acima do título o link para a lista de onde a pessoa veio: um texto é o destino (o rótulo é “Voltar”, das mensagens) e o objeto dá o rótulo que diz para onde volta. É um link de verdade, pelo `linkRenderer`. `eyebrow` é a linha curta acima do título, com a categoria ou o tipo do registro. Os dois são mais leves que a trilha e cabem melhor no celular; a `breadcrumbs` segue sendo o caminho inteiro.",example:s(`page-voltar-e-contexto`,{"voltar-e-contexto.tsx":b,"pedido.ts":_},{layout:`app`,height:`content`})},{title:`Avisos e abas`,text:"`alerts` fica entre o cabeçalho e as `tabs`, que recebem a config do `Tabs` com o conteúdo de cada aba. Registre o pagamento: o aviso sai e a fatura deixa a aba Faturas.",example:s(`page-cliente-com-abas`,{"cliente-com-abas.tsx":m},{layout:`app`,height:`content`})},{title:`Largura`,text:"`width` limita o conteúdo e o centra: `full` (padrão) ocupa tudo, `contained` vai até 1152px e `narrow` até 768px, bom para ajustes e formulários; num quadro mais estreito que 1152px, `contained` ocupa o mesmo que `full`. As calhas laterais (16px abaixo de 768px, `md`; 32px dele para cima) ficam fora do limite.",example:s(`page-largura`,{"largura.tsx":g},{layout:`app`,height:`content`})},{title:`Cabeçalho preso`,text:"`stickyHeader` prende o cabeçalho no topo do contêiner que rola (no app, o `main` do `AppShell`) e o fundo cobre o que passa por baixo. Para trocar o cabeçalho inteiro, `slots.header` recebe o título, as ações e o `stuck` e mantém o fixar no topo e a medida da altura. Role a lista.",example:s(`page-cabecalho-preso`,{"cabecalho-preso.tsx":p},`app`)},{title:`Barra de salvar`,text:'`saveBar` mostra a `SaveBar` no pé enquanto `dirty` for verdadeiro: Descartar chama o `onDiscard` e o `onSave` que devolve uma `Promise` mostra salvando até ela terminar. `placement: "top"` põe a barra no topo.',example:s(`page-politica-de-frete`,{"politica-de-frete.tsx":v},{layout:`app`,height:`content`})},{title:`Preencher a altura`,text:"`fill` ocupa a altura do contêiner e entrega ao conteúdo o espaço que sobra: uma conversa, um editor, um quadro. O pai precisa ter altura definida.",example:s(`page-atendimento`,{"atendimento.tsx":d},`app`)}],examples:[]},a11y:{notes:["O título é o `h1` da página; use um título por página e comece as seções do conteúdo no `h2` (`Card` com `headingLevel={2}`).","A trilha é uma `nav` com nome, e o último item, a página aberta, tem `aria-current`.","O ícone ao lado do título é decorativo: passe-o com `aria-hidden`.","Os avisos de `alerts` são `Alert` do kit: o tom vem com ícone e texto, não só com cor.","Um contêiner que rola sem nada focável dentro precisa de `tabIndex={0}` e de um nome, para rolar pelo teclado; dentro do `AppShell`, o `main` já cuida disso."]},related:[`AppShell`,`SplitLayout`,`SaveBar`],whenToUse:`Use em toda página dentro do \`AppShell\`.

- Dentro de um diálogo ou painel lateral, use o título do próprio **Dialog** ou da **Drawer**.
- Para um formulário curto com salvar e cancelar, prefira o **FormDialog**.`});export{T as default};