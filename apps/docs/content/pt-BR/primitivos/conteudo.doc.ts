import { exampleRef } from "../../../app/doc/define";
import { definePrimitiveFamily } from "../../../app/doc/primitive-family";
import cartao from "../../../examples/conteudo/cartao.example.tsx?raw";
import diferenca from "../../../examples/conteudo/diferenca.example.tsx?raw";
import endereco from "../../../examples/conteudo/endereco.example.tsx?raw";
import equipe from "../../../examples/conteudo/equipe.example.tsx?raw";
import estoque from "../../../examples/conteudo/estoque.example.tsx?raw";
import faturas from "../../../examples/conteudo/faturas.example.tsx?raw";
import marcas from "../../../examples/conteudo/marcas.example.tsx?raw";
import selos from "../../../examples/conteudo/selos.example.tsx?raw";
import separador from "../../../examples/conteudo/separador.example.tsx?raw";
import tarefas from "../../../examples/conteudo/tarefas.example.tsx?raw";

export default definePrimitiveFamily({
  name: "Conteúdo",
  slug: "conteudo",
  summary:
    "As peças cruas para mostrar dados: cartão, linha, tabela, selo, avatar e bloco de código. Para uma lista ou tabela com busca, ordem e página, use os [componentes de dados](/componentes#dados).",
  sections: [
    {
      title: "Card",
      text: "Uma caixa com cabeçalho, conteúdo e rodapé. O `CardAction` põe um selo ou um botão no canto do cabeçalho.",
      api: ["Card", "CardHeader", "CardAction"],
      example: exampleRef("conteudo-cartao", { "cartao.tsx": cartao }),
    },
    {
      title: "Item",
      text: "Uma linha com mídia, título, descrição e ações. O `ItemGroup` empilha as linhas como lista.",
      api: ["Item", "ItemMedia", "ItemGroup"],
      example: exampleRef("conteudo-estoque", { "estoque.tsx": estoque }),
    },
    {
      title: "Table",
      text: "A tabela HTML com o estilo do kit, que rola na horizontal quando não cabe. Sem busca, ordem nem página: isso é da `DataTable`.",
      api: ["Table"],
      example: exampleRef("conteudo-faturas", { "faturas.tsx": faturas }),
    },
    {
      title: "Separator",
      text: "Um fio entre blocos, na horizontal ou na vertical (`orientation`).",
      api: ["Separator"],
      example: exampleRef("conteudo-separador", { "separador.tsx": separador }),
    },
    {
      title: "ScrollArea",
      text: "Uma área de altura fixa que rola por dentro, com a barra fina do kit.",
      api: ["ScrollArea"],
      example: exampleRef("conteudo-tarefas", { "tarefas.tsx": tarefas }),
    },
    {
      title: "Collapsible",
      text: "Mostra e esconde um trecho pelo gatilho. O `render` do gatilho troca o elemento, aqui por um botão de ícone.",
      api: ["Collapsible", "CollapsibleTrigger"],
      example: exampleRef("conteudo-endereco", { "endereco.tsx": endereco }),
    },
    {
      title: "CodeBlock",
      text: "Um bloco de código por partes, com título, botão de copiar e linhas marcadas (`added`, `removed`). Para destacar a sintaxe, use o `CodeBlock` do kit.",
      api: ["CodeBlock", "CodeBlockContent", "CodeBlockLine", "CodeBlockCopyButton"],
      example: exampleRef("conteudo-diferenca", { "diferenca.tsx": diferenca }),
    },
    {
      title: "Avatar",
      text: "A foto redonda de uma pessoa ou marca, com as iniciais enquanto a imagem não carrega. O `AvatarGroup` sobrepõe vários.",
      api: ["Avatar", "AvatarGroup"],
      example: exampleRef("conteudo-equipe", { "equipe.tsx": equipe }),
    },
    {
      title: "Badge",
      text: "Um selo curto de estado ou categoria, com ícone opcional.",
      api: ["Badge"],
      example: exampleRef("conteudo-selos", { "selos.tsx": selos }),
    },
    {
      title: "Marker",
      text: "Uma marca de texto apagado numa linha: solta, entre fios (`separator`) ou com fio embaixo (`border`).",
      api: ["Marker"],
      example: exampleRef("conteudo-marcas", { "marcas.tsx": marcas }),
    },
  ],
});
