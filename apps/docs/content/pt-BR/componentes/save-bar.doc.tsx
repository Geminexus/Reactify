import { SaveBar, saveBarParts, toast, type SaveBarProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import edicaoDeProduto from "../../../examples/save-bar/edicao-de-produto.example.tsx?raw";
import produto from "../../../examples/save-bar/produto.ts?raw";
import sairSemSalvar from "../../../examples/save-bar/sair-sem-salvar.example.tsx?raw";
import sempreAVista from "../../../examples/save-bar/sempre-a-vista.example.tsx?raw";
import textoProprio from "../../../examples/save-bar/texto-proprio.example.tsx?raw";

// O Uso desenha a barra sempre com alteração pendente, na coluna do preview.
function PendingSaveBar(props: Pick<SaveBarProps, "placement" | "saving" | "persistent">) {
  return (
    <div className="flex w-full flex-col">
      <SaveBar
        {...props}
        dirty
        // O preview fica dentro da página de docs: sem o aviso ao fechar a aba.
        warnOnUnload={false}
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
  thumbnail: <SaveBar dirty warnOnUnload={false} onSave={() => {}} onDiscard={() => {}} />,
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
      { prop: "persistent", kind: "switch" },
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
      <SaveBar
        dirty
        warnOnUnload={false}
        classNames={classNames}
        onSave={() => {}}
        onDiscard={() => {}}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Texto próprio",
        text: '`slots.text` troca o texto e recebe `{ saving, saved }`. Aqui, a barra conta as configurações alteradas e fica no fim da linha (`placement="bottom-end"`). Se o `onSave` devolve uma `Promise`, a barra fica em salvando até ela terminar.',
        example: exampleRef("save-bar-texto-proprio", { "texto-proprio.tsx": textoProprio }),
      },
      {
        title: "Confirmação de salvo e barra sempre à vista",
        text: "Depois de um salvar que deu certo, a barra confirma “Alterações salvas” pelo `Timing.success` (2000 ms) e sai sozinha: não precisa de toast. Se o salvar falha, o `dirty` continua e nada é confirmado; descartar também não confirma. Com `persistent`, a barra fica à vista também sem alteração, com os botões desabilitados: serve ao editor e à tela de configurações, onde a pessoa quer ver o estado o tempo todo. Edite a observação e salve.",
        example: exampleRef("save-bar-sempre-a-vista", { "sempre-a-vista.tsx": sempreAVista }),
      },
      {
        title: "Sair sem salvar",
        text: "Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba (`warnOnUnload={false}` desliga). Para a saída dentro do app, o `useUnsavedChanges(dirty)` dá o `confirmLeave()`: sem alteração resolve `true` na hora; com alteração, abre a confirmação do kit. Ligue-o ao botão de voltar e ao bloqueador do seu roteador. Mude o nome e clique em “Clientes”.",
        example: exampleRef("save-bar-sair-sem-salvar", { "sair-sem-salvar.tsx": sairSemSalvar }),
      },
    ],
    examples: [
      {
        title: "Edição de produto com descartar",
        text: "Fora do `FormBuilder`, o `useDraft` dá o `dirty`, o `reset` e o `commit` da base depois de salvar; a barra confirma o salvo sozinha. Descartar pede confirmação com `confirm()`. Mude o preço.",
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
      "A barra é uma região com nome (“Alterações não salvas”) e só existe com `dirty`; com `persistent`, o nome muda para “Alterações salvas” quando não há pendência.",
      "A confirmação de salvo é anunciada ao leitor de tela e traz o ✓ além da cor.",
      "Salvando, o Descartar fica desabilitado e o Salvar mostra o carregando sem perder o foco.",
    ],
  },
  related: ["FormBuilder", "Page"],
  whenToUse:
    "Use numa tela de edição em que as mudanças se acumulam antes de salvar.\n\n- No `FormBuilder`, ligue a `saveBar` dele em vez de montar a barra.\n- Para salvar uma mudança só, na hora, prefira o botão da própria ação.",
});
