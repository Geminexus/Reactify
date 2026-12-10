import { Button, Tooltip, type TooltipProps } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import acoesDaFatura from "../../../examples/tooltip/acoes-da-fatura.example.tsx?raw";
import atalho from "../../../examples/tooltip/atalho.example.tsx?raw";
import atraso from "../../../examples/tooltip/atraso.example.tsx?raw";
import motivoDoDesabilitado from "../../../examples/tooltip/motivo-do-desabilitado.example.tsx?raw";
import noToque from "../../../examples/tooltip/no-toque.example.tsx?raw";

// O Uso desenha a dica de um botão só de ícone; o código traz as props fixas e as dos controles.
function DownloadHint(props: Pick<TooltipProps, "side" | "align" | "openOnClick" | "disabled">) {
  return (
    <Tooltip {...props} content="Baixar a nota fiscal do pedido">
      <Button variant="outlined" color="neutral" size="icon" aria-label="Baixar nota fiscal">
        <DownloadIcon aria-hidden />
      </Button>
    </Tooltip>
  );
}

export default defineComponentDoc({
  name: "Tooltip",
  slug: "tooltip",
  category: "contencao",
  summary:
    "Dica curta ao passar o mouse ou focar com o teclado: nomeia um botão só de ícone ou mostra o atalho de uma ação.",
  // A dica abre num portal, que a miniatura estática não desenha: o balão
  // fica à mão, sobre o botão.
  thumbnail: (
    <div className="flex flex-col items-center gap-2">
      <span className="rounded-lg bg-foreground px-3 py-1.5 text-xs text-background">
        Baixar a nota fiscal do pedido
      </span>
      <Button variant="outlined" color="neutral" size="icon" aria-label="Baixar nota fiscal">
        <DownloadIcon aria-hidden />
      </Button>
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: DownloadHint,
    codeProps: {
      content: '"Baixar a nota fiscal do pedido"',
    },
    children:
      '<Button variant="outlined" color="neutral" size="icon" aria-label="Baixar nota fiscal"><DownloadIcon aria-hidden /></Button>',
    controls: [
      {
        prop: "side",
        kind: "segment",
        options: ["top", "right", "bottom", "left"],
        initial: "top",
      },
      { prop: "align", kind: "segment", options: ["start", "center", "end"], initial: "center" },
      { prop: "openOnClick", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["Tooltip"],
  guide: {
    props: [
      {
        title: "Botão só de ícone",
        text: "Cada botão tem o próprio `aria-label`; a dica repete o nome para quem usa o mouse. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma abrir, a vizinha abre na hora.",
        example: exampleRef("tooltip-acoes-da-fatura", { "acoes-da-fatura.tsx": acoesDaFatura }),
      },
      {
        title: "Motivo do desabilitado",
        text: 'O motivo de um botão desabilitado vai no `disabled` do `Button` (`disabled="motivo"`), que mostra a dica no mouse, no foco e no toque e a lê como descrição. Não embrulhe o botão num `Tooltip`.',
        example: exampleRef("tooltip-motivo-do-desabilitado", {
          "motivo-do-desabilitado.tsx": motivoDoDesabilitado,
        }),
      },
      {
        title: "Atalho de teclado",
        text: "`content` aceita qualquer nó: aqui, o rótulo e o atalho da ação, com o `Kbd` dos primitivos. As props nativas (`id`, `data-*`) e a `ref` vão ao balão.",
        example: exampleRef("tooltip-atalho", { "atalho.tsx": atalho }),
      },
      {
        title: "No toque",
        text: "No celular não há hover: com `openOnClick`, o toque abre a dica e o toque fora fecha. O `onClick` do botão continua valendo.",
        example: exampleRef("tooltip-no-toque", { "no-toque.tsx": noToque }, { width: "mobile" }),
      },
      {
        title: "Atraso",
        text: "`delay` é quanto o mouse espera até a dica abrir, em milissegundos; o foco pelo teclado abre sem esperar. O padrão do app vai na chave `Tooltip` do `KitProvider.defaults`, e a instância vence.",
        example: exampleRef("tooltip-atraso", { "atraso.tsx": atraso }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Focar o elemento abre a dica, sem o atraso." },
      { keys: ["Esc"], action: "Fecha a dica, com o foco no lugar." },
    ],
    notes: [
      "A dica complementa o elemento, nunca é a única forma de ler algo essencial: no toque, sem `openOnClick`, ela não abre.",
      "O botão só de ícone precisa do `aria-label`: a dica não lhe dá nome.",
      "Para texto cortado, use o **TruncatedText**, que abre o texto inteiro na dica no mouse e no foco.",
    ],
  },
  related: ["Popover", "Button", "TruncatedText"],
  whenToUse:
    "Use para nomear um botão só de ícone ou mostrar o atalho de uma ação.\n\n- Para informação essencial, deixe-a visível: no celular não há hover.\n- Para o motivo de um botão desabilitado, passe o texto em `disabled` do **Button**.\n- Para conteúdo que se usa (campos, botões), use o **Popover**.",
});
