import{n as e,t}from"./skeleton-BqRtV6id.js";import{r as n,t as r}from"./define-D4OSswxm.js";import{On as i}from"./base-ui-BfAuwm1M.js";var a=`import { Skeleton } from "@geminexus/reactify";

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
`,c=`import { Button, Card, Skeleton } from "@geminexus/reactify";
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
`,l=`import { Skeleton } from "@geminexus/reactify";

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
`,u=`import { Skeleton } from "@geminexus/reactify";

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
`,d=i();function f({preset:e,avatar:n}){return(0,d.jsx)(`div`,{className:`w-80 max-w-full`,children:e===`list`||e===`card`?(0,d.jsx)(t,{preset:e,avatar:n}):(0,d.jsx)(t,{preset:e})})}var p=r({name:`Skeleton`,slug:`skeleton`,category:`feedback`,summary:`O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela ou avatar.`,thumbnail:(0,d.jsx)(`div`,{className:`w-80`,children:(0,d.jsx)(t,{preset:`card`,avatar:!0,lines:2})}),thumbnailScale:.7,usage:{component:f,controls:[{prop:`preset`,kind:`segment`,options:[`list`,`card`,`text`,`table`,`avatar`],initial:`list`},{prop:`avatar`,kind:`switch`,label:`avatar (list e card)`}]},api:[`Skeleton`],anatomy:{parts:e,labels:{block:`Forma que pulsa`},render:e=>(0,d.jsx)(`div`,{className:`w-72`,children:(0,d.jsx)(t,{preset:`card`,avatar:!0,lines:2,classNames:e})})},guide:{props:[{title:`Presets`,text:"Com `preset`, o esqueleto é o lugar de uma região inteira e anuncia “Carregando” ao leitor de tela. `text` e `card` contam `lines`; `list` conta `rows`; `list` e `card` aceitam `avatar`.",example:n(`skeleton-presets`,{"presets.tsx":l})},{title:`Tabela com as colunas reais`,text:'Em `columns`, a descrição das colunas da tabela (cabeçalho e largura) dá ao esqueleto a forma dela; `align: "end"` encosta o traço à direita e `height` dá a altura de um controle. Abaixo do `cardBelow` (padrão `md`, 768px de contêiner), vira cartões, como a `DataTable`; a `density` aceita valor por breakpoint.',example:n(`skeleton-tabela`,{"tabela.tsx":u},`wide`)},{title:`Envoltório`,text:"Com `children`, o preset guarda o lugar do conteúdo: com `loading`, desenha o esqueleto; sem, só o conteúdo, sem a região que anuncia.",example:n(`skeleton-envoltorio`,{"envoltorio.tsx":c})},{title:`Bloco simples`,text:'Sem `preset`, é só a forma, no tamanho do `className`, e decorativa: quem a usa anuncia o carregamento (aqui, a região com `role="status"`).',example:n(`skeleton-bloco-simples`,{"bloco-simples.tsx":a})}],examples:[{title:`Carregamento de uma lista`,text:"As entregas do dia chegam depois de 1,5 s; até lá, quatro itens de esqueleto no lugar delas. Clique em Recarregar. A `List` e a `DataTable` já trazem o esqueleto pelo `loading` delas; o preset serve à lista que o app desenha.",example:n(`skeleton-entregas-do-dia`,{"entregas-do-dia.tsx":s,"entregas.ts":o})}]},a11y:{notes:['O preset é uma região `role="status"` com o nome “Carregando”; um `aria-label` próprio (“Carregando entregas”) troca o nome. As formas ficam fora do leitor de tela.',`O bloco simples não anuncia nada: ponha-o numa região que anuncie.`]},related:[`QueryState`,`Progress`],whenToUse:`Use quando se conhece a forma do conteúdo que vem: o esqueleto copia essa forma, e a tela não salta quando ele chega.

- Para a ação em andamento de um botão, use o \`loading\` do **Button**.
- Para uma tarefa longa com porcentagem, use o **Progress**.
- Para uma busca com vazio e erro, o **QueryState** já desenha o esqueleto.`});export{p as default};