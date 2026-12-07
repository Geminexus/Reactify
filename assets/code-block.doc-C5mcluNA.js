import{n as e,t}from"./code-block-BHS8deg5.js";import{r as n,t as r}from"./define-BPsh7KBR.js";import{bn as i}from"./base-ui-D1DvZW_E.js";var a=`import { Button, CodeBlock } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const invoice = \`{
  "fatura": "FT-2026-1187",
  "cliente": "Mercado Central",
  "emitidaEm": "2026-11-28",
  "itens": [
    { "produto": "Caneca 350 ml", "quantidade": 24, "valor": 957.6 },
    { "produto": "Luminária de mesa", "quantidade": 2, "valor": 378.0 }
  ],
  "paga": false
}\`;

function download() {
  const url = URL.createObjectURL(new Blob([invoice], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "FT-2026-1187.json";
  link.click();
  URL.revokeObjectURL(url);
}

export default function InvoiceJson() {
  return (
    <CodeBlock
      code={invoice}
      language="json"
      title="FT-2026-1187.json"
      // Botão só de ícone, com o nome no \`aria-label\`, no tamanho do copiar.
      actions={
        <Button
          variant="text"
          size="icon"
          aria-label="Baixar FT-2026-1187.json"
          className="size-6 pointer-coarse:size-11"
          onClick={download}
        >
          <DownloadIcon aria-hidden className="size-3" />
        </Button>
      }
    />
  );
}
`,o=`import { CodeBlock, SwitchField } from "@geminexus/reactify";
import { useState } from "react";

const request = \`curl -X POST https://api.example.com/v1/pedidos/2026-0457/entregas \\\\
  -H "Content-Type: application/json" \\\\
  -d '{"janela":"08:00-11:00","observacao":"Entregar pela doca dos fundos e ligar para o recebimento 15 minutos antes de chegar"}'\`;

export default function LongLines() {
  const [wrap, setWrap] = useState(false);
  return (
    <div className="flex w-full flex-col gap-3">
      <SwitchField label="Quebrar as linhas longas" value={wrap} onChange={setWrap} />
      <CodeBlock code={request} language="bash" wrap={wrap} />
    </div>
  );
}
`,s=`import { CodeBlock } from "@geminexus/reactify";

const request = \`curl https://api.example.com/v1/estoque/CAN-350 \\\\
  -H "Authorization: Bearer $TOKEN"\`;

const response = \`{
  "sku": "CAN-350",
  "produto": "Caneca de cerâmica 350 ml",
  "depositos": [
    { "nome": "Depósito Norte", "quantidade": 128 },
    { "nome": "Depósito Sul", "quantidade": 86 }
  ],
  "reservado": 12,
  "atualizadoEm": "2026-12-06T14:20:00-03:00"
}\`;

export default function StockApi() {
  return (
    <div className="flex w-full flex-col gap-3">
      <CodeBlock code={request} language="bash" title="Requisição" />
      <CodeBlock code={response} language="json" title="Resposta · 200 OK" lineNumbers />
    </div>
  );
}
`,c=`import { Button, CodeBlock } from "@geminexus/reactify";
import { PlayIcon } from "lucide-react";
import { useEffect, useState } from "react";

const script = \`type Invoice = { id: string; total: number; paid: boolean };

// Soma o que ainda falta receber dos clientes.
export function openBalance(invoices: Invoice[]): number {
  return invoices
    .filter((invoice) => !invoice.paid)
    .reduce((sum, invoice) => sum + invoice.total, 0);
}\`;

export default function StreamedCode() {
  const [length, setLength] = useState(script.length);
  const streaming = length < script.length;
  // O código chega aos poucos, como a resposta de um assistente.
  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setLength((current) => current + 6), 30);
    return () => clearTimeout(timer);
  }, [length, streaming]);
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Button
        variant="outlined"
        color="neutral"
        size="sm"
        prependIcon={<PlayIcon aria-hidden />}
        disabled={streaming ? "O código ainda está chegando." : undefined}
        onClick={() => setLength(0)}
      >
        Gerar de novo
      </Button>
      <CodeBlock
        className="w-full"
        code={script.slice(0, length)}
        language="ts"
        title="saldo-em-aberto.ts"
      />
    </div>
  );
}
`,l=`import { CodeBlock, type CodeTheme } from "@geminexus/reactify";

// Os loaders ficam numa constante de módulo: o realce se chaveia por eles.
const softTheme: CodeTheme = {
  light: () => import("shiki/themes/github-light-default.mjs"),
  dark: () => import("shiki/themes/github-dark-dimmed.mjs"),
};

const delivery = \`{
  "entrega": "ENT-4471",
  "pedido": "2026-0457",
  "janela": { "inicio": "08:00", "fim": "11:00" },
  "volumes": 42,
  "conferida": true
}\`;

export default function CodeThemes() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-4">
      <CodeBlock code={delivery} language="json" title="defaultCodeTheme" />
      <CodeBlock code={delivery} language="json" title="softTheme" theme={softTheme} />
    </div>
  );
}
`,u=`import { CodeBlock } from "@geminexus/reactify";

const query = \`select cliente, count(*) as pedidos, sum(total) as faturado
from pedidos
where emitido_em >= date '2026-11-01'
group by cliente
order by faturado desc
limit 10;\`;

export default function TopCustomers() {
  return <CodeBlock code={query} language="sql" title="maiores-clientes.sql" lineNumbers />;
}
`,d=i(),f=`{
  "pedido": "2026-0457",
  "cliente": "Mercado Central",
  "itens": [
    { "sku": "CAN-350", "quantidade": 24, "preco": 39.9 },
    { "sku": "LUM-112", "quantidade": 2, "preco": 189.0 }
  ],
  "entrega": { "prazoDias": 2, "frete": "expresso" }
}`;function p(e){return(0,d.jsx)(t,{...e,className:`w-full`,code:f,language:`json`})}var m=r({name:`CodeBlock`,slug:`code-block`,category:`dados`,summary:`Código com destaque de sintaxe e botão de copiar. O realce carrega sob demanda e, em stream, colore só as linhas novas.`,thumbnail:(0,d.jsx)(t,{className:`w-80`,title:`pedido.json`,language:`json`,code:`{
  "pedido": "2026-0457",
  "cliente": "Mercado Central",
  "total": 1345.6
}`}),thumbnailScale:.6,usage:{component:p,codeProps:{code:`pedido`,language:`"json"`},controls:[{prop:`title`,kind:`switch`,initial:!0,on:{value:`pedido-2026-0457.json`}},{prop:`lineNumbers`,kind:`switch`},{prop:`wrap`,kind:`switch`}]},api:[`CodeBlock`],anatomy:{parts:e,labels:{header:`Cabeçalho`,title:`Título`,actions:`Ações`,copy:`Botão de copiar`,content:`Área do código, que rola`,line:`Linha`},render:e=>(0,d.jsx)(t,{className:`w-96`,title:`estoque.json`,language:`json`,lineNumbers:!0,code:`{
  "sku": "CAN-350",
  "quantidade": 214
}`,classNames:e})},guide:{props:[{title:`Título e linhas numeradas`,text:"`title` dá nome ao arquivo e ao código no leitor de tela; sem ele, o cabeçalho mostra a linguagem. `lineNumbers` numera as linhas à esquerda.",example:n(`code-block-titulo-e-linhas`,{"titulo-e-linhas.tsx":u},`wide`)},{title:`Linhas longas`,text:"Por padrão, a linha longa rola na horizontal, também pelo teclado (a área do código é parada de Tab); com `wrap`, ela quebra.",example:n(`code-block-linhas-longas`,{"linhas-longas.tsx":o},`wide`)},{title:`Ações`,text:"`actions` entra antes do botão de copiar: aqui, baixar a fatura. Use botões só de ícone com `aria-label`.",example:n(`code-block-acoes`,{"acoes.tsx":a},`wide`)},{title:`Tema`,text:'O tema é `{ light, dark }`, cada um um loader `() => import("shiki/themes/<nome>.mjs")` numa constante de módulo. Para o app inteiro, passe-o em `KitProvider defaults={{ CodeBlock: { theme } }}`: vale também para os blocos do `Markdown`. O contraste de um tema próprio fica com quem o escolhe.',example:n(`code-block-tema`,{"tema.tsx":l},`wide`)}],examples:[{title:`Requisição e resposta`,text:`A chamada e o JSON que volta, cada um com o próprio título e o botão de copiar.`,example:n(`code-block-requisicao-e-resposta`,{"requisicao-e-resposta.tsx":s},`wide`)},{title:`Código em stream`,text:`Clique em Gerar de novo: o código chega aos poucos e só as linhas novas ganham cor; o que já apareceu não pisca.`,example:n(`code-block-stream`,{"stream.tsx":c},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Leva às ações, ao botão de copiar e à área do código.`},{keys:[`←`,`→`],action:`Na área do código com foco, rola a linha longa.`}],notes:[`O código é um grupo nomeado pelo título; sem título, pelo nome "Código" e a linguagem.`,`Copiar anuncia que o código foi copiado numa região viva, e o botão volta ao ícone de copiar depois.`]},related:[`Markdown`],whenToUse:`Use para saída de comando, requisição e resposta de API, configuração em JSON e trechos de código.

- Para um identificador curto no meio do texto, use \`code\` em linha (o **Markdown** já faz).
- Para texto longo que não é código, use o **Markdown**.`});export{m as default};