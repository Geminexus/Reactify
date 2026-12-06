import { CodeBlock } from "@geminexus/reactify";

const query = `select cliente, count(*) as pedidos, sum(total) as faturado
from pedidos
where emitido_em >= date '2026-11-01'
group by cliente
order by faturado desc
limit 10;`;

export default function TopCustomers() {
  return <CodeBlock code={query} language="sql" title="maiores-clientes.sql" lineNumbers />;
}
