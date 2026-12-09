import{n as e,t}from"./pagination-cJKTdja9.js";import{r as n,t as r}from"./define-144l1Jj-.js";import{bn as i}from"./base-ui-D1DvZW_E.js";var a=`import { Pagination } from "@geminexus/reactify";

const densities = ["compact", "default", "comfortable"] as const;

export default function Density() {
  return (
    <div className="flex w-full flex-col gap-5">
      {densities.map((density) => (
        <div key={density} className="flex flex-col gap-2">
          <code className="font-mono text-meta text-muted-foreground">{density}</code>
          <Pagination density={density} rounded="full" pageCount={9} defaultPage={3} />
        </div>
      ))}
    </div>
  );
}
`,o=`import { Pagination } from "@geminexus/reactify";

export default function PageWindow() {
  return (
    <div className="flex w-full flex-col gap-5">
      <Pagination pageCount={48} defaultPage={20} />
      {/* #region janela */}
      <Pagination pageCount={48} defaultPage={20} siblings={2} boundaries={2} showEdges />
      {/* #endregion */}
    </div>
  );
}
`,s=`import { Pagination } from "@geminexus/reactify";

const layouts = ["numbers", "edges", "compact", "arrows"] as const;

export default function Layouts() {
  return (
    <div className="flex w-full flex-col gap-5">
      {layouts.map((layout) => (
        <div key={layout} className="flex flex-col gap-2">
          <code className="font-mono text-meta text-muted-foreground">{layout}</code>
          <Pagination layout={layout} pageCount={24} defaultPage={7} />
        </div>
      ))}
    </div>
  );
}
`,c=`import { List, Pagination, useCollection, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { orders } from "./pedidos";

// Fora do render: o mesmo objeto a cada render.
const options = { defaultState: { pageSize: 8 } } as const;

/** Trocar de página leva 400 ms, como uma busca ao servidor. */
const fetchPage = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function OrderList() {
  const { formatNumber } = useFormat();
  const collection = useCollection(orders, options);
  const [loading, setLoading] = useState(false);
  // #region trocar
  const goToPage = async (page: number) => {
    setLoading(true);
    await fetchPage();
    collection.setPage(page);
    setLoading(false);
  };
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4">
      <List
        label="Pedidos"
        items={collection.items}
        loading={loading}
        render={(order) => ({
          id: order.id,
          title: order.customer,
          description: \`\${order.id} · \${order.status}\`,
          details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
        })}
      />
      {/* #region pagination */}
      <Pagination
        page={collection.page}
        pageCount={collection.pageCount}
        onPageChange={goToPage}
        disabled={loading}
        layout={{ mobile: "compact" }}
        className="self-center"
      />
      {/* #endregion */}
    </div>
  );
}
`,l=`// 47 pedidos da loja, do mais novo ao mais antigo.
const customers = [
  "Mercado Bom Preço",
  "Padaria Pão Quente",
  "Ana Beatriz Costa",
  "Armazém Santa Luzia",
  "Bruno Almeida",
  "Empório do Centro",
  "Carla Mendes Ribeiro",
];
const statuses = ["Em separação", "Despachado", "Entregue"] as const;

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: (typeof statuses)[number];
}

export const orders: Order[] = Array.from({ length: 47 }, (_, index) => ({
  id: \`#\${4821 - index}\`,
  customer: customers[index % customers.length],
  total: 89.9 + ((index * 137) % 1200),
  status: statuses[index % statuses.length],
}));
`,u=`import { Pagination } from "@geminexus/reactify";

export default function Summary() {
  return (
    <Pagination
      layout="compact"
      pageCount={14}
      defaultPage={3}
      // #region slot
      slots={{
        summary: ({ page, pageCount }) => (
          <span className="tabular-nums">
            Faturas {(page - 1) * 20 + 1}–{Math.min(page * 20, 271)} de 271 ·{" "}
            <span className="text-muted-foreground">
              página {page}/{pageCount}
            </span>
          </span>
        ),
      }}
      // #endregion
    />
  );
}
`,d=i();function f(e){return(0,d.jsx)(t,{...e,pageCount:24,defaultPage:7})}var p=r({name:`Pagination`,slug:`pagination`,category:`navegacao`,summary:`Troca a página de uma lista longa. Mostra a janela de números na tela larga e “Página X de Y” no celular, com alvo de toque de 44px.`,thumbnail:(0,d.jsx)(t,{pageCount:24,defaultPage:7}),thumbnailScale:.65,usage:{component:f,codeProps:{pageCount:`24`,defaultPage:`7`},controls:[{prop:`layout`,kind:`segment`,options:[`numbers`,`edges`,`compact`,`arrows`],initial:`numbers`,initialIsDefault:!0},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`showEdges`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`Pagination`],anatomy:{parts:e,labels:{first:`Primeira página`,prev:`Página anterior`,next:`Próxima página`,last:`Última página`,page:`Número de página`,current:`Página atual`,ellipsis:`Reticências`,summary:`Resumo “X de Y” (celular)`},render:e=>(0,d.jsx)(t,{pageCount:24,defaultPage:7,showEdges:!0,classNames:e})},guide:{props:[{title:`Layout`,text:"`numbers` (o padrão) mostra a janela de números a partir de 640px (`sm`) de tela, quando ela cabe na largura da peça; abaixo disso, ou numa coluna estreita, só anterior, “Página X de Y” e próxima. `edges` traz primeira e última; `compact`, o resumo entre as setas; `arrows`, só as setas, com o resumo lido pelo leitor de tela.",example:n(`pagination-layouts`,{"layouts.tsx":s},`wide`)},{title:`Janela de números`,text:"`siblings` é quantas páginas aparecem de cada lado da atual, e `boundaries`, quantas ficam coladas em cada ponta (as duas valem 1). As reticências nunca escondem uma página só. `showEdges` põe « e » nas pontas.",example:n(`pagination-janela`,{"janela.tsx":o},`wide`)},{title:`Densidade e raio`,text:"`density` dá a altura dos botões a partir de 640px (`sm`): 32, 36 ou 40px. Abaixo, o alvo de toque fica em 44px em qualquer densidade. `rounded` troca o raio.",example:n(`pagination-densidade`,{"densidade.tsx":a},`wide`)}],slots:[{title:`Resumo`,text:"O slot `summary` troca o texto “X de Y” em todo layout que o mostra; recebe `{ page, pageCount }` e o padrão.",example:n(`pagination-resumo`,{"resumo.tsx":u})}],examples:[{title:`Lista de pedidos`,text:"O `useCollection` corta a página e dá o `pageCount`; o `onPageChange` busca a página nova, e `disabled` trava os botões enquanto ela chega, com a atual ainda marcada. Abaixo de 768px (`mobile`), o `layout` vira `compact`.",example:n(`pagination-lista-de-pedidos`,{"lista-de-pedidos.tsx":c,"pedidos.ts":l},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Passa pelos botões, na ordem.`},{keys:[`Enter`,`Espaço`],action:`Vai à página do botão.`}],notes:["A paginação é um `nav` com nome (“Paginação”).",'A página atual traz `aria-current="page"`; cada número tem nome (“Página 3”).',`As setas têm nome (“Página anterior”, “Próxima página”).`,`Desabilitada, a página atual segue marcada e anunciada.`]},related:[`DataTable`,`List`],whenToUse:`Use quando a lista é longa e a pessoa precisa saber onde está ou voltar a uma página.

- Numa tabela, a **DataTable** já traz a paginação no rodapé.
- Para um feed que só desce, prefira carregar mais no fim.`});export{p as default};