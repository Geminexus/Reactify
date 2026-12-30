import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{t}from"./button-CXMxEZHT.js";import{t as n}from"./markdown-gf3UwXl5.js";import{t as r}from"./sparkles-Cvz8VQ-m.js";import{Fn as i,Nn as a}from"./base-ui-DhyQ_J3G.js";var o=e(i(),1),s=a(),c=`O pedido **2026-0457** saiu do Depósito Sul na terça e chega amanhã, entre 8h e 11h.

| Volume | Itens | Peso |
| --- | ---: | ---: |
| 1 de 3 | 24 canecas | 9,6 kg |
| 2 de 3 | 2 luminárias | 3,1 kg |
| 3 de 3 | 50 etiquetas | 0,4 kg |

Para mudar a janela de entrega, use a consulta abaixo no painel:

\`\`\`sql
update entregas set janela = '13:00-17:00'
where pedido = '2026-0457';
\`\`\``;function l(){let[e,i]=(0,o.useState)(c.length),a=e<c.length;return(0,o.useEffect)(()=>{if(!a)return;let e=setTimeout(()=>i(e=>e+5),30);return()=>clearTimeout(e)},[e,a]),(0,s.jsxs)(`div`,{className:`flex w-full max-w-2xl flex-col items-start gap-3`,children:[(0,s.jsx)(t,{variant:`outlined`,color:`neutral`,size:`sm`,prependIcon:(0,s.jsx)(r,{"aria-hidden":!0}),disabled:a?`A resposta ainda está chegando.`:void 0,onClick:()=>i(0),children:`Perguntar de novo`}),(0,s.jsx)(n,{streaming:a,children:c.slice(0,e)})]})}export{l as default};