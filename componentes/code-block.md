# CodeBlock

Código com destaque de sintaxe e botão de copiar. O realce carrega sob demanda e, em stream, colore só as linhas novas.

```tsx
import { CodeBlock } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `code` (obrigatória) | `string` | — | O código a mostrar, como texto puro; o botão de copiar copia este valor. |
| `language` | `string` | — | Linguagem para o destaque ("ts", "json", "bash"…); fora da lista, sai sem cor. |
| `title` | `ReactNode` | — | Nome do arquivo ou do trecho (texto, ou um nó com ícone); também é o nome acessível do código. Sem ele, o cabeçalho mostra a linguagem e o código se chama "Código" mais a linguagem (`messages.codeBlock`). |
| `actions` | `ReactNode` | — | Ações do bloco (baixar, abrir no editor), antes do botão de copiar. Use botões só de ícone com `aria-label`. |
| `wrap` | `boolean` | `false` | Quebra linhas longas em vez de rolar na horizontal. |
| `lineNumbers` | `boolean` | `false` | Numera as linhas à esquerda. Padrão: `false`. |
| `theme` | `CodeTheme` | — | Tema do realce (claro e escuro). Padrão: `defaultCodeTheme`. Configurável nos padrões (`defaults.CodeBlock.theme`), e aí vale também para os blocos do `Markdown`. Os loaders precisam ser estáveis (constante de módulo). |
| `className` | `string` | — | Classe da raiz. |
| `classNames` | `ClassNames<CodeBlockPart>` | — | Classes por parte (`codeBlockParts`). |
| `slotProps` | `SlotProps<CodeBlockSlotProps>` | — | Props da subpeça `copy` (`CodeBlockSlotProps`), somadas às do kit. @example <CodeBlock code={cmd} slotProps={{ copy: { onClick: () => track("copiou") } }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.header`
- `classNames.title`
- `classNames.actions`
- `classNames.copy`
  - `data-copied`: O código acabou de ser copiado (volta sozinho depois de `Timing.success`, 2 s).
- `classNames.content`
  - `data-wrap`: Quebra de linha ligada (`wrap`).
  - `data-numbered`: Linhas numeradas (`lineNumbers`).
- `classNames.line`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [CodeBlockPart](https://geminexus.github.io/Reactify/api/tipos/CodeBlockPart.md), [CodeBlockSlotProps](https://geminexus.github.io/Reactify/api/tipos/CodeBlockSlotProps.md), [CodeTheme](https://geminexus.github.io/Reactify/api/tipos/CodeTheme.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.header`: Cabeçalho
- `classNames.title`: Título
- `classNames.actions`: Ações
- `classNames.copy`: Botão de copiar
- `classNames.content`: Área do código, que rola
- `classNames.line`: Linha

## Guia

### Props

#### Título e linhas numeradas

`title` dá nome ao arquivo e ao código no leitor de tela; sem ele, o cabeçalho mostra a linguagem. `lineNumbers` numera as linhas à esquerda.

```tsx title="titulo-e-linhas.tsx"
import { CodeBlock } from "@geminexus/reactify";

const query = `select cliente, count(*) as pedidos, sum(total) as faturado
from pedidos
where emitido_em >= date '2026-11-01'
group by cliente
order by faturado desc
limit 10;`;

function TopCustomers() {
  return <CodeBlock code={query} language="sql" title="maiores-clientes.sql" lineNumbers />;
}
```

#### Linhas longas

Por padrão, a linha longa rola na horizontal, também pelo teclado (a área do código é parada de Tab); com `wrap`, ela quebra.

```tsx title="linhas-longas.tsx"
import { CodeBlock, SwitchField } from "@geminexus/reactify";
import { useState } from "react";

const request = `curl -X POST https://api.example.com/v1/pedidos/2026-0457/entregas \\
  -H "Content-Type: application/json" \\
  -d '{"janela":"08:00-11:00","observacao":"Entregar pela doca dos fundos e ligar para o recebimento 15 minutos antes de chegar"}'`;

function LongLines() {
  const [wrap, setWrap] = useState(false);
  return (
    <div className="flex w-full flex-col gap-3">
      <SwitchField label="Quebrar as linhas longas" value={wrap} onChange={setWrap} />
      <CodeBlock code={request} language="bash" wrap={wrap} />
    </div>
  );
}
```

#### Ações

`actions` entra antes do botão de copiar: aqui, baixar a fatura. Use botões só de ícone com `aria-label`.

```tsx title="acoes.tsx"
import { Button, CodeBlock } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const invoice = `{
  "fatura": "FT-2026-1187",
  "cliente": "Mercado Central",
  "emitidaEm": "2026-11-28",
  "itens": [
    { "produto": "Caneca 350 ml", "quantidade": 24, "valor": 957.6 },
    { "produto": "Luminária de mesa", "quantidade": 2, "valor": 378.0 }
  ],
  "paga": false
}`;

function download() {
  const url = URL.createObjectURL(new Blob([invoice], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "FT-2026-1187.json";
  link.click();
  URL.revokeObjectURL(url);
}

function InvoiceJson() {
  return (
    <CodeBlock
      code={invoice}
      language="json"
      title="FT-2026-1187.json"
      // Botão só de ícone, com o nome no `aria-label`, no tamanho do copiar.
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
```

#### Tema

O tema é `{ light, dark }`, cada um um loader `() => import("shiki/themes/<nome>.mjs")` numa constante de módulo. Para o app inteiro, passe-o em `KitProvider defaults={{ CodeBlock: { theme } }}`: vale também para os blocos do `Markdown`. O contraste de um tema próprio fica com quem o escolhe.

```tsx title="tema.tsx"
import { CodeBlock, type CodeTheme } from "@geminexus/reactify";

// Os loaders ficam numa constante de módulo: o realce se chaveia por eles.
const softTheme: CodeTheme = {
  light: () => import("shiki/themes/github-light-default.mjs"),
  dark: () => import("shiki/themes/github-dark-dimmed.mjs"),
};

const delivery = `{
  "entrega": "ENT-4471",
  "pedido": "2026-0457",
  "janela": { "inicio": "08:00", "fim": "11:00" },
  "volumes": 42,
  "conferida": true
}`;

function CodeThemes() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-4">
      <CodeBlock code={delivery} language="json" title="defaultCodeTheme" />
      <CodeBlock code={delivery} language="json" title="softTheme" theme={softTheme} />
    </div>
  );
}
```

### Exemplos

#### Requisição e resposta

A chamada e o JSON que volta, cada um com o próprio título e o botão de copiar.

```tsx title="requisicao-e-resposta.tsx"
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

function StockApi() {
  return (
    <div className="flex w-full flex-col gap-3">
      <CodeBlock code={request} language="bash" title="Requisição" />
      <CodeBlock code={response} language="json" title="Resposta · 200 OK" lineNumbers />
    </div>
  );
}
```

#### Código em stream

Clique em Gerar de novo: o código chega aos poucos e só as linhas novas ganham cor; o que já apareceu não pisca.

```tsx title="stream.tsx"
import { Button, CodeBlock } from "@geminexus/reactify";
import { PlayIcon } from "lucide-react";
import { useEffect, useState } from "react";

const script = `type Invoice = { id: string; total: number; paid: boolean };

// Soma o que ainda falta receber dos clientes.
export function openBalance(invoices: Invoice[]): number {
  return invoices
    .filter((invoice) => !invoice.paid)
    .reduce((sum, invoice) => sum + invoice.total, 0);
}`;

function StreamedCode() {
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
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Leva às ações, ao botão de copiar e à área do código. |
| `←` `→` | Na área do código com foco, rola a linha longa. |

- O código é um grupo nomeado pelo título; sem título, pelo nome "Código" e a linguagem.
- Copiar anuncia que o código foi copiado numa região viva, e o botão volta ao ícone de copiar depois.

## Quando usar e quando não usar

Use para saída de comando, requisição e resposta de API, configuração em JSON e trechos de código.

- Para um identificador curto no meio do texto, use `code` em linha (o **Markdown** já faz).
- Para texto longo que não é código, use o **Markdown**.

## Veja também

- [Markdown](https://geminexus.github.io/Reactify/componentes/markdown.md)
