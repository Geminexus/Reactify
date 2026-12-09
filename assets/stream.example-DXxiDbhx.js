import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{Wt as t}from"./kit-provider-BnH491zx.js";import{t as n}from"./code-block-KsAt-NWG.js";import{t as r}from"./play-BKuqV70e.js";import{Sn as i,bn as a}from"./base-ui-D1DvZW_E.js";var o=e(i(),1),s=a(),c=`type Invoice = { id: string; total: number; paid: boolean };

// Soma o que ainda falta receber dos clientes.
export function openBalance(invoices: Invoice[]): number {
  return invoices
    .filter((invoice) => !invoice.paid)
    .reduce((sum, invoice) => sum + invoice.total, 0);
}`;function l(){let[e,i]=(0,o.useState)(c.length),a=e<c.length;return(0,o.useEffect)(()=>{if(!a)return;let e=setTimeout(()=>i(e=>e+6),30);return()=>clearTimeout(e)},[e,a]),(0,s.jsxs)(`div`,{className:`flex w-full flex-col items-start gap-3`,children:[(0,s.jsx)(t,{variant:`outlined`,color:`neutral`,size:`sm`,prependIcon:(0,s.jsx)(r,{"aria-hidden":!0}),disabled:a?`O código ainda está chegando.`:void 0,onClick:()=>i(0),children:`Gerar de novo`}),(0,s.jsx)(n,{className:`w-full`,code:c.slice(0,e),language:`ts`,title:`saldo-em-aberto.ts`})]})}export{l as default};