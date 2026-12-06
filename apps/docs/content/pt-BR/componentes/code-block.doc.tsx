import { CodeBlock, codeBlockParts, type CodeBlockProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import acoes from "../../../examples/code-block/acoes.example.tsx?raw";
import linhasLongas from "../../../examples/code-block/linhas-longas.example.tsx?raw";
import requisicaoEResposta from "../../../examples/code-block/requisicao-e-resposta.example.tsx?raw";
import stream from "../../../examples/code-block/stream.example.tsx?raw";
import tema from "../../../examples/code-block/tema.example.tsx?raw";
import tituloELinhas from "../../../examples/code-block/titulo-e-linhas.example.tsx?raw";

const order = `{
  "pedido": "2026-0457",
  "cliente": "Mercado Central",
  "itens": [
    { "sku": "CAN-350", "quantidade": 24, "preco": 39.9 },
    { "sku": "LUM-112", "quantidade": 2, "preco": 189.0 }
  ],
  "entrega": { "prazoDias": 2, "frete": "expresso" }
}`;

// O Uso desenha o pedido em JSON; o código traz as props fixas e as dos controles.
function OrderJson(props: Pick<CodeBlockProps, "title" | "lineNumbers" | "wrap">) {
  return <CodeBlock {...props} className="w-full" code={order} language="json" />;
}

export default defineComponentDoc({
  name: "CodeBlock",
  slug: "code-block",
  category: "dados",
  summary:
    "Código com destaque de sintaxe e botão de copiar. O realce carrega sob demanda e, em stream, colore só as linhas novas.",
  thumbnail: (
    <CodeBlock
      className="w-80"
      title="pedido.json"
      language="json"
      code={'{\n  "pedido": "2026-0457",\n  "cliente": "Mercado Central",\n  "total": 1345.6\n}'}
    />
  ),
  thumbnailScale: 0.6,
  usage: {
    component: OrderJson,
    codeProps: { code: "pedido", language: '"json"' },
    controls: [
      {
        prop: "title",
        kind: "switch",
        initial: true,
        on: { value: "pedido-2026-0457.json" },
      },
      { prop: "lineNumbers", kind: "switch" },
      { prop: "wrap", kind: "switch" },
    ],
  },
  api: ["CodeBlock"],
  anatomy: {
    parts: codeBlockParts,
    labels: {
      header: "Cabeçalho",
      title: "Título",
      actions: "Ações",
      copy: "Botão de copiar",
      content: "Área do código, que rola",
      line: "Linha",
    },
    render: (classNames) => (
      <CodeBlock
        className="w-96"
        title="estoque.json"
        language="json"
        lineNumbers
        code={'{\n  "sku": "CAN-350",\n  "quantidade": 214\n}'}
        classNames={classNames}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Título e linhas numeradas",
        text: "`title` dá nome ao arquivo e ao código no leitor de tela; sem ele, o cabeçalho mostra a linguagem. `lineNumbers` numera as linhas à esquerda.",
        example: exampleRef(
          "code-block-titulo-e-linhas",
          { "titulo-e-linhas.tsx": tituloELinhas },
          "wide",
        ),
      },
      {
        title: "Linhas longas",
        text: "Por padrão, a linha longa rola na horizontal, também pelo teclado (a área do código é parada de Tab); com `wrap`, ela quebra.",
        example: exampleRef(
          "code-block-linhas-longas",
          { "linhas-longas.tsx": linhasLongas },
          "wide",
        ),
      },
      {
        title: "Ações",
        text: "`actions` entra antes do botão de copiar: aqui, baixar a fatura. Use botões só de ícone com `aria-label`.",
        example: exampleRef("code-block-acoes", { "acoes.tsx": acoes }, "wide"),
      },
      {
        title: "Tema",
        text: 'O tema é `{ light, dark }`, cada um um loader `() => import("shiki/themes/<nome>.mjs")` numa constante de módulo. Para o app inteiro, passe-o em `KitProvider defaults={{ CodeBlock: { theme } }}`: vale também para os blocos do `Markdown`. O contraste de um tema próprio fica com quem o escolhe.',
        example: exampleRef("code-block-tema", { "tema.tsx": tema }, "wide"),
      },
    ],
    examples: [
      {
        title: "Requisição e resposta",
        text: "A chamada e o JSON que volta, cada um com o próprio título e o botão de copiar.",
        example: exampleRef(
          "code-block-requisicao-e-resposta",
          { "requisicao-e-resposta.tsx": requisicaoEResposta },
          "wide",
        ),
      },
      {
        title: "Código em stream",
        text: "Clique em Gerar de novo: o código chega aos poucos e só as linhas novas ganham cor; o que já apareceu não pisca.",
        example: exampleRef("code-block-stream", { "stream.tsx": stream }, "wide"),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action: "Leva às ações, ao botão de copiar e à área do código.",
      },
      { keys: ["←", "→"], action: "Na área do código com foco, rola a linha longa." },
    ],
    notes: [
      'O código é um grupo nomeado pelo título; sem título, pelo nome "Código" e a linguagem.',
      "Copiar anuncia que o código foi copiado numa região viva, e o botão volta ao ícone de copiar depois.",
    ],
  },
  related: ["Markdown"],
  whenToUse:
    "Use para saída de comando, requisição e resposta de API, configuração em JSON e trechos de código.\n\n- Para um identificador curto no meio do texto, use `code` em linha (o **Markdown** já faz).\n- Para texto longo que não é código, use o **Markdown**.",
});
