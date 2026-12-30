import{n as e,t}from"./skeleton-ujyHw3iN.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import { Skeleton } from "@geminexus/reactify";

export default function PlainBlock() {
  return (
    // O bloco simples é decorativo: quem o usa anuncia o carregamento.
    <div role="status" aria-label="Carregando produto" className="flex w-full max-w-sm gap-4">
      <Skeleton className="size-20 shrink-0 rounded-lg" />
      <div className="flex flex-1 flex-col gap-2 pt-1">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-2 h-6 w-24" />
      </div>
    </div>
  );
}
`,o=`export interface Delivery {
  id: string;
  order: string;
  customer: string;
  city: string;
  window: string;
}

export const deliveries: Delivery[] = [
  { id: "e1", order: "4821", customer: "Mercado Bom Preço", city: "Campinas", window: "8h–10h" },
  { id: "e2", order: "4820", customer: "Padaria Trigo Fino", city: "Sorocaba", window: "10h–12h" },
  { id: "e3", order: "4818", customer: "Café Serra Azul", city: "Jundiaí", window: "13h–15h" },
  { id: "e4", order: "4815", customer: "Oficina do Bairro", city: "Valinhos", window: "15h–17h" },
];
`,s=`import { Button, Card, Skeleton } from "@geminexus/reactify";
import { RefreshCwIcon, TruckIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { deliveries } from "./entregas";

export default function TodayDeliveries() {
  const [loading, setLoading] = useState(true);

  // A busca de mentira do exemplo: as entregas chegam em 1,5 s.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Card
      title="Entregas de hoje"
      className="w-full max-w-md"
      headerActions={
        <Button
          size="sm"
          variant="text"
          prependIcon={<RefreshCwIcon aria-hidden />}
          disabled={loading ? "As entregas estão carregando." : undefined}
          onClick={() => setLoading(true)}
        >
          Recarregar
        </Button>
      }
    >
      {/* O esqueleto tem a forma da lista: quatro itens com o círculo à esquerda. */}
      <Skeleton preset="list" rows={4} avatar loading={loading} aria-label="Carregando entregas">
        <ul className="flex flex-col">
          {deliveries.map((delivery) => (
            <li key={delivery.id} className="flex items-center gap-3 py-2.5">
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
              >
                <TruckIcon className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="text-ui font-medium break-words">
                  Pedido #{delivery.order} · {delivery.customer}
                </span>
                <span className="text-meta text-muted-foreground tabular-nums">
                  {delivery.window} · {delivery.city}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Skeleton>
    </Card>
  );
}
`,c=`import { Button, FormBuilder, Skeleton, toast } from "@geminexus/reactify";
import { useState } from "react";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(1, "Informe o nome."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string().optional(),
  city: z.string().optional(),
});

export default function FormSkeleton() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar o cliente" : "Carregar de novo"}
      </Button>
      {/* Quatro campos, dois por linha a partir de 768px, e o botão de salvar. */}
      <Skeleton
        preset="form"
        fields={4}
        columns={2}
        loading={loading}
        aria-label="Carregando o cliente"
      >
        <FormBuilder
          schema={customerSchema}
          defaultValues={{
            name: "Mercado Bom Preço",
            email: "compras@bompreco.com.br",
            phone: "31999990000",
            city: "Belo Horizonte",
          }}
          fields={[
            { name: "name", type: "text", label: "Nome", colSpan: { base: 12, md: 6 } },
            {
              name: "email",
              type: "text",
              inputType: "email",
              label: "E-mail",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "phone",
              type: "text",
              label: "Telefone",
              mask: "phone",
              colSpan: { base: 12, md: 6 },
            },
            { name: "city", type: "text", label: "Cidade", colSpan: { base: 12, md: 6 } },
          ]}
          submitLabel="Salvar cliente"
          onSubmit={() => {
            toast.success("Cliente salvo");
          }}
        />
      </Skeleton>
    </div>
  );
}
`,l=`import { Button, Metric, Skeleton } from "@geminexus/reactify";
import { useState } from "react";

// O cartão de cada métrica: o mesmo com o esqueleto e com o número.
const card = "rounded-lg border border-border bg-card p-4";

export default function MetricSkeletons() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full flex-col gap-3">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar os números" : "Carregar de novo"}
      </Button>
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
        {/* O esqueleto liga o que a métrica real mostra: o selo e o gráfico. */}
        <div className={card}>
          <Skeleton preset="metric" delta loading={loading} aria-label="Carregando a receita">
            <Metric
              label="Receita no mês"
              value={48_200}
              format="currency"
              delta={{ value: 0.12, format: "percent", goodWhen: "up" }}
            />
          </Skeleton>
        </div>
        <div className={card}>
          <Skeleton
            preset="metric"
            delta
            sparkline
            loading={loading}
            aria-label="Carregando os pedidos"
          >
            <Metric
              label="Pedidos"
              value={1_284}
              delta={{ value: 96, goodWhen: "up" }}
              sparkline={[980, 1_040, 1_010, 1_120, 1_190, 1_160, 1_284]}
            />
          </Skeleton>
        </div>
        <div className={card}>
          <Skeleton preset="metric" loading={loading} aria-label="Carregando o estoque">
            <Metric label="Produtos sem estoque" value={7} />
          </Skeleton>
        </div>
      </div>
    </div>
  );
}
`,u=`import { Button, Card, Skeleton } from "@geminexus/reactify";
import { useState } from "react";

export default function SkeletonWrapper() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar o pedido" : "Carregar de novo"}
      </Button>
      {/* Carregando, o preset no lugar; pronto, só o conteúdo, sem a região que anuncia. */}
      <Skeleton preset="card" lines={2} loading={loading}>
        <Card title="Pedido #4821" subtitle="Mercado Bom Preço">
          <p className="text-ui text-muted-foreground">
            14 itens, entrega prevista para sexta-feira.
          </p>
        </Card>
      </Skeleton>
    </div>
  );
}
`,d=`import { Skeleton } from "@geminexus/reactify";

export default function Presets() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-6">
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">text</p>
        <Skeleton preset="text" lines={4} />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">list, com avatar</p>
        <Skeleton preset="list" rows={3} avatar />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">card, com avatar</p>
        <Skeleton preset="card" lines={2} avatar />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">avatar</p>
        <Skeleton preset="avatar" />
      </section>
    </div>
  );
}
`,f=`import { Skeleton } from "@geminexus/reactify";

export default function InvoiceTableSkeleton() {
  return (
    // O preset \`table\` mede o contêiner: abaixo de 768px (o \`cardBelow\` padrão), vira cartões.
    <div className="w-full">
      <Skeleton
        preset="table"
        rows={4}
        aria-label="Carregando faturas"
        columns={[
          { header: "Fatura", width: "5rem" },
          { header: "Cliente", width: "12rem" },
          { header: "Vencimento", width: "6.5rem" },
          { header: "Valor", width: "5rem", align: "end" },
          { width: "2.25rem", height: "2.25rem", align: "end", shrink: true },
        ]}
      />
    </div>
  );
}
`,p=`import { Skeleton } from "@geminexus/reactify";

export default function ProductGridLoading() {
  return (
    // Os blocos saem como irmãos: a grade de fora dá as colunas e o espaço.
    <div
      role="status"
      aria-label="Carregando produtos"
      className="grid w-full max-w-xl grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4"
    >
      <Skeleton count={6} className="h-32 rounded-lg" />
    </div>
  );
}
`,m=i();function h({preset:e,avatar:n}){return(0,m.jsx)(`div`,{className:`w-80 max-w-full`,children:e===`list`||e===`card`?(0,m.jsx)(t,{preset:e,avatar:n}):(0,m.jsx)(t,{preset:e})})}var g=r({name:`Skeleton`,slug:`skeleton`,category:`feedback`,summary:`O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela, avatar, métrica ou formulário.`,thumbnail:(0,m.jsx)(`div`,{className:`w-80`,children:(0,m.jsx)(t,{preset:`card`,avatar:!0,lines:2})}),thumbnailScale:.7,usage:{component:h,controls:[{prop:`preset`,kind:`segment`,options:[`list`,`card`,`text`,`table`,`avatar`,`metric`,`form`],initial:`list`},{prop:`avatar`,kind:`switch`,label:`avatar (list e card)`}]},api:[`Skeleton`],anatomy:{parts:e,labels:{block:`Forma que pulsa`},render:e=>(0,m.jsx)(`div`,{className:`w-72`,children:(0,m.jsx)(t,{preset:`card`,avatar:!0,lines:2,classNames:e})})},guide:{props:[{title:`Presets`,text:"Com `preset`, o esqueleto é o lugar de uma região inteira e anuncia “Carregando” ao leitor de tela. `text` e `card` contam `lines`; `list` conta `rows`; `list` e `card` aceitam `avatar`.",example:n(`skeleton-presets`,{"presets.tsx":d})},{title:`Tabela com as colunas reais`,text:'Em `columns`, a descrição das colunas da tabela (cabeçalho e largura) dá ao esqueleto a forma dela; `align: "end"` encosta o traço à direita e `height` dá a altura de um controle. Abaixo do `cardBelow` (padrão `md`, 768px de contêiner), vira cartões, como a `DataTable`; a `density` aceita valor por breakpoint.',example:n(`skeleton-tabela`,{"tabela.tsx":f},`wide`)},{title:`Métrica`,text:"`metric` tem a caixa da **Metric**: o rótulo e o valor nas mesmas linhas de texto. `delta` e `sparkline` guardam o lugar do selo e do gráfico que a métrica real mostra; `size` e `layout` são os dela. Use quando o rótulo também vem da busca; com o rótulo já conhecido, o `loading` da própria `Metric` basta.",example:n(`skeleton-metricas`,{"metricas.tsx":l},`wide`)},{title:`Formulário`,text:"`form` desenha `fields` pares de rótulo e campo e a linha de ações (`actions` botões; `0` tira). O campo tem a altura do campo real na densidade em vigor. `columns` põe os campos lado a lado a partir de `md` (768px da tela ou, dentro de uma `Drawer` ou de um painel do `SplitLayout`, do contêiner); abaixo disso, um por linha, como o `FormBuilder`.",example:n(`skeleton-formulario`,{"formulario.tsx":c},`wide`)},{title:`Envoltório`,text:"Com `children`, o preset guarda o lugar do conteúdo: com `loading`, desenha o esqueleto; sem, só o conteúdo, sem a região que anuncia.",example:n(`skeleton-envoltorio`,{"envoltorio.tsx":u})},{title:`Bloco simples`,text:'Sem `preset`, é só a forma, no tamanho do `className`, e decorativa: quem a usa anuncia o carregamento (aqui, a região com `role="status"`).',example:n(`skeleton-bloco-simples`,{"bloco-simples.tsx":a})},{title:`Vários blocos iguais`,text:"No bloco simples, `count` desenha a mesma forma várias vezes, como irmãos: os seis cartões de uma grade, as linhas de uma lista própria. O contêiner de fora dá as colunas e o espaço entre eles.",example:n(`skeleton-varios-blocos`,{"varios-blocos.tsx":p})}],examples:[{title:`Carregamento de uma lista`,text:"As entregas do dia chegam depois de 1,5 s; até lá, quatro itens de esqueleto no lugar delas. Clique em Recarregar. A `List` e a `DataTable` já trazem o esqueleto pelo `loading` delas; o preset serve à lista que o app desenha.",example:n(`skeleton-entregas-do-dia`,{"entregas-do-dia.tsx":s,"entregas.ts":o})}]},a11y:{notes:['O preset é uma região `role="status"` com o nome “Carregando”; um `aria-label` próprio (“Carregando entregas”) troca o nome. As formas ficam fora do leitor de tela.',`O bloco simples não anuncia nada: ponha-o numa região que anuncie.`]},related:[`QueryState`,`Progress`],whenToUse:"Use quando se conhece a forma do conteúdo que vem: o esqueleto copia essa forma, e a tela não salta quando ele chega.\n\n- Para a ação em andamento de um botão, use o `loading` do **Button**.\n- Para uma tarefa longa com porcentagem, use o **Progress**.\n- Para uma busca com vazio e erro, o **QueryState** já desenha o esqueleto.\n- O `FormBuilder` com `loadDefaults` e a `Metric` com `loading` já trazem o próprio esqueleto; os presets `form` e `metric` servem à tela que ainda não montou a peça."});export{g as default};