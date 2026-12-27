import { Card, Reveal, type RevealProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import efeitos from "../../../examples/reveal/efeitos.example.tsx?raw";
import gradeEmCascata from "../../../examples/reveal/grade-em-cascata.example.tsx?raw";
import recursos from "../../../examples/reveal/recursos.ts?raw";

const cards = ["Pedidos", "Clientes", "Estoque"];

// O Uso desenha três cartões; o efeito aparece ao rolar a página até eles.
function TresCartoes(props: Omit<RevealProps, "children">) {
  return (
    <Reveal {...props} className="grid w-full max-w-lg grid-cols-3 gap-3">
      {cards.map((title) => (
        <Card key={title} title={title} variant="outlined" />
      ))}
    </Reveal>
  );
}

export default defineComponentDoc({
  name: "Reveal",
  slug: "reveal",
  category: "dados",
  summary:
    "Conteúdo que entra com movimento quando a rolagem chega nele, inteiro ou em cascata, sem esconder nada no HTML do servidor.",
  thumbnail: (
    <div className="grid w-72 grid-cols-3 gap-2">
      {cards.map((title, index) => (
        <div
          key={title}
          className="rounded-lg border border-border bg-card p-3 text-meta"
          style={{ opacity: 0.4 + index * 0.3, translate: `0 ${(2 - index) * 6}px` }}
        >
          {title}
        </div>
      ))}
    </div>
  ),
  usage: {
    component: TresCartoes,
    children: '<Card title="Pedidos" />\n<Card title="Clientes" />\n<Card title="Estoque" />',
    controls: [
      { prop: "effect", kind: "segment", options: ["rise", "fade", "scale", "blur"] },
      { prop: "stagger", kind: "switch", initial: true },
      { prop: "once", kind: "switch", initial: true },
    ],
  },
  api: ["Reveal"],
  guide: {
    props: [
      {
        title: "Cascata",
        text: "Com `stagger`, quem entra são os filhos diretos, um depois do outro: `true` usa 40 ms entre eles, e um número dá o intervalo em ms. A cascata para no oitavo passo, então uma lista longa não demora a aparecer. A peça é o próprio contêiner: a grade vai no `className`.",
        example: exampleRef(
          "reveal-grade-em-cascata",
          { "grade-em-cascata.tsx": gradeEmCascata, "recursos.ts": recursos },
          { layout: "app", height: "fill" },
        ),
      },
      {
        title: "Efeitos",
        text: '`effect` é <ApiValues of="Reveal.effect" /> (padrão <ApiDefault of="Reveal.effect" />). Todos duram 320 ms, o teto de movimento do kit. Com `once={false}`, o conteúdo volta a esperar quando sai da tela e entra de novo; `delay` atrasa a entrada, e `threshold` diz quanto do bloco precisa estar à vista.',
        example: exampleRef(
          "reveal-efeitos",
          { "efeitos.tsx": efeitos },
          { layout: "app", height: "fill" },
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "No HTML do servidor o conteúdo está inteiro e visível: buscadores, leitores sem JavaScript e a primeira pintura não dependem do movimento.",
      "O que já está à vista ao carregar não anima nem pisca. Só o que está abaixo da dobra espera escondido, depois que o navegador assume.",
      "No movimento reduzido (`prefers-reduced-motion`), nada se esconde nem se move.",
      "A ordem de leitura e de foco é a do DOM: a cascata muda só o instante em que cada filho aparece.",
    ],
  },
  related: ["Card", "Skeleton", "List"],
  whenToUse:
    "Use em páginas de apresentação e painéis longos, para dar ritmo ao que aparece na rolagem: seções, grades de recursos, depoimentos, números.\n\n- Não use em conteúdo que a pessoa precisa ler na hora (formulário, tabela de trabalho): ali o movimento atrasa.\n- Para item que entra e sai de uma lista, a **List** já anima sozinha.\n- Para o lugar de um conteúdo que carrega, use o **Skeleton**.",
});
