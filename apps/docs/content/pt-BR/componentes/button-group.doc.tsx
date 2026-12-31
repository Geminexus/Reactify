import { Button, ButtonGroup, type ButtonGroupProps } from "@geminexus/reactify";
import { MinusIcon, PlusIcon, Redo2Icon, Undo2Icon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import estados from "../../../examples/button-group/estados.example.tsx?raw";
import estilos from "../../../examples/button-group/estilos.example.tsx?raw";
import verticalELargura from "../../../examples/button-group/vertical-e-largura.example.tsx?raw";
import zoom from "../../../examples/button-group/zoom.example.tsx?raw";

// O Uso desenha dois botões de histórico dentro do grupo.
function HistoricoDoUso(props: Omit<ButtonGroupProps, "children" | "label">) {
  return (
    <ButtonGroup label="Histórico" {...props}>
      <Button prependIcon={<Undo2Icon aria-hidden />}>Desfazer</Button>
      <Button prependIcon={<Redo2Icon aria-hidden />}>Refazer</Button>
    </ButtonGroup>
  );
}

export default defineComponentDoc({
  name: "ButtonGroup",
  slug: "button-group",
  category: "contencao",
  summary:
    "Botões encostados numa peça só, para ações vizinhas: o estilo dado no grupo vale em todos.",
  thumbnail: (
    <ButtonGroup label="Zoom">
      <Button size="icon" aria-label="Diminuir o zoom">
        <MinusIcon aria-hidden />
      </Button>
      <Button className="min-w-16 tabular-nums">100%</Button>
      <Button size="icon" aria-label="Aumentar o zoom">
        <PlusIcon aria-hidden />
      </Button>
    </ButtonGroup>
  ),
  usage: {
    component: HistoricoDoUso,
    codeProps: { label: '"Histórico"' },
    children: "<Button>Desfazer</Button>\n<Button>Refazer</Button>",
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["outlined", "tonal", "flat", "text"],
        initial: "outlined",
      },
      { prop: "color", kind: "color", options: ["neutral", "primary"], initial: "neutral" },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"] },
      { prop: "orientation", kind: "segment", options: ["horizontal", "vertical"] },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["ButtonGroup"],
  guide: {
    props: [
      {
        title: "Ações vizinhas",
        text: "Os botões de dentro seguem sendo o `Button` do kit, cada um com o próprio clique, ícone e `disabled` com motivo. O grupo só os encosta: cantos retos por dentro e um fio só entre vizinhos. O `label` dá nome ao grupo para o leitor de tela.",
        example: exampleRef("button-group-zoom", { "zoom.tsx": zoom }),
      },
      {
        title: "Estilo no grupo",
        text: "`variant`, `color`, `size` e `rounded` escritos no grupo valem em todos os botões; o botão que escreve o próprio vence. No `outlined`, o fio é a borda; entre dois botões de fundo cheio (`flat`, `tonal`), um fio fino na cor da superfície em volta; no `text`, o fio da borda. O `plain` é texto solto e não faz grupo.",
        example: exampleRef("button-group-estilos", { "estilos.tsx": estilos }),
      },
      {
        title: "Largura toda e em pé",
        text: '`block` ocupa a largura do contêiner e divide em partes iguais. `orientation="vertical"` empilha os botões, na largura do maior. Em tela estreita, três botões com rótulo longo não cabem lado a lado: use `block` com rótulos curtos, ou o grupo em pé.',
        example: exampleRef("button-group-vertical-e-largura", {
          "vertical-e-largura.tsx": verticalELargura,
        }),
      },
    ],
    examples: [
      {
        title: "Em andamento, com menu e bloqueado",
        text: "O botão com `loading` mostra o indicador sem mudar de largura, então o grupo não se mexe. Um `ActionMenu` com `trigger` entra como mais um botão. `disabled` no grupo bloqueia todos; para dizer o motivo, use o `disabled` em texto no botão.",
        example: exampleRef("button-group-estados", { "estados.tsx": estados }),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Tab"], action: "Passa por cada botão do grupo: cada um é uma parada." }],
    notes: [
      'A raiz é um `role="group"` com o nome do `label`; sem ele, o grupo avisa em dev.',
      "O grupo não cria seleção: nenhum botão fica marcado. Para escolher um valor entre vários, o **ButtonToggle** tem o papel e o estado certos.",
      "O botão sob o ponteiro e o que tem o foco sobem sobre os vizinhos: a borda e o contorno de foco aparecem inteiros.",
    ],
  },
  related: ["Button", "ButtonToggle", "SplitButton", "ActionBar"],
  whenToUse:
    "Use para duas a quatro ações vizinhas que valem juntas: desfazer e refazer, diminuir e aumentar, anterior e próximo.\n\n- Para escolher um valor (período, alinhamento, modo de exibição), use o **ButtonToggle**.\n- Para a ação principal com variações num menu, use o **SplitButton**.\n- Para as ações de uma tela, que recolhem em “Mais ações” no celular, use a **ActionBar**.",
});
