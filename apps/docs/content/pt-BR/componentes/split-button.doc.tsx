import { SplitButton, splitButtonParts, type SplitButtonProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import estados from "../../../examples/split-button/estados.example.tsx?raw";
import estilos from "../../../examples/split-button/estilos.example.tsx?raw";
import larguraToda from "../../../examples/split-button/largura-toda.example.tsx?raw";
import salvar from "../../../examples/split-button/salvar.example.tsx?raw";

const acoes = [
  { id: "novo", label: "Salvar e criar outro", onSelect: () => {} },
  { id: "rascunho", label: "Salvar como rascunho", onSelect: () => {} },
];

// O Uso desenha o botão de salvar com as duas variações no menu.
function SalvarDoUso(props: Omit<SplitButtonProps, "children" | "actions">) {
  return (
    <SplitButton {...props} actions={acoes}>
      Salvar pedido
    </SplitButton>
  );
}

export default defineComponentDoc({
  name: "SplitButton",
  slug: "split-button",
  category: "contencao",
  summary:
    "A ação principal e, colada nela, a seta que abre o menu das variações: salvar, salvar e criar outro, salvar como rascunho.",
  thumbnail: (
    <SplitButton variant="flat" color="primary" actions={acoes}>
      Salvar pedido
    </SplitButton>
  ),
  usage: {
    component: SalvarDoUso,
    codeProps: { actions: "{acoes}", onClick: "{salvar}" },
    children: "Salvar pedido",
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["flat", "tonal", "outlined"],
        initial: "flat",
      },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "success"],
        initial: "primary",
      },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"] },
      { prop: "loading", kind: "switch" },
      {
        prop: "disabled",
        kind: "switch",
        label: "disabled (motivo)",
        on: { value: "Escolha o cliente.", code: '"Escolha o cliente."' },
      },
    ],
  },
  api: ["SplitButton"],
  anatomy: {
    parts: splitButtonParts,
    labels: { primary: "Botão da ação principal", toggle: "Seta que abre o menu" },
    render: (classNames) => (
      <SplitButton classNames={classNames} actions={acoes}>
        Salvar pedido
      </SplitButton>
    ),
  },
  guide: {
    props: [
      {
        title: "A principal e as variações",
        text: "O clique no botão roda a ação principal (`onClick`, ou `href` para outra página). A seta abre as `actions`, que são `ActionConfig`: o `onSelect` que devolve uma promessa deixa o item em andamento sozinho. Com `loading`, o botão mostra o indicador sem mudar de largura e a seta espera.",
        example: exampleRef("split-button-salvar", { "salvar.tsx": salvar }),
      },
      {
        title: "Estilo e tamanho",
        text: "`variant`, `color`, `size` e `rounded` valem nos dois botões. Entre os dois fica um fio só: a borda no `outlined`, um fio fino na cor da superfície entre fundos cheios.",
        example: exampleRef("split-button-estilos", { "estilos.tsx": estilos }),
      },
      {
        title: "Largura toda",
        text: "Com `block`, o botão principal cresce e a seta fica na largura dela: serve ao rodapé de um formulário no celular.",
        example: exampleRef("split-button-largura-toda", { "largura-toda.tsx": larguraToda }),
      },
    ],
    examples: [
      {
        title: "Bloqueado com motivo e ação que apaga",
        text: "`disabled` em texto mostra o motivo numa dica no botão principal e bloqueia a seta junto. No menu, a ação `destructive` vai para o fim, e o `confirm` pergunta antes de rodar.",
        example: exampleRef("split-button-estados", { "estados.tsx": estados }),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Duas paradas: o botão principal e a seta." },
      { keys: ["Enter", "Espaço"], action: "No botão, roda a ação; na seta, abre o menu." },
      { keys: ["↓", "↑"], action: "Com o menu aberto, andam pelas ações." },
      { keys: ["Esc"], action: "Fecha o menu e devolve o foco à seta." },
    ],
    notes: [
      "A seta tem nome próprio, tirado do rótulo (“Mais opções de Salvar pedido”), e diz que abre um menu (`aria-haspopup`, `aria-expanded`). Com rótulo que não é texto, passe o `menuLabel`.",
      "Em andamento, o botão principal mantém o nome e marca `aria-busy`; a seta fica desabilitada até a ação terminar.",
      "O motivo do `disabled` vira a descrição acessível do botão principal e abre no foco e no toque, não só no mouse.",
    ],
  },
  related: ["Button", "ButtonGroup", "ActionMenu", "ActionBar"],
  whenToUse:
    "Use quando uma ação é a mais comum e as outras são variações dela: salvar e salvar como rascunho, baixar em PDF e em outros formatos, pagar com cartão e com Pix.\n\n- Se nenhuma ação é a principal, use o **ActionMenu** com um `trigger`.\n- Para ações de mesmo peso lado a lado, use o **ButtonGroup**.\n- Para as ações de uma tela, a **ActionBar** já recolhe as secundárias num menu.",
});
