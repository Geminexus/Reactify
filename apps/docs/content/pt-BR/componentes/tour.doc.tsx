import { Button, Tour, type TourProps } from "@geminexus/reactify";
import { useState } from "react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import acaoEAlvoClicavel from "../../../examples/tour/acao-e-alvo-clicavel.example.tsx?raw";
import boasVindas from "../../../examples/tour/boas-vindas.example.tsx?raw";
import cartaoProprio from "../../../examples/tour/cartao-proprio.example.tsx?raw";
import painel from "../../../examples/tour/painel.tsx?raw";
import soNaPrimeiraVisita from "../../../examples/tour/so-na-primeira-visita.example.tsx?raw";

const passos = [
  {
    title: "Boas-vindas ao painel",
    description: "Em dois passos você conhece o que mais vai usar.",
  },
  {
    target: "#uso-novo-pedido",
    title: "Crie o primeiro pedido",
    description: "O botão fica sempre no topo do painel.",
  },
];

// O Uso abre o passeio por um botão: a peça só aparece aberta, sobre a tela.
function PasseioDoUso(props: Pick<TourProps, "interactive">) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <Button id="uso-novo-pedido" variant="flat" color="primary">
        Novo pedido
      </Button>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Começar o passeio
      </Button>
      <Tour key={String(open)} {...props} steps={passos} open={open} onOpenChange={setOpen} />
    </div>
  );
}

export default defineComponentDoc({
  name: "Tour",
  slug: "tour",
  category: "contencao",
  summary:
    "O passeio guiado de boas-vindas: cada passo destaca uma parte da tela e explica o que ela faz, com Voltar, Próximo e Pular.",
  thumbnail: (
    <div className="flex w-72 flex-col gap-3 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg">
      <p className="m-0 text-title">Crie o primeiro pedido</p>
      <p className="m-0 text-meta text-muted-foreground">O botão fica sempre no topo do painel.</p>
      <div className="flex items-center gap-2">
        <span className="text-meta text-muted-foreground tabular-nums">2 de 4</span>
        <span className="ms-auto rounded-md bg-primary px-3 py-1 text-meta text-primary-foreground">
          Próximo
        </span>
      </div>
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: PasseioDoUso,
    codeProps: { steps: "steps", defaultOpen: "true" },
    controls: [{ prop: "interactive", kind: "switch" }],
  },
  api: ["Tour"],
  guide: {
    props: [
      {
        title: "Passos, alvo e lado do cartão",
        text: "Cada passo tem `title`, `description` e o `target`: um seletor CSS, um `ref` ou uma função que devolve o elemento. Sem `target`, o cartão abre no centro da tela (a abertura e o fim). `placement` pede um lado do alvo (`bottom` é o padrão); sem espaço, o kit troca de lado e nunca deixa o cartão sair da tela. O alvo fora da vista é rolado até ela, e o alvo que não está na tela é pulado, com aviso no console em desenvolvimento. Aberto e passo são controlados (`open`, `step`) ou não (`defaultOpen`, `defaultStep`).",
        example: exampleRef(
          "tour-boas-vindas",
          { "boas-vindas.tsx": boasVindas, "painel.tsx": painel },
          "wide",
        ),
      },
      {
        title: "Ação extra e alvo clicável",
        text: "`actions` põe ações do passo antes de Voltar e Próximo, no formato das ações do kit (`onSelect`, `href`, `dialog`). Por padrão o alvo fica à vista, mas só o cartão recebe clique e foco; com `interactive` (no passo ou no `Tour` inteiro), o alvo segue vivo: serve ao passo que pede para a pessoa experimentar.",
        example: exampleRef(
          "tour-acao-e-alvo-clicavel",
          { "acao-e-alvo-clicavel.tsx": acaoEAlvoClicavel, "painel.tsx": painel },
          "wide",
        ),
      },
      {
        title: "Só na primeira visita",
        text: "Com `storageKey`, o kit grava a chave no `localStorage` quando a pessoa conclui ou pula, e o `defaultOpen` deixa de abrir o passeio nas visitas seguintes. Troque a chave (`…-v2`) quando o passeio mudar e quiser mostrá-lo de novo a todos; para reabrir a pedido (“Rever o passeio”), use o `open` controlado. `onFinish` e `onSkip` dizem como a pessoa saiu.",
        example: exampleRef(
          "tour-so-na-primeira-visita",
          { "so-na-primeira-visita.tsx": soNaPrimeiraVisita, "painel.tsx": painel },
          "wide",
        ),
      },
      {
        title: "Cartão próprio",
        text: "`slots.card` troca o conteúdo do cartão e recebe o passo, a posição e as funções que andam pelo passeio (`next`, `previous`, `goTo`, `skip`, `finish`), além do `renderDefault`. A posição, o destaque, o foco preso e o teclado continuam do kit. `classNames` alcança cada parte, e `padding` é a folga do contorno em volta do alvo.",
        example: exampleRef(
          "tour-cartao-proprio",
          { "cartao-proprio.tsx": cartaoProprio, "painel.tsx": painel },
          "wide",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["→", "←"], action: "Próximo passo e passo anterior (fora de um campo de texto)." },
      { keys: ["Esc"], action: "Pula o passeio e devolve o foco a onde ele estava." },
      { keys: ["Tab"], action: "Anda pelos botões do cartão; o foco não sai dele." },
    ],
    notes: [
      "O cartão é um diálogo com o título do passo como nome; a posição e o título de cada passo são anunciados ao leitor de tela na troca.",
      "O foco fica preso no cartão e volta de onde saiu ao fechar. Com `interactive`, o alvo também recebe foco e clique.",
      "O destaque não depende só de cor: o resto da tela escurece e o alvo ganha um contorno.",
      "Em tela estreita (abaixo de 480px), o cartão vira folha presa à borda oposta ao alvo, para não cobrir o que mostra.",
      "O cartão e o recorte se movem sem animação com movimento reduzido.",
    ],
  },
  related: ["Popover", "Dialog", "Stepper"],
  whenToUse:
    "Use para apresentar uma tela a quem chega pela primeira vez, ou uma novidade a quem já usa, em poucos passos.\n\n- Para explicar um controle só, use o **Tooltip** ou o `hint` do campo.\n- Para um fluxo que a pessoa precisa concluir (cadastro, configuração inicial), use o **Stepper** ou o `FormDialog` com etapas.\n- Mais de cinco ou seis passos cansam: corte, ou divida em passeios por tela.",
});
