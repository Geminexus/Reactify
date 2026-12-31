import { Heading } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import apresentacao from "../../../examples/heading/apresentacao.example.tsx?raw";
import niveis from "../../../examples/heading/niveis.example.tsx?raw";
import tamanhoENivel from "../../../examples/heading/tamanho-e-nivel.example.tsx?raw";

export default defineComponentDoc({
  name: "Heading",
  slug: "heading",
  category: "dados",
  summary:
    "Um título no papel tipográfico do kit, com o nível (a estrutura da página) separado do tamanho (o desenho).",
  thumbnail: (
    <div className="flex w-64 flex-col gap-1">
      <Heading level={2} size="display">
        Pedidos
      </Heading>
      <Heading level={3} size="title">
        Aguardando pagamento
      </Heading>
    </div>
  ),
  usage: {
    component: Heading,
    children: "Pedidos da semana",
    controls: [
      {
        prop: "size",
        kind: "segment",
        options: ["title", "heading", "display", "section", "hero"],
      },
      { prop: "color", kind: "segment", options: ["default", "muted", "primary"] },
      { prop: "align", kind: "segment", options: ["start", "center", "end"] },
    ],
  },
  api: ["Heading"],
  guide: {
    props: [
      {
        title: "Nível",
        text: '`level` vai de 1 a 6 (padrão <ApiDefault of="Heading.level" />) e decide a tag, de `h1` a `h6`. É a estrutura da página: o leitor de tela navega por ela, então os níveis não pulam (depois de um `h2` vem um `h3`, não um `h4`). Sem `size`, o tamanho sai do nível: o `1` é `display`, o `2` é `heading` e os demais são `title`.',
        example: exampleRef("heading-niveis", { "niveis.tsx": niveis }),
      },
      {
        title: "Tamanho separado do nível",
        text: '`size` é <ApiValues of="Heading.size" /> e muda só o desenho. Serve quando a estrutura pede um nível e a tela pede outro tamanho: o título de um cartão dentro de uma seção é um `h3` do tamanho de um `title`, e o número em destaque pode ser um `h3` do tamanho de um `display`.',
        example: exampleRef("heading-tamanho-e-nivel", { "tamanho-e-nivel.tsx": tamanhoENivel }),
      },
    ],
    examples: [
      {
        title: "Página de apresentação",
        text: "`hero` e `section` são os tamanhos de página de apresentação: crescem com a largura do contêiner, então o título cabe em 390px e ganha corpo em tela larga. O título quebra com as linhas iguais (`wrap` é `balance` por padrão).",
        example: exampleRef("heading-apresentacao", { "apresentacao.tsx": apresentacao }),
      },
    ],
  },
  a11y: {
    notes: [
      "O `level` é o que o leitor de tela lê e usa para navegar; o `size` não muda a estrutura.",
      "Uma página tem um `h1`. Os níveis descem um de cada vez.",
      "O `Heading` não tem margem própria: o espaço em volta é de quem o compõe.",
    ],
  },
  related: ["Text", "Page", "Section", "Hero"],
  whenToUse:
    "Use para o título solto de um trecho da tela.\n\n- O título da página já vem na **Page** (`title`), o de um bloco de apresentação na **Section** e no **Hero**, e o do cartão no **Card**: use a prop da peça, que cuida do nível.\n- Para o texto corrido, use o **Text**.",
});
