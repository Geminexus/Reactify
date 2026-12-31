import { Text } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cores from "../../../examples/text/cores.example.tsx?raw";
import emLinha from "../../../examples/text/em-linha.example.tsx?raw";
import papeis from "../../../examples/text/papeis.example.tsx?raw";

export default defineComponentDoc({
  name: "Text",
  slug: "text",
  category: "dados",
  summary:
    "Um texto no papel tipográfico do kit: tamanho, entrelinha e peso saem dos tokens, e a cor passa AA nos dois temas.",
  thumbnail: (
    <div className="flex w-64 flex-col gap-1">
      <Text size="label" color="muted">
        Entrega
      </Text>
      <Text>O pedido saiu para entrega.</Text>
      <Text size="meta" color="muted">
        Atualizado há 12 minutos
      </Text>
    </div>
  ),
  usage: {
    component: Text,
    children: "O pedido 1042 saiu para entrega e chega amanhã até as 18h.",
    controls: [
      {
        prop: "size",
        kind: "segment",
        options: ["body", "lead", "ui", "meta", "caption", "label"],
      },
      {
        prop: "color",
        kind: "segment",
        options: ["default", "muted", "primary", "success", "warning", "danger"],
      },
      { prop: "weight", kind: "segment", options: ["regular", "medium", "semibold"] },
      { prop: "align", kind: "segment", options: ["start", "center", "end"] },
    ],
  },
  api: ["Text"],
  guide: {
    props: [
      {
        title: "O papel do texto",
        text: '`size` escolhe o papel: <ApiValues of="Text.size" /> (padrão <ApiDefault of="Text.size" />). Cada papel traz o tamanho, a entrelinha e o peso dos tokens, e segue a escala do tema. `lead` abre uma seção; `ui` é o rótulo de um controle; `meta` é o detalhe de apoio; `caption`, a legenda miúda; `label`, o rótulo em caixa alta de um grupo.',
        example: exampleRef("text-papeis", { "papeis.tsx": papeis }),
      },
      {
        title: "Cor",
        text: '`color` é <ApiValues of="Text.color" />. Todas têm contraste AA sobre o fundo da página e do cartão, no claro e no escuro. Cor nunca é o único sinal: o texto de erro diz que é erro. `inherit` deixa a cor de quem está em volta.',
        example: exampleRef("text-cores", { "cores.tsx": cores }),
      },
      {
        title: "Tag, peso, alinhamento e número",
        text: "`as` troca a tag (o padrão é `p`; dentro de uma frase, `span`, `strong` ou `em`). `weight` muda o peso quando ele difere do papel. `align` usa `start` e `end`, que seguem a direção do texto. `wrap` decide a quebra: o parágrafo já evita a palavra sozinha na última linha (`pretty`), e `balance` iguala as linhas de um texto curto. `numeric` põe algarismos de mesma largura, para o número em coluna.",
        example: exampleRef("text-em-linha", { "em-linha.tsx": emLinha }),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "A peça desenha a tag pedida em `as`, sem papel ARIA a mais: o parágrafo é um `p`, a ênfase é `strong` ou `em`.",
      "O tamanho segue a escala do tema e o tamanho de interface escolhido pela pessoa; nada é fixo em pixel.",
      "O `Text` não tem margem própria: o espaço entre textos é de quem os empilha (`Stack`, `gap`).",
    ],
  },
  related: ["Heading", "Link", "TruncatedText", "ExpandableText"],
  whenToUse:
    "Use para o texto corrido e os textos de apoio de uma tela.\n\n- Para título, use o **Heading**.\n- Para o texto que pode não caber, use o **TruncatedText** (corta e mostra inteiro no foco e no ponteiro) ou o **ExpandableText** (mostra mais no lugar).\n- Para link, use o **Link**.\n- As classes de papel (`text-body`, `text-meta`) continuam valendo em elemento próprio: a peça é o caminho curto, não o único.",
});
