import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{a as t}from"./components-CU5ehERa.js";import{Sn as n,bn as r}from"./base-ui-D1DvZW_E.js";import{n as i}from"./lib-D70WCAxn.js";import{Wt as a,ct as o}from"./kit-provider-BnH491zx.js";import{s}from"./preload-helper-k0ddOplx.js";import{r as c}from"./define-144l1Jj-.js";import{t as l}from"./doc-example-BVxsF47F.js";var u=e(n(),1),d=r();function f(e){let[t,n]=(0,u.useState)();return(0,u.useEffect)(()=>{let t=e?.firstElementChild;if(!t)return;let r=[...t.attributes].filter(e=>e.name!==`class`&&e.name!==`style`).map(e=>e.value===``?e.name:`${e.name}="${e.value}"`);n(`<${[t.tagName.toLowerCase(),...r].join(` `)}>`)},[e]),t}function p({code:e,element:t}){let{messages:n}=s(),[r,i]=(0,u.useState)(null),a=f(r);return(0,d.jsxs)(`tr`,{className:`border-t border-border align-middle`,children:[(0,d.jsx)(`td`,{className:`px-3 py-3`,children:(0,d.jsx)(`code`,{className:`font-mono text-meta [overflow-wrap:anywhere]`,children:e})}),(0,d.jsx)(`td`,{className:`px-3 py-3`,children:(0,d.jsx)(`div`,{ref:i,className:`flex`,children:t})}),(0,d.jsx)(`td`,{className:`px-3 py-3`,children:(0,d.jsx)(`code`,{className:`font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground`,children:a??n.foundations.composition.pending})})]})}function m(){let{messages:e}=s(),t=e.foundations.composition,n=(0,d.jsx)(o,{"aria-hidden":!0});return(0,d.jsx)(`div`,{role:`region`,"aria-label":t.caption,tabIndex:0,className:`my-4 overflow-x-auto rounded-lg border border-border focus-visible:focus-outline`,children:(0,d.jsxs)(`table`,{className:`w-full min-w-[40rem] table-fixed border-collapse text-ui`,children:[(0,d.jsx)(`caption`,{className:`sr-only`,children:t.caption}),(0,d.jsxs)(`colgroup`,{children:[(0,d.jsx)(`col`,{className:`w-[38%]`}),(0,d.jsx)(`col`,{className:`w-52`}),(0,d.jsx)(`col`,{})]}),(0,d.jsx)(`thead`,{className:`bg-muted text-meta text-muted-foreground`,children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{scope:`col`,className:`px-3 py-2 text-start font-medium`,children:t.columns.written}),(0,d.jsx)(`th`,{scope:`col`,className:`px-3 py-2 text-start font-medium`,children:t.columns.element}),(0,d.jsx)(`th`,{scope:`col`,className:`px-3 py-2 text-start font-medium`,children:t.columns.dom})]})}),(0,d.jsxs)(`tbody`,{children:[(0,d.jsx)(p,{code:`<Button>`,element:(0,d.jsx)(a,{prependIcon:n,children:t.sample})}),(0,d.jsx)(p,{code:`<Button href="#o-que-vai-para-o-dom">`,element:(0,d.jsx)(a,{href:`#o-que-vai-para-o-dom`,prependIcon:n,children:t.sample})}),(0,d.jsx)(p,{code:`<Button nativeButton={false} render={<span />}>`,element:(0,d.jsx)(a,{nativeButton:!1,render:(0,d.jsx)(`span`,{}),prependIcon:n,children:t.sample})})]})]})})}var h=`import { Button, Dialog, List, toast } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

const carriers = [
  { id: "expressa", name: "Expressa Sul", detail: "Entrega amanhã · R$ 38,00" },
  { id: "rodovia", name: "Rodovia Cargas", detail: "Entrega em 3 dias úteis · R$ 21,50" },
  { id: "retirada", name: "Retirada na loja", detail: "Pronto hoje às 16h · sem custo" },
];

export default function ChooseCarrier() {
  const [carrier, setCarrier] = useState(carriers[1]);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-body">
        Pedido #4820 · <span className="font-medium">{carrier.name}</span>
      </p>
      <Dialog
        title="Trocar a transportadora"
        description="A etiqueta é gerada de novo com a escolhida."
        trigger={<Button prependIcon={<TruckIcon aria-hidden />}>Trocar</Button>}
      >
        {/* O conteúdo recebe \`close\`: a escolha fecha o diálogo, sem estado de aberto no app. */}
        {({ close }) => (
          <List
            label="Transportadoras"
            divider="line"
            items={carriers}
            render={(item) => ({
              id: item.id,
              title: item.name,
              description: item.detail,
              selected: item.id === carrier.id,
              onClick: () => {
                setCarrier(item);
                toast.success(\`Pedido #4820 vai por \${item.name}\`);
                close();
              },
            })}
          />
        )}
      </Dialog>
    </div>
  );
}
`,g=`import { Button } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const rows = [
  ["pedido", "cliente", "total"],
  ["4821", "Mercado Bom Preço", "1249,90"],
  ["4820", "Padaria Trigo Fino", "386,00"],
  ["4819", "Café Serra Azul", "2180,50"],
];
const csv = rows.map((row) => row.join(";")).join("\\n");

export default function DownloadOrders() {
  return (
    <Button
      variant="outlined"
      prependIcon={<DownloadIcon aria-hidden />}
      // O \`href\` do Button não baixa arquivo: o \`<a download>\` entra pelo
      // \`render\`, com o visual e o foco do Button. Fora do \`<button>\`, passe
      // \`nativeButton={false}\`.
      nativeButton={false}
      render={
        <a
          href={\`data:text/csv;charset=utf-8,\${encodeURIComponent(csv)}\`}
          download="pedidos-de-hoje.csv"
        />
      }
    >
      Baixar pedidos em CSV
    </Button>
  );
}
`,_=`import { Toggle } from "@geminexus/reactify/primitives";
import { PinIcon } from "lucide-react";

export default function PinOrder() {
  return (
    <Toggle
      variant="outline"
      // A função recebe as props da peça e o estado dela. Espalhe sempre as
      // \`props\`: sem elas, somem o foco, o teclado e o \`aria-pressed\`.
      render={(props, state) => (
        <button {...props} type="button">
          <PinIcon aria-hidden className={state.pressed ? "fill-current" : undefined} />
          {state.pressed ? "Fixado no topo" : "Fixar no topo"}
        </button>
      )}
    />
  );
}
`,v=`import { Button, ChipGroup, Popover, Tooltip } from "@geminexus/reactify";
import { PrinterIcon, SlidersHorizontalIcon } from "lucide-react";

const statuses = [
  { value: "awaitingPayment", label: "Aguardando pagamento" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
];

export default function ListToolbar() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* O Button vira o gatilho do Popover: sem \`<button>\` a mais em volta. */}
      <Popover
        title="Filtrar pedidos"
        description="Mostre só as situações marcadas."
        trigger={<Button prependIcon={<SlidersHorizontalIcon aria-hidden />}>Filtros</Button>}
      >
        <ChipGroup label="Situação" items={statuses} defaultValue={["picking"]} multiple filter />
      </Popover>
      {/* A dica abre no foco e no mouse do próprio botão. */}
      <Tooltip content="Imprimir as etiquetas dos pedidos marcados">
        <Button size="icon" aria-label="Imprimir etiquetas">
          <PrinterIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  );
}
`,y={toc:[{id:`o-que-vai-para-o-dom`,title:`O que vai para o DOM`,level:2},{id:`elemento`,title:`Elemento`,level:2},{id:`botão-que-baixa-um-arquivo`,title:`Botão que baixa um arquivo`,level:3},{id:`função`,title:`Função`,level:2},{id:`fixar-no-topo`,title:`Fixar no topo`,level:3},{id:`peça-dentro-de-peça`,title:`Peça dentro de peça`,level:2},{id:`barra-da-lista-de-pedidos`,title:`Barra da lista de pedidos`,level:3},{id:`o-conteúdo-controla-a-peça`,title:`O conteúdo controla a peça`,level:2},{id:`trocar-a-transportadora`,title:`Trocar a transportadora`,level:3}]};function b(e){let t={code:`code`,h2:`h2`,p:`p`,...i(),...e.components};return(0,d.jsxs)(d.Fragment,{children:[(0,d.jsxs)(t.p,{children:[`As peças feitas sobre o Base UI aceitam `,(0,d.jsx)(t.code,{children:`render`}),`: ele troca o elemento que a peça desenha sem perder o comportamento nem o visual. Para navegar, prefira `,(0,d.jsx)(t.code,{children:`href`}),`, que passa pelo link do app; para mudar o visual, `,(0,d.jsx)(t.code,{children:`variant`}),`, `,(0,d.jsx)(t.code,{children:`color`}),` e `,(0,d.jsx)(t.code,{children:`density`}),`.`]}),`
`,(0,d.jsx)(t.h2,{id:`o-que-vai-para-o-dom`,children:`O que vai para o DOM`}),`
`,(0,d.jsxs)(t.p,{children:[`O mesmo Button pode virar três elementos: `,(0,d.jsx)(t.code,{children:`<button>`}),` sem nada, `,(0,d.jsx)(t.code,{children:`<a>`}),` com `,(0,d.jsx)(t.code,{children:`href`}),` e qualquer outro com `,(0,d.jsx)(t.code,{children:`render`}),` (`,(0,d.jsx)(t.code,{children:`render={<span />}`}),` desenha um `,(0,d.jsx)(t.code,{children:`<span role="button" tabindex="0">`}),`). O visual não muda, e no `,(0,d.jsx)(t.code,{children:`<span>`}),` o Base UI põe o papel e o foco de botão.`]}),`
`,(0,d.jsx)(m,{}),`
`,(0,d.jsx)(t.h2,{id:`elemento`,children:`Elemento`}),`
`,(0,d.jsxs)(t.p,{children:[(0,d.jsx)(t.code,{children:`render={<a … />}`}),`: a peça junta as props dela (classe, ARIA, eventos) às do elemento e desenha o elemento. Fora de um `,(0,d.jsx)(t.code,{children:`<button>`}),`, passe `,(0,d.jsx)(t.code,{children:`nativeButton={false}`}),`. Aqui o `,(0,d.jsx)(t.code,{children:`<a download>`}),` baixa os pedidos, coisa que o `,(0,d.jsx)(t.code,{children:`href`}),` do Button não faz.`]}),`
`,(0,d.jsx)(l,{title:`Botão que baixa um arquivo`,example:c(`composicao-elemento`,{"elemento.tsx":g}),id:`botão-que-baixa-um-arquivo`}),`
`,(0,d.jsx)(t.h2,{id:`função`,children:`Função`}),`
`,(0,d.jsxs)(t.p,{children:[(0,d.jsx)(t.code,{children:`render={(props, state) => …}`}),` quando o elemento depende do estado da peça. Espalhe sempre as `,(0,d.jsx)(t.code,{children:`props`}),`: sem elas, somem o foco, o teclado e o ARIA. O primitivo `,(0,d.jsx)(t.code,{children:`Toggle`}),` entrega `,(0,d.jsx)(t.code,{children:`state.pressed`}),`, e o ícone muda sem `,(0,d.jsx)(t.code,{children:`useState`}),`.`]}),`
`,(0,d.jsx)(l,{title:`Fixar no topo`,example:c(`composicao-funcao`,{"funcao.tsx":_}),id:`fixar-no-topo`}),`
`,(0,d.jsx)(t.h2,{id:`peça-dentro-de-peça`,children:`Peça dentro de peça`}),`
`,(0,d.jsxs)(t.p,{children:[`As sobreposições usam o `,(0,d.jsx)(t.code,{children:`render`}),` por dentro: o `,(0,d.jsx)(t.code,{children:`trigger`}),` do Popover e o filho do Tooltip viram o próprio gatilho, sem um `,(0,d.jsx)(t.code,{children:`<button>`}),` a mais em volta.`]}),`
`,(0,d.jsx)(l,{title:`Barra da lista de pedidos`,example:c(`composicao-gatilho`,{"gatilho.tsx":v}),id:`barra-da-lista-de-pedidos`}),`
`,(0,d.jsx)(t.h2,{id:`o-conteúdo-controla-a-peça`,children:`O conteúdo controla a peça`}),`
`,(0,d.jsxs)(t.p,{children:[`O conteúdo de dentro age na peça que o abriga sem estado no app: o `,(0,d.jsx)(t.code,{children:`Dialog`}),` e o `,(0,d.jsx)(t.code,{children:`Popover`}),` aceitam `,(0,d.jsx)(t.code,{children:`children`}),` como função e entregam `,(0,d.jsx)(t.code,{children:`close`}),`. Escolha a transportadora e o diálogo fecha.`]}),`
`,(0,d.jsx)(l,{title:`Trocar a transportadora`,example:c(`composicao-conteudo`,{"conteudo.tsx":h}),id:`trocar-a-transportadora`})]})}var x=t(function(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,d.jsx)(t,{...e,children:(0,d.jsx)(b,{...e})}):b(e)});export{x as default,y as handle};