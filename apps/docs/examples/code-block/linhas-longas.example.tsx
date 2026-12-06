import { CodeBlock, SwitchField } from "@geminexus/reactify";
import { useState } from "react";

const request = `curl -X POST https://api.example.com/v1/pedidos/2026-0457/entregas \\
  -H "Content-Type: application/json" \\
  -d '{"janela":"08:00-11:00","observacao":"Entregar pela doca dos fundos e ligar para o recebimento 15 minutos antes de chegar"}'`;

export default function LongLines() {
  const [wrap, setWrap] = useState(false);
  return (
    <div className="flex w-full flex-col gap-3">
      <SwitchField label="Quebrar as linhas longas" value={wrap} onChange={setWrap} />
      <CodeBlock code={request} language="bash" wrap={wrap} />
    </div>
  );
}
