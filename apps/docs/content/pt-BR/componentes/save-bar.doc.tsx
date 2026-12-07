import { SaveBar, saveBarParts, toast, type SaveBarProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import edicaoDeProduto from "../../../examples/save-bar/edicao-de-produto.example.tsx?raw";
import produto from "../../../examples/save-bar/produto.ts?raw";
import textoProprio from "../../../examples/save-bar/texto-proprio.example.tsx?raw";

// O Uso desenha a barra sempre com alteração pendente, na coluna do preview.
function PendingSaveBar(props: Pick<SaveBarProps, "placement" | "saving">) {
  return (
    <div className="flex w-full flex-col">
      <SaveBar
        {...props}
        dirty
        onSave={() => {
          toast.success("Produto atualizado");
        }}
        onDiscard={() => {
          toast("Alterações descartadas");
        }}
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "SaveBar",
  slug: "save-bar",
  category: "formulario",
  summary:
    "A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola.",
  thumbnail: <SaveBar dirty onSave={() => {}} onDiscard={() => {}} />,
  thumbnailScale: 0.55,
  usage: {
    component: PendingSaveBar,
    codeProps: { dirty: "dirty", onSave: "save", onDiscard: "reset" },
    controls: [
      {
        prop: "placement",
        kind: "segment",
        options: ["bottom", "bottom-start", "bottom-end", "top"],
      },
      { prop: "saving", kind: "switch" },
    ],
  },
  api: ["SaveBar"],
  anatomy: {
    parts: saveBarParts,
    labels: {
      indicator: "Ponto de aviso",
      text: "Texto",
      actions: "Linha dos botões",
      discard: "Descartar",
      save: "Salvar",
    },
    render: (classNames) => (
      <SaveBar dirty classNames={classNames} onSave={() => {}} onDiscard={() => {}} />
    ),
  },
  guide: {
    props: [
      {
        title: "Texto próprio",
        text: '`slots.text` troca o texto e recebe `{ saving }`. Aqui, a barra conta as configurações alteradas e fica no fim da linha (`placement="bottom-end"`). Se o `onSave` devolve uma `Promise`, a barra fica em salvando até ela terminar.',
        example: exampleRef("save-bar-texto-proprio", { "texto-proprio.tsx": textoProprio }),
      },
    ],
    examples: [
      {
        title: "Edição de produto com descartar",
        text: "Fora do `FormBuilder`, o `useDraft` dá o `dirty`, o `reset` e o `commit` da base depois de salvar. Descartar pede confirmação com `confirm()`. Mude o preço.",
        example: exampleRef(
          "save-bar-edicao-de-produto",
          { "edicao-de-produto.tsx": edicaoDeProduto, "produto.ts": produto },
          "app",
        ),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Tab"], action: "Chega ao Descartar e ao Salvar, na ordem." }],
    notes: [
      "A barra é uma região com nome (“Alterações não salvas”) e só existe com `dirty`.",
      "Salvando, o Descartar fica desabilitado e o Salvar mostra o carregando sem perder o foco.",
    ],
  },
  related: ["FormBuilder", "Page"],
  whenToUse:
    "Use numa tela de edição em que as mudanças se acumulam antes de salvar.\n\n- No `FormBuilder`, ligue a `saveBar` dele em vez de montar a barra.\n- Para salvar uma mudança só, na hora, prefira o botão da própria ação.",
});
