import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{a as t}from"./components-CsAIZYM2.js";import{Fn as n,Nn as r}from"./base-ui-DhyQ_J3G.js";import{n as i}from"./lib-CfRc5yw9.js";import{r as a}from"./define-C6gg7Qwt.js";import{n as o,t as s}from"./details-DKWCI2QV.js";import{$ as c,Ct as l,L as u,Q as d,R as ee,St as te,Tt as ne,U as re,W as ie,X as ae,Y as oe,_t as f,at as p,bt as m,ct as h,dt as g,ft as _,gt as v,ht as y,it as b,lt as x,mt as S,nt as C,o as w,pt as T,q as E,rt as D,vt as O,wt as k,xt as A,yt as j,z as M}from"./i18n-By0H2G2G.js";import{t as N}from"./input-CA4GEL9M.js";import{t as P}from"./mdx-components-DDrO5b-X.js";import{t as F}from"./createLucideIcon-naoEriI5.js";import{t as se}from"./archive-B2s32_N7.js";import{t as I}from"./download-B_OS9Pv8.js";import{t as L}from"./file-plus-Cl85hkKj.js";import{t as R}from"./file-text-CZYgw_yi.js";import{t as z}from"./key-round-iwYrFJyw.js";import{t as B}from"./package-IWyHCJLj.js";import{t as V}from"./pencil-B007GqPf.js";import{t as H}from"./save-DiVydRx6.js";import{t as U}from"./settings-BfOw3uS3.js";import{t as W}from"./tag-BTiofyYd.js";import{t as G}from"./doc-example-D3e4eLkC.js";var K={name:`activity`,size:24,node:[[`path`,{d:`M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2`,key:`169zse`}]]};K.node;var ce=F(K),q={name:`at-sign`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`4`,key:`4exip2`}],[`path`,{d:`M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8`,key:`7n84p3`}]]};q.node;var le=F(q),J={name:`square`,size:24,node:[[`rect`,{width:`18`,height:`18`,x:`3`,y:`3`,rx:`2`,key:`afitv7`}]]};J.node;var ue=F(J),Y=e(n(),1),X=r();function Z(e){return e.normalize(`NFD`).replace(/\p{Diacritic}/gu,``).toLowerCase()}function de({icons:e}){let t=w().messages.foundations.icons,n=(0,Y.useId)(),[r,i]=(0,Y.useState)(``),a=Z(r.trim()),o=e.filter(({name:e,use:t})=>Z(`${e} ${t}`).includes(a));return(0,X.jsxs)(`div`,{className:`not-prose my-4 flex flex-col gap-3`,children:[(0,X.jsx)(`label`,{htmlFor:n,className:`text-ui text-foreground`,children:t.search}),(0,X.jsx)(N,{id:n,type:`search`,value:r,onChange:e=>i(e.target.value),placeholder:t.searchPlaceholder,className:`max-w-sm`}),(0,X.jsx)(`p`,{role:`status`,className:`m-0 text-meta text-muted-foreground`,children:t.count(o.length)}),(0,X.jsx)(`ul`,{className:`m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3 p-0`,children:o.map(({Icon:e,name:t,use:n})=>(0,X.jsxs)(`li`,{className:`flex items-center gap-3 rounded-md border border-border bg-card p-3`,children:[(0,X.jsx)(e,{className:`size-5 shrink-0`,"aria-hidden":!0}),(0,X.jsxs)(`div`,{className:`flex min-w-0 flex-col`,children:[(0,X.jsx)(`code`,{className:`font-mono text-meta [overflow-wrap:anywhere] text-foreground`,children:t}),(0,X.jsx)(`span`,{className:`text-meta text-muted-foreground`,children:n})]})]},t))})]})}function fe(e){if(!(0,Y.isValidElement)(e))return;let t=e.type;return typeof t.displayName==`string`?t.displayName:void 0}function pe(){let e=w().messages.foundations.icons;return(0,X.jsxs)(P,{children:[(0,X.jsx)(`thead`,{children:(0,X.jsxs)(`tr`,{className:`border-b border-border text-left text-meta text-muted-foreground`,children:[(0,X.jsx)(`th`,{scope:`col`,className:`px-3 py-2 font-semibold`,children:e.columns.key}),(0,X.jsx)(`th`,{scope:`col`,className:`px-3 py-2 font-semibold`,children:e.columns.standard}),(0,X.jsx)(`th`,{scope:`col`,className:`px-3 py-2 font-semibold`,children:e.columns.where})]})}),(0,X.jsx)(`tbody`,{children:ee.map(t=>{let n=fe(u[t]);return(0,X.jsxs)(`tr`,{className:`align-top`,children:[(0,X.jsx)(`td`,{className:`px-3 py-2 font-mono text-meta`,children:t}),(0,X.jsx)(`td`,{className:`px-3 py-2`,children:(0,X.jsxs)(`span`,{className:`inline-flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0`,children:[u[t],n&&(0,X.jsx)(`code`,{className:`font-mono text-meta text-muted-foreground`,children:n})]})}),(0,X.jsx)(`td`,{className:`px-3 py-2`,children:e.roles[t]})]},t)})})]})}var me=[{Icon:oe,name:`PlusIcon`,use:`criar, adicionar`},{Icon:V,name:`PencilIcon`,use:`editar`},{Icon:H,name:`SaveIcon`,use:`salvar`},{Icon:ie,name:`Trash2Icon`,use:`excluir (ação destrutiva)`},{Icon:se,name:`ArchiveIcon`,use:`arquivar`},{Icon:_,name:`CopyIcon`,use:`copiar`},{Icon:I,name:`DownloadIcon`,use:`baixar arquivo`},{Icon:L,name:`FilePlusIcon`,use:`novo arquivo`},{Icon:R,name:`FileTextIcon`,use:`arquivo, documento, fatura`},{Icon:ae,name:`PlayIcon`,use:`iniciar, reproduzir`},{Icon:ue,name:`SquareIcon`,use:`parar`},{Icon:B,name:`PackageIcon`,use:`produto, pacote, pedido`},{Icon:ce,name:`ActivityIcon`,use:`atividade, métrica`},{Icon:E,name:`SearchIcon`,use:`busca`},{Icon:x,name:`FilterIcon`,use:`filtrar`},{Icon:h,name:`FilterXIcon`,use:`limpar filtros`},{Icon:U,name:`SettingsIcon`,use:`configuração`},{Icon:z,name:`KeyRoundIcon`,use:`chave, segredo`},{Icon:b,name:`LockIcon`,use:`bloqueado, sem permissão`},{Icon:le,name:`AtSignIcon`,use:`e-mail, menção`},{Icon:W,name:`TagIcon`,use:`etiqueta`},{Icon:A,name:`CalendarIcon`,use:`data`},{Icon:T,name:`ClockIcon`,use:`agendado, em andamento`},{Icon:m,name:`CheckIcon`,use:`marcado, salvo`},{Icon:y,name:`CircleCheckIcon`,use:`sucesso, sempre com texto`},{Icon:S,name:`CircleAlertIcon`,use:`informação, atenção`},{Icon:re,name:`TriangleAlertIcon`,use:`aviso, sempre com texto`},{Icon:c,name:`OctagonXIcon`,use:`erro, sempre com texto`},{Icon:p,name:`Loader2Icon`,use:`carregando (gira)`},{Icon:M,name:`XIcon`,use:`fechar, remover`},{Icon:C,name:`MinusIcon`,use:`diminuir, seleção parcial`},{Icon:D,name:`MenuIcon`,use:`abrir a navegação`},{Icon:d,name:`PanelLeftIcon`,use:`recolher a barra lateral`},{Icon:g,name:`EllipsisIcon`,use:`mais ações`},{Icon:j,name:`ChevronDownIcon`,use:`abrir lista, expandir`},{Icon:v,name:`ChevronUpIcon`,use:`recolher`},{Icon:O,name:`ChevronLeftIcon`,use:`anterior`},{Icon:f,name:`ChevronRightIcon`,use:`próximo, trilha de navegação`},{Icon:te,name:`ArrowUpIcon`,use:`ordem crescente`},{Icon:ne,name:`ArrowDownIcon`,use:`ordem decrescente`},{Icon:k,name:`ArrowUpDownIcon`,use:`coluna ordenável`},{Icon:l,name:`ArrowUpRightIcon`,use:`variação positiva, link externo`}],Q=`import { Button } from "@geminexus/reactify";
import { ChevronRightIcon, PlusIcon, Trash2Icon } from "lucide-react";

// #region spark
// Um SVG próprio: sem tamanho e com \`currentColor\`, o kit dimensiona e a peça dá a cor.
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}
// #endregion

export default function IconProps() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* #region buttons */}
      <Button prependIcon={<PlusIcon aria-hidden />}>Criar pedido</Button>
      <Button variant="text" appendIcon={<ChevronRightIcon aria-hidden />}>
        Ver pedidos
      </Button>
      <Button size="icon" aria-label="Excluir pedido" color="destructive">
        <Trash2Icon aria-hidden />
      </Button>
      {/* #endregion */}
      <Button variant="tonal" prependIcon={<SparkIcon />}>
        Gerar resumo
      </Button>
    </div>
  );
}
`,he=`import {
  Alert,
  ButtonToggle,
  Chip,
  KitProvider,
  Pagination,
  Stepper,
  type KitIcons,
} from "@geminexus/reactify";
import { useState, type ReactNode } from "react";

// Ícones próprios, desenhados à mão: o mesmo caminho serve para um ícone de
// qualquer biblioteca. Sem tamanho e com \`currentColor\`.
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      {children}
    </svg>
  );
}

// #region icons
// Fora do componente; os papéis que faltam ficam no padrão do kit.
const squareIcons: Partial<KitIcons> = {
  close: (
    <Glyph>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
    </Glyph>
  ),
  success: (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 12l3 3 5-6" />
    </Glyph>
  ),
  check: (
    <Glyph>
      <path d="M5 12l4 4 10-10" strokeLinecap="square" />
    </Glyph>
  ),
  separator: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
  prev: (
    <Glyph>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Glyph>
  ),
  next: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
};
// #endregion

const orderSteps = [
  { id: "cart", title: "Carrinho" },
  { id: "shipping", title: "Entrega" },
  { id: "payment", title: "Pagamento" },
];

function Showcase() {
  const [page, setPage] = useState(2);
  return (
    <div className="flex flex-col gap-4">
      <Alert tone="success" title="Fatura 2026-117 paga" closable>
        O cliente recebe o recibo por e-mail.
      </Alert>
      <div className="flex flex-wrap items-center gap-2">
        <Chip closable onClose={() => {}}>
          Status: enviado
        </Chip>
        <Chip closable onClose={() => {}}>
          Transportadora: Rota Sul
        </Chip>
      </div>
      <Stepper steps={orderSteps} value="payment" label="Etapas do pedido" />
      <Pagination page={page} pageCount={4} onPageChange={setPage} />
    </div>
  );
}

export default function IconSwap() {
  const [set, setSet] = useState("square");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Ícones do kit"
        mandatory
        value={[set]}
        onValueChange={([next]) => next && setSet(next)}
        items={[
          { value: "square", label: "Próprios" },
          { value: "kit", label: "Padrão" },
        ]}
      />
      <KitProvider icons={set === "square" ? squareIcons : undefined}>
        <Showcase />
      </KitProvider>
    </div>
  );
}
`,ge={toc:[{id:`ícone-nas-props`,title:`Ícone nas props`,level:2},{id:`com-texto-sozinho-e-de-outra-biblioteca`,title:`Com texto, sozinho e de outra biblioteca`,level:3},{id:`os-ícones-do-kit`,title:`Os ícones do kit`,level:2},{id:`ícones-próprios-no-provider`,title:`Ícones próprios no provider`,level:3},{id:`catálogo`,title:`Catálogo`,level:2}]};function $(e){let t={code:`code`,h2:`h2`,p:`p`,pre:`pre`,...i(),...e.components};return(0,X.jsxs)(X.Fragment,{children:[(0,X.jsxs)(t.p,{children:[`O kit desenha os ícones de dentro das peças (fechar, setas, ✓, carregando) com o `,(0,X.jsx)(t.code,{children:`lucide-react`}),`. Cada um tem um papel, e o app troca qualquer papel no `,(0,X.jsx)(t.code,{children:`KitProvider`}),`. Onde a tela passa o ícone, a prop é `,(0,X.jsx)(t.code,{children:`ReactNode`}),`: qualquer biblioteca serve. Ícone nunca é a única pista: erro, sucesso e andamento vêm sempre com texto.`]}),`
`,(0,X.jsx)(t.h2,{id:`ícone-nas-props`,children:`Ícone nas props`}),`
`,(0,X.jsxs)(t.p,{children:[(0,X.jsx)(t.code,{children:`prependIcon`}),`, `,(0,X.jsx)(t.code,{children:`appendIcon`}),`, o `,(0,X.jsx)(t.code,{children:`icon`}),` de uma ação e o filho de um botão só de ícone recebem um elemento. Passe-o sem tamanho e com `,(0,X.jsx)(t.code,{children:`aria-hidden`}),`: o kit o dimensiona pelo lugar (16px num botão ou campo, 20px num item de lista, de navegação ou num aviso), e quem dá o nome acessível é o rótulo.`]}),`
`,(0,X.jsx)(G,{title:`Com texto, sozinho e de outra biblioteca`,example:a(`icones-props`,{"props.tsx":Q}),id:`com-texto-sozinho-e-de-outra-biblioteca`}),`
`,(0,X.jsx)(t.pre,{children:(0,X.jsx)(t.code,{className:`language-tsx`,children:`<Button prependIcon={<PlusIcon aria-hidden />}>Criar pedido</Button>
<Button variant="text" appendIcon={<ChevronRightIcon aria-hidden />}>
  Ver pedidos
</Button>
<Button size="icon" aria-label="Excluir pedido" color="destructive">
  <Trash2Icon aria-hidden />
</Button>
`})}),`
`,(0,X.jsxs)(t.p,{children:[`O botão só de ícone leva `,(0,X.jsx)(t.code,{children:`size="icon"`}),` e `,(0,X.jsx)(t.code,{children:`aria-label`}),`, que vira o nome dele: sem `,(0,X.jsx)(t.code,{children:`aria-label`}),`, o tipo não compila. Um ícone que não vem do `,(0,X.jsx)(t.code,{children:`lucide-react`}),` (outra biblioteca ou um SVG próprio) entra do mesmo jeito; use `,(0,X.jsx)(t.code,{children:`currentColor`}),` no traço ou no preenchimento, para seguir a cor da peça:`]}),`
`,(0,X.jsx)(t.pre,{children:(0,X.jsx)(t.code,{className:`language-tsx`,children:`// Um SVG próprio: sem tamanho e com \`currentColor\`, o kit dimensiona e a peça dá a cor.
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}
`})}),`
`,(0,X.jsx)(t.h2,{id:`os-ícones-do-kit`,children:`Os ícones do kit`}),`
`,(0,X.jsxs)(t.p,{children:[`O `,(0,X.jsx)(t.code,{children:`icons`}),` do `,(0,X.jsx)(t.code,{children:`KitProvider`}),` troca qualquer papel; os que faltam ficam no padrão. Chave desconhecida não compila. O valor é um elemento que desenha um `,(0,X.jsx)(t.code,{children:`<svg>`}),`: o kit tira dele as classes de tamanho (`,(0,X.jsx)(t.code,{children:`size-*`}),`, `,(0,X.jsx)(t.code,{children:`w-*`}),`, `,(0,X.jsx)(t.code,{children:`h-*`}),`) e guarda as demais (cor, giro).`]}),`
`,(0,X.jsx)(t.pre,{children:(0,X.jsx)(t.code,{className:`language-tsx`,children:`// Fora do componente; os papéis que faltam ficam no padrão do kit.
const squareIcons: Partial<KitIcons> = {
  close: (
    <Glyph>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
    </Glyph>
  ),
  success: (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 12l3 3 5-6" />
    </Glyph>
  ),
  check: (
    <Glyph>
      <path d="M5 12l4 4 10-10" strokeLinecap="square" />
    </Glyph>
  ),
  separator: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
  prev: (
    <Glyph>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Glyph>
  ),
  next: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
};
`})}),`
`,(0,X.jsx)(G,{title:`Ícones próprios no provider`,example:a(`icones-troca`,{"troca.tsx":he}),id:`ícones-próprios-no-provider`}),`
`,(0,X.jsx)(t.p,{children:`Num provider aninhado, os ícones mesclam chave a chave com os de fora.`}),`
`,(0,X.jsxs)(s,{children:[(0,X.jsx)(o,{children:`Os papéis, o padrão e onde cada um aparece`}),(0,X.jsx)(pe,{})]}),`
`,(0,X.jsx)(t.h2,{id:`catálogo`,children:`Catálogo`}),`
`,(0,X.jsxs)(t.p,{children:[`Os ícones do `,(0,X.jsx)(t.code,{children:`lucide-react`}),` que o kit e os exemplos usam, com o uso de cada um. Prefira estes para a mesma ideia: o mesmo desenho diz a mesma coisa em todas as telas.`]}),`
`,(0,X.jsx)(de,{icons:me})]})}var _e=t(function(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,X.jsx)(t,{...e,children:(0,X.jsx)($,{...e})}):$(e)});export{_e as default,ge as handle};