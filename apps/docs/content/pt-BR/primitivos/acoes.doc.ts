import { exampleRef } from "../../../app/doc/define";
import { definePrimitiveFamily } from "../../../app/doc/primitive-family";
import atalhos from "../../../examples/acoes/atalhos.example.tsx?raw";
import botao from "../../../examples/acoes/botao.example.tsx?raw";
import destaque from "../../../examples/acoes/destaque.example.tsx?raw";
import paginasDoRelatorio from "../../../examples/acoes/paginas-do-relatorio.example.tsx?raw";
import visualizacao from "../../../examples/acoes/visualizacao.example.tsx?raw";

export default definePrimitiveFamily({
  name: "Ações",
  slug: "acoes",
  summary:
    "Os botões crus, sobre o Base UI, para montar um controle fora do padrão. Na ação do dia a dia, use o [Button do kit](/componentes/button), com `loading`, motivo do desabilitado e o vocabulário de `variant` e `color`.",
  sections: [
    {
      title: "Button",
      text: "A caixa clicável com as variantes próprias dos primitivos (`default`, `outline`, `secondary`, `ghost`, `destructive`, `link`) e os tamanhos, inclusive os só de ícone. Ícone com `data-icon` ganha o recuo certo.",
      api: ["Button"],
      example: exampleRef("acoes-botao", { "botao.tsx": botao }),
    },
    {
      title: "ButtonGroup",
      text: "Botões encostados numa peça só, com `ButtonGroupText` para um texto entre eles e `ButtonGroupSeparator` para dividir.",
      api: ["ButtonGroup", "ButtonGroupText", "ButtonGroupSeparator"],
      example: exampleRef("acoes-paginas-do-relatorio", {
        "paginas-do-relatorio.tsx": paginasDoRelatorio,
      }),
    },
    {
      title: "Toggle",
      text: "Um botão que fica pressionado ou solto (`pressed`), para uma opção que vale na hora.",
      api: ["Toggle"],
      example: exampleRef("acoes-destaque", { "destaque.tsx": destaque }),
    },
    {
      title: "ToggleGroup",
      text: "Botões de alternância num grupo, com uma parada de Tab e as setas entre eles. O `value` é uma lista; sem `multiple`, só um fica marcado.",
      api: ["ToggleGroup", "ToggleGroupItem"],
      example: exampleRef("acoes-visualizacao", { "visualizacao.tsx": visualizacao }),
    },
    {
      title: "Kbd",
      text: "Uma tecla de atalho; o `KbdGroup` junta as teclas de uma combinação.",
      api: ["Kbd", "KbdGroup"],
      example: exampleRef("acoes-atalhos", { "atalhos.tsx": atalhos }),
    },
  ],
});
