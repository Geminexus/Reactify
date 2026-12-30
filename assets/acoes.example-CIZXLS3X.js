import{t as e}from"./button-CXMxEZHT.js";import{t}from"./code-block-DCr29e9R.js";import{t as n}from"./download-B_OS9Pv8.js";import{Nn as r}from"./base-ui-DhyQ_J3G.js";var i=r(),a=`{
  "fatura": "FT-2026-1187",
  "cliente": "Mercado Central",
  "emitidaEm": "2026-11-28",
  "itens": [
    { "produto": "Caneca 350 ml", "quantidade": 24, "valor": 957.6 },
    { "produto": "Luminária de mesa", "quantidade": 2, "valor": 378.0 }
  ],
  "paga": false
}`;function o(){let e=URL.createObjectURL(new Blob([a],{type:`application/json`})),t=document.createElement(`a`);t.href=e,t.download=`FT-2026-1187.json`,t.click(),URL.revokeObjectURL(e)}function s(){return(0,i.jsx)(t,{code:a,language:`json`,title:`FT-2026-1187.json`,actions:(0,i.jsx)(e,{variant:`text`,size:`icon`,"aria-label":`Baixar FT-2026-1187.json`,className:`size-6 pointer-coarse:size-11`,onClick:o,children:(0,i.jsx)(n,{"aria-hidden":!0,className:`size-3`})})})}export{s as default};