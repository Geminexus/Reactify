import { Button, Dialog, TextField, type DialogProps } from "@geminexus/reactify";
import { ArchiveIcon } from "lucide-react";
import type { ReactNode } from "react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import caixaComoConteiner from "../../../examples/dialog/caixa-como-conteiner.example.tsx?raw";
import celular from "../../../examples/dialog/celular.example.tsx?raw";
import fundoDoPainel from "../../../examples/dialog/fundo-do-painel.example.tsx?raw";
import confirmarAoFechar from "../../../examples/dialog/confirmar-ao-fechar.example.tsx?raw";
import confirmation from "../../../examples/dialog/confirmation.example.tsx?raw";
import confirmationSubpecas from "../../../examples/dialog/confirmation-subpecas.example.tsx?raw";
import excluirCliente from "../../../examples/dialog/excluir-cliente.example.tsx?raw";
import novaTarefa from "../../../examples/dialog/nova-tarefa.example.tsx?raw";
import pedidoControlado from "../../../examples/dialog/pedido-controlado.example.tsx?raw";
import persistente from "../../../examples/dialog/persistente.example.tsx?raw";

// O Uso abre a renomeação pelo gatilho; o código traz as props fixas e as dos controles.
function RenameProject(
  props: Pick<DialogProps, "size" | "mobile" | "closable" | "persistent" | "confirmOnClose">,
) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Renomear projeto
        </Button>
      }
      title="Renomear projeto"
      description="O nome aparece nas tarefas e nos relatórios."
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Salvar nome
          </Button>
        </>
      )}
    >
      <TextField label="Nome do projeto" defaultValue="Reforma da loja do centro" />
    </Dialog>
  );
}

// O diálogo e a confirmação abrem num portal, que a miniatura estática não
// desenha: a caixa fica à mão, com o conteúdo de dentro.
function StaticBox({
  title,
  description,
  children,
  actions,
}: {
  title: string;
  description: string;
  children?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="flex w-96 flex-col gap-4 rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg">
      <div className="flex flex-col gap-1">
        <p className="text-title text-foreground">{title}</p>
        <p className="text-meta text-muted-foreground">{description}</p>
      </div>
      {children}
      <div className="flex justify-end gap-2">{actions}</div>
    </div>
  );
}

export default defineComponentDoc({
  name: "Dialog",
  slug: "dialog",
  category: "contencao",
  summary:
    "Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo gatilho sem estado no app, vira bottom sheet no celular e pergunta antes de perder o que foi digitado.",
  thumbnail: (
    <StaticBox
      title="Renomear projeto"
      description="O nome aparece nas tarefas e nos relatórios."
      actions={
        <>
          <Button variant="outlined" color="neutral">
            Cancelar
          </Button>
          <Button variant="flat" color="primary">
            Salvar nome
          </Button>
        </>
      }
    >
      <TextField label="Nome do projeto" defaultValue="Reforma da loja do centro" />
    </StaticBox>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: RenameProject,
    children: '<TextField label="Nome do projeto" defaultValue="Reforma da loja do centro" />',
    codeProps: {
      trigger: '<Button variant="flat" color="primary">Renomear projeto</Button>',
      title: '"Renomear projeto"',
      description: '"O nome aparece nas tarefas e nos relatórios."',
      actions:
        '({ close }) => <><Button onClick={close}>Cancelar</Button><Button variant="flat" color="primary" onClick={close}>Salvar nome</Button></>',
    },
    controls: [
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"], initial: "md" },
      { prop: "mobile", kind: "segment", options: ["sheet", "dialog"] },
      { prop: "closable", kind: "switch", initial: true },
      { prop: "persistent", kind: "switch" },
      { prop: "confirmOnClose", kind: "switch" },
    ],
  },
  api: ["Dialog", "Confirmation"],
  members: [
    {
      name: "Confirmation",
      text: "A confirmação declarativa, com gatilho próprio: o mesmo `alertdialog` do `confirm()`, centrado também no celular. O `onConfirm` em `Promise` deixa a caixa carregando até resolver.",
      example: exampleRef("dialog-confirmation", { "confirmation.tsx": confirmation }),
      thumbnail: (
        <StaticBox
          title="Arquivar as tarefas concluídas?"
          description="Elas saem do quadro e ficam no arquivo do projeto."
          actions={
            <>
              <Button variant="outlined" color="neutral">
                Manter no quadro
              </Button>
              <Button variant="flat" color="primary" prependIcon={<ArchiveIcon aria-hidden />}>
                Arquivar tarefas
              </Button>
            </>
          }
        />
      ),
      thumbnailScale: 0.5,
    },
  ],
  guide: {
    props: [
      {
        title: "Formulário e fechar por dentro",
        text: 'Com `onSubmit`, corpo e rodapé viram um `<form>`: Enter num campo ou o botão `type="submit"` envia, sem recarregar a página. `actions` e `children` em função recebem `{ close }`, que fecha sem estado no app. `slots.header` troca o conteúdo do cabeçalho (um selo ao lado do título) e recebe `renderTitle`, `renderDescription` e `renderDefault`: desenhe o título do kit, que dá nome ao diálogo.',
        example: exampleRef("dialog-nova-tarefa", { "nova-tarefa.tsx": novaTarefa }, "wide"),
      },
      {
        title: "Confirmar ao fechar",
        text: 'Mude o endereço e tente sair com Esc, o X ou um clique fora: `confirmOnClose` pergunta "Descartar alterações?". Em função, é lido na hora de fechar. O Cancelar e o Salvar fecham pelo `close()`, sem perguntar.',
        example: exampleRef("dialog-confirmar-ao-fechar", {
          "confirmar-ao-fechar.tsx": confirmarAoFechar,
        }),
      },
      {
        title: "Escolha obrigatória",
        text: "`persistent` recusa Esc, clique fora e o gesto de voltar (o diálogo pulsa para avisar) e `closable={false}` tira o X: a pessoa decide por uma das ações.",
        example: exampleRef("dialog-persistente", { "persistente.tsx": persistente }),
      },
      {
        title: "Celular",
        text: 'Abaixo de 768px de tela (`md`), o diálogo vira bottom sheet com alça: tocar nela, ou arrastá-la para cima, ocupa a tela; arrastar para baixo fecha, e a saída segue o ritmo do dedo. Maximizado, a alça descendo encolhe o sheet até a altura do conteúdo (ou da dobra) e, dali, o desliza para fora: soltar abaixo dessa altura, ou num arremesso para baixo, fecha num gesto só; acima dela, volta ao compacto. `mobile="dialog"` mantém a caixa centrada, e `fullscreen="mobile"` abre em tela cheia. O maximizar é estado do app quando ele quiser (`maximized`, `defaultMaximized`, `onMaximizedChange`), e o conteúdo o lê e muda por `useDialogControls()` (um "Ver mais" que abre o sheet inteiro), com o `expanding` enquanto a alça sobe. `<DialogFold />` marca até onde o sheet abre: o resto fica montado embaixo e aparece ao arrastar ou maximizar. Aqui o exemplo abre já aberto (`defaultOpen`).',
        example: exampleRef(
          "dialog-celular",
          { "celular.tsx": celular },
          { layout: "app", width: "mobile", height: "content" },
        ),
      },
      {
        title: "Fundo e título escondido",
        text: "`background` desenha atrás do painel inteiro (alça, cabeçalho, corpo e rodapé), no formato dele: segue o raio da caixa e o do sheet, que fica reto quando maximizado, e não rola com o corpo. Serve para a capa borrada de um item ou um degradê. `titleHidden` deixa o título só para o leitor de tela, por breakpoint (`{ mobile: true }`): sem descrição, o cabeçalho some junto e o conteúdo sobe até a alça.",
        example: exampleRef(
          "dialog-fundo-do-painel",
          { "fundo-do-painel.tsx": fundoDoPainel },
          { layout: "app", width: "mobile", height: "content" },
        ),
      },
      {
        title: "Breakpoints da caixa",
        text: 'A caixa abre num portal, fora de qualquer painel. Com `breakpointsOf="container"`, os valores por breakpoint do conteúdo seguem a largura dela: no `size="lg"` (672px), preço e estoque ficam lado a lado a partir de 640px de caixa (`sm`); no sheet do celular, um embaixo do outro.',
        example: exampleRef("dialog-caixa-como-conteiner", {
          "caixa-como-conteiner.tsx": caixaComoConteiner,
        }),
      },
      {
        title: "Subpeças da confirmação",
        text: "`slotProps` troca as props das subpeças da `Confirmation` sem mudar o comportamento: `dialog` (`size`, `mobile`, `className`, `classNames`), `confirmButton` e `cancelButton` (`variant`, `color`, `className`) e `alert` (o erro). O `classNames.confirm` e o `cancel` continuam e somam. As props nativas (`data-*`, `ref`) chegam à caixa, no `Dialog` e na `Confirmation`; os estados (`data-fullscreen`, `data-maximized`, `data-refused`) estão em `dialogStates`.",
        example: exampleRef("dialog-confirmation-subpecas", {
          "confirmation-subpecas.tsx": confirmationSubpecas,
        }),
      },
      {
        title: "Controlado",
        text: "Com `open` e `onOpenChange`, o app decide quando abrir: aqui, um diálogo só serve a lista inteira e mostra o pedido escolhido.",
        example: exampleRef(
          "dialog-pedido-controlado",
          { "pedido-controlado.tsx": pedidoControlado },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Excluir cliente com confirm()",
        text: "Para uma pergunta de sim ou não, `await confirm({ … })` abre a confirmação do kit e resolve `true` ou `false`, sem estado no app. Com `onConfirm`, a caixa espera carregando; se ele rejeitar, mostra o erro do servidor e deixa tentar de novo. Tente excluir a Padaria Trigo Fino.",
        example: exampleRef(
          "dialog-excluir-cliente",
          { "excluir-cliente.tsx": excluirCliente },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Percorre os campos e os botões, presos no diálogo." },
      { keys: ["Esc"], action: "Fecha; com `persistent` ou carregando, não fecha e pulsa." },
      { keys: ["Enter", "Espaço"], action: "Na alça do sheet, alterna a tela cheia." },
    ],
    notes: [
      "O título é o nome acessível do diálogo e a descrição, a descrição acessível; ao fechar, o foco volta ao gatilho.",
      "O `confirm()` e a `Confirmation` usam o papel `alertdialog`, com o verbo da ação no botão de confirmar.",
      "No sheet, o foco abre no primeiro campo do corpo, nunca na alça nem no Fechar; aberto pelo toque, fica no sheet, para o teclado virtual não subir sozinho.",
    ],
  },
  agent: {
    extras: [
      {
        name: "confirm",
        text: "Pergunta de sim ou não sem estado no app: `await confirm({ … })` abre a confirmação do kit e resolve `true` ou `false`.",
        usage:
          'const ok = await confirm({\n  title: "Excluir a fatura #1093?",\n  confirmLabel: "Excluir fatura",\n  destructive: true,\n});',
      },
    ],
  },
  related: ["FormDialog", "Popover"],
  whenToUse:
    "Use para uma tarefa curta que pede foco: editar, escolher, conferir um detalhe.\n\n- Para criar ou editar um registro com validação, use o **FormDialog**.\n- Para uma pergunta de sim ou não, use o `confirm()` ou a **Confirmation**.\n- Para conteúdo longo ou navegável, faça uma página.",
});
