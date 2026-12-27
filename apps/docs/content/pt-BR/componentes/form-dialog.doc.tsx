import { Button, FormBuilder, FormDialog, toast, type FormDialogProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import abrirPorFuncao from "../../../examples/form-dialog/abrir-por-funcao.example.tsx?raw";
import etapas from "../../../examples/form-dialog/etapas.example.tsx?raw";
import excluirNoRodape from "../../../examples/form-dialog/excluir-no-rodape.example.tsx?raw";
import novaTarefa from "../../../examples/form-dialog/nova-tarefa.example.tsx?raw";
import { taskFields, taskSchema } from "../../../examples/form-dialog/tarefa";
import tarefa from "../../../examples/form-dialog/tarefa.ts?raw";
import valoresAoAbrir from "../../../examples/form-dialog/valores-ao-abrir.example.tsx?raw";

// O Uso abre a nova tarefa pelo gatilho; o código traz as props fixas e as dos controles.
function NewTaskDialog(props: Pick<FormDialogProps<typeof taskSchema>, "size" | "confirmOnClose">) {
  return (
    <FormDialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Nova tarefa
        </Button>
      }
      title="Nova tarefa"
      schema={taskSchema}
      fields={taskFields}
      submitLabel="Criar tarefa"
      onSubmit={() => {
        toast.success("Tarefa criada");
      }}
    />
  );
}

export default defineComponentDoc({
  name: "FormDialog",
  slug: "form-dialog",
  category: "formulario",
  summary:
    "O FormBuilder num diálogo: abre pelo gatilho, envia e fecha, faz etapas e pergunta antes de perder o que foi digitado.",
  // O diálogo abre num portal, que a miniatura estática não desenha: a caixa
  // fica à mão, com o formulário de dentro.
  thumbnail: (
    <div className="flex w-96 flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-lg">
      <p className="text-title text-foreground">Nova tarefa</p>
      <FormBuilder
        schema={taskSchema}
        fields={taskFields.slice(0, 3)}
        defaultValues={{ title: "Conferir o estoque de café", assignee: "Renata Souza" }}
        actions={<Button variant="text">Cancelar</Button>}
        submitLabel="Criar tarefa"
        onSubmit={() => {}}
      />
    </div>
  ),
  thumbnailScale: 0.42,
  usage: {
    component: NewTaskDialog,
    codeProps: {
      trigger: '<Button variant="flat" color="primary">Nova tarefa</Button>',
      title: '"Nova tarefa"',
      schema: "taskSchema",
      fields: "taskFields",
      submitLabel: '"Criar tarefa"',
      onSubmit: "createTask",
    },
    controls: [
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"], initial: "lg" },
      { prop: "confirmOnClose", kind: "switch" },
    ],
  },
  api: ["FormDialog"],
  guide: {
    props: [
      {
        title: "Abrir por função",
        text: "`openFormDialog(opções)` é o `confirm()` dos formulários: abre o diálogo sem `open`, sem `useState` e sem `<FormDialog>` na árvore, e resolve com os valores enviados (ou `undefined` se a pessoa cancelar). Serve ao `onSelect` de uma ação, a um atalho, a qualquer função; as opções são as props do `FormDialog`, e o tipo dos valores sai do `schema`. Com `onSubmit`, a gravação acontece com o diálogo aberto e um `FormSubmitError` mostra o erro do servidor nos campos; sem ele, o diálogo fecha ao validar e você grava depois. O host vem com o `KitProvider` da raiz; como as opções são as da chamada, um formulário que acompanha estado do app ou lê contexto próprio segue no `<FormDialog>`.",
        example: exampleRef("form-dialog-abrir-por-funcao", {
          "abrir-por-funcao.tsx": abrirPorFuncao,
          "tarefa.ts": tarefa,
        }),
      },
      {
        title: "Etapas",
        text: "`steps` agrupa as seções (pelo `id`) em etapas. Próximo valida só os campos da etapa; o `onSubmit` roda na última.",
        example: exampleRef("form-dialog-etapas", { "etapas.tsx": etapas }),
      },
      {
        title: "Valores ao abrir",
        text: "`loadDefaults` busca os valores ao abrir, com o esqueleto enquanto carrega; a falha mostra o erro com Tentar de novo. O que chega não conta como alteração. `slotProps` troca as props das subpeças: `dialog` (`size`, `closable`), `stepper` (`layout`), `card` e os avisos de erro; as props nativas (`data-*`, `ref`) chegam à caixa.",
        example: exampleRef("form-dialog-valores-ao-abrir", {
          "valores-ao-abrir.tsx": valoresAoAbrir,
        }),
      },
      {
        title: "Ação no rodapé",
        text: "`actions` entra no rodapé, antes do Cancelar; em função, recebe `{ submitting }`. Aqui, Excluir confirma com `confirm()` e o app fecha o diálogo pelo `open` controlado.",
        example: exampleRef("form-dialog-excluir-no-rodape", {
          "excluir-no-rodape.tsx": excluirNoRodape,
          "tarefa.ts": tarefa,
        }),
      },
    ],
    examples: [
      {
        title: "Nova tarefa na lista",
        text: "O envio que dá certo fecha o diálogo e a tarefa entra na lista do app. Digite algo e tente fechar com Esc: o diálogo pergunta antes de descartar.",
        example: exampleRef(
          "form-dialog-nova-tarefa",
          { "nova-tarefa.tsx": novaTarefa, "tarefa.ts": tarefa },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Percorre os campos e os botões, presos no diálogo." },
      { keys: ["Enter"], action: "Num campo de texto, envia ou, com etapas, avança." },
      {
        keys: ["Esc"],
        action: "Fecha; com alteração não salva, pergunta antes de descartar.",
      },
    ],
    notes: [
      "O título é o nome acessível do diálogo; ao fechar, o foco volta ao gatilho.",
      "Enquanto envia, nada fecha: o X e o Cancelar ficam desabilitados.",
      "No celular, o diálogo vira um sheet de baixo (`mobile`).",
    ],
  },
  related: ["FormBuilder", "FormSections"],
  whenToUse:
    "Use para criar ou editar um registro sem sair da tela: uma tarefa, um contato, um produto.\n\n- Para um formulário longo ou que é a página inteira, use o **FormBuilder** na página.\n- Para só confirmar uma ação, use o `confirm()`.",
});
