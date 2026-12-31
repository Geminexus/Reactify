import { Spinner, spinnerParts } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cores from "../../../examples/spinner/cores.example.tsx?raw";
import emLinha from "../../../examples/spinner/em-linha.example.tsx?raw";
import painel from "../../../examples/spinner/painel.example.tsx?raw";
import tamanhos from "../../../examples/spinner/tamanhos.example.tsx?raw";

export default defineComponentDoc({
  name: "Spinner",
  slug: "spinner",
  category: "feedback",
  summary:
    "O indicador de andamento solto: gira na cor e na altura do texto em volta, com nome para o leitor de tela.",
  thumbnail: (
    <div className="flex items-center gap-5 text-muted-foreground">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" color="primary" />
      <Spinner size="xl" color="progress" />
    </div>
  ),
  usage: {
    component: Spinner,
    controls: [
      { prop: "size", kind: "segment", options: ["sm", "md", "lg", "xl"], initial: "lg" },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "progress", "success", "neutral"],
        initial: "primary",
      },
    ],
  },
  api: ["Spinner"],
  anatomy: {
    parts: spinnerParts,
    labels: { icon: "Ícone que gira" },
    render: (classNames) => <Spinner size="xl" classNames={classNames} />,
  },
  guide: {
    props: [
      {
        title: "Tamanhos",
        text: "`size` fixa o tamanho: `sm` 16px, `md` 20px, `lg` 24px e `xl` 32px.",
        example: exampleRef("spinner-tamanhos", { "tamanhos.tsx": tamanhos }),
      },
      {
        title: "Na linha do texto",
        text: "Sem `size`, o indicador tem a altura da letra e a cor do texto em volta: cabe num parágrafo, num título ou num item de lista sem ajuste. Quando o texto ao lado já diz o que carrega, `label={null}` o deixa decorativo, para o leitor de tela não ouvir duas vezes.",
        example: exampleRef("spinner-em-linha", { "em-linha.tsx": emLinha }),
      },
      {
        title: "Cor",
        text: "`color` é um tom do kit ou uma cor CSS. Sem ele, herda a do texto.",
        example: exampleRef("spinner-cores", { "cores.tsx": cores }),
      },
    ],
    examples: [
      {
        title: "Num bloco pequeno",
        text: "Para um trecho curto, sem forma conhecida de antemão, o indicador no centro com o `label` dizendo o que está em andamento.",
        example: exampleRef("spinner-painel", { "painel.tsx": painel }),
      },
    ],
  },
  a11y: {
    notes: [
      'Com `label` (ou sem nada, com o “Carregando” do idioma), o indicador é um `role="status"` com esse nome.',
      "`label={null}` o tira da árvore de acessibilidade: use ao lado de um texto que já diz o que carrega, ou dentro de uma região que já anuncia (`QueryState`, `Skeleton` com preset, botão com `loading`).",
      "No movimento reduzido o ícone fica parado: o nome e o texto ao lado seguem dizendo que há algo em andamento.",
    ],
  },
  related: ["Progress", "Skeleton", "QueryState", "Button"],
  whenToUse:
    "Use para um andamento curto e sem medida, num lugar pequeno: ao lado de um texto, numa célula, num bloco sem forma conhecida.\n\n- Num botão que espera, use o `loading` do **Button**: ele mantém a largura e o foco.\n- Numa região com forma conhecida (lista, tabela, cartão), use o **Skeleton** ou o **QueryState**: o conteúdo chega sem deslocar o layout.\n- Quando dá para medir o quanto falta, use o **Progress**.",
});
