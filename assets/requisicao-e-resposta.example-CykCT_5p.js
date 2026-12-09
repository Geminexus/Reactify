import{t as e}from"./code-block-KsAt-NWG.js";import{bn as t}from"./base-ui-D1DvZW_E.js";var n=t(),r=`curl https://api.example.com/v1/estoque/CAN-350 \\
  -H "Authorization: Bearer $TOKEN"`,i=`{
  "sku": "CAN-350",
  "produto": "Caneca de cerâmica 350 ml",
  "depositos": [
    { "nome": "Depósito Norte", "quantidade": 128 },
    { "nome": "Depósito Sul", "quantidade": 86 }
  ],
  "reservado": 12,
  "atualizadoEm": "2026-12-06T14:20:00-03:00"
}`;function a(){return(0,n.jsxs)(`div`,{className:`flex w-full flex-col gap-3`,children:[(0,n.jsx)(e,{code:r,language:`bash`,title:`Requisição`}),(0,n.jsx)(e,{code:i,language:`json`,title:`Resposta · 200 OK`,lineNumbers:!0})]})}export{a as default};