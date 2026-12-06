import { CodeBlock } from "@geminexus/reactify";

const request = `curl https://api.example.com/v1/estoque/CAN-350 \\
  -H "Authorization: Bearer $TOKEN"`;

const response = `{
  "sku": "CAN-350",
  "produto": "Caneca de cerâmica 350 ml",
  "depositos": [
    { "nome": "Depósito Norte", "quantidade": 128 },
    { "nome": "Depósito Sul", "quantidade": 86 }
  ],
  "reservado": 12,
  "atualizadoEm": "2026-12-06T14:20:00-03:00"
}`;

export default function StockApi() {
  return (
    <div className="flex w-full flex-col gap-3">
      <CodeBlock code={request} language="bash" title="Requisição" />
      <CodeBlock code={response} language="json" title="Resposta · 200 OK" lineNumbers />
    </div>
  );
}
