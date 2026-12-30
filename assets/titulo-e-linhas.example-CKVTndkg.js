import{t as e}from"./code-block-DCr29e9R.js";import{Nn as t}from"./base-ui-DhyQ_J3G.js";var n=t(),r=`select cliente, count(*) as pedidos, sum(total) as faturado
from pedidos
where emitido_em >= date '2026-11-01'
group by cliente
order by faturado desc
limit 10;`;function i(){return(0,n.jsx)(e,{code:r,language:`sql`,title:`maiores-clientes.sql`,lineNumbers:!0})}export{i as default};