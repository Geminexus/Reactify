import{t as e}from"./code-block-KsAt-NWG.js";import{bn as t}from"./base-ui-D1DvZW_E.js";var n=t(),r=`select cliente, count(*) as pedidos, sum(total) as faturado
from pedidos
where emitido_em >= date '2026-11-01'
group by cliente
order by faturado desc
limit 10;`;function i(){return(0,n.jsx)(e,{code:r,language:`sql`,title:`maiores-clientes.sql`,lineNumbers:!0})}export{i as default};