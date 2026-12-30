# FormDialog

O FormBuilder num diálogo: abre pelo gatilho, envia e fecha, faz etapas e pergunta antes de perder o que foi digitado.

```tsx
import { FormDialog } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `slotProps` | `SlotProps<FormDialogSlotProps>` | — | Props das subpeças do kit (`FormDialogSlotProps`): `dialog`, `stepper`, `cancelButton`, `submitButton` (o Próximo e o envio do rodapé), `card`, `repeatItemCard`, `saveErrorAlert` e `loadErrorAlert`. Aceita padrão pelo `KitDefaults` (chave `FormDialog`). @example <FormDialog title="Novo contato" submitLabel="Salvar" schema={schema} fields={fields} onSubmit={save} slotProps={{ dialog: { size: "md" } }} /> |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do formulário (o `colSpan` dos campos), repassado ao `Dialog`. Sem a prop, da tela: a partir de `md` (768px de tela) o `colSpan` vale. `"container"` (opt-in) segue a largura da caixa, que no tamanho `lg` (até 672px) nunca chega ao `md`. |
| `className` | `string` | — | Classes extras no popup do `Dialog` (repassadas a ele). |
| `classNames` | `ClassNames<DialogPart>` | — | Classes por parte do `Dialog` (`dialogParts`), repassadas a ele. Somam às da chave `FormDialog` e às da chave `Dialog` dos padrões. |
| `formClassNames` | `ClassNames<FormBuilderPart>` | — | Classes por parte do formulário de dentro (`formBuilderParts`: `section`, `error`, `repeatItem`...). Somam às da chave `FormBuilder` dos padrões. |
| `open` | `boolean` | — | Diálogo aberto (controlado). Sem ele, o diálogo guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre o diálogo (um `Button`): o `onClick` dele é preservado e o foco volta a ele ao fechar. Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre. |
| `title` (obrigatória) | `ReactNode` | — | Título; é o nome acessível do diálogo. |
| `description` | `ReactNode` | — | Frase de apoio sob o título. |
| `size` (aceita breakpoint) | `Responsive<DialogSize>` | `"lg"` | Largura máxima a partir de `sm`; aceita valor por breakpoint (`formDialogResponsiveProps`, ver `Dialog`). Padrão `"lg"`. |
| `fullscreen` | `boolean \| "mobile"` | — | Tela cheia em qualquer tamanho ou só no celular (ver `Dialog`). |
| `mobile` | `"dialog" \| "sheet"` | — | Forma no celular: bottom sheet ou caixa (ver `Dialog`). |
| `actions` | `FormActions` | — | Ações extras no rodapé, antes do Cancelar (um "Excluir" destrutivo, por exemplo). Não enviam o formulário. Em função, recebe `{ submitting }` para desabilitar a ação enquanto o envio corre, como o Cancelar. |
| `submitLabel` (obrigatória) | `string` | — | Verbo do envio ("Cadastrar produto"); o diálogo fecha quando o `onSubmit` resolve. |
| `steps` | `FormDialogStep[]` | — | Wizard: cada etapa agrupa seções. "Próximo" (ou Enter num campo) valida só os campos visíveis da etapa e avança; o `onSubmit` só roda na última. As etapas citam as seções por `id`: pedem `sections` (não o atalho `fields`). |
| `confirmOnClose` | `boolean` | `true` | Com alteração não salva, fechar sem o Cancelar (Esc, clique fora, X, arrastar o sheet) pergunta "Descartar alterações?". Padrão `true`; `false` fecha sem perguntar. |
| `id` | `string` | — | `id` do `<form>`, para um botão de fora enviar com `form={id}`. |
| `disabled` | `boolean` | — | Formulário todo desabilitado: os campos esmaecem e não recebem edição, o botão de enviar fica desabilitado e o envio é ignorado (também o Enter). Os valores seguem no formulário. Cada campo também aceita o próprio `disabled`, inclusive como função dos valores. |
| `readonly` | `boolean` | — | Formulário só para ler: os campos viram só leitura (valor visível, selecionável e focável, sem edição), o botão de enviar e a `saveBar` não aparecem e o envio é ignorado. |
| `schema` (obrigatória) | `ZodObject<$ZodLooseShape, $strip>` | — | Validação inteira: o schema Zod do contrato (gerado a partir da API, quando existe). |
| `sections` | `FormSection<output<S>>[]` | — | Seções e campos do formulário, na ordem da tela: cada campo diz o `name` (chave do schema), o tipo e o `colSpan` na grade de 12 colunas. Entre os campos cabe conteúdo (`type: "content"`, como o total do pedido). Para uma seção só, sem título, use `fields`. |
| `fields` | `FormEntry<output<S>>[]` | — | Atalho de uma seção sem título: os campos (e conteúdo) direto, sem `sections`. Com as duas, vale `sections` e o kit avisa em dev. |
| `headingLevel` | `2 \| 3` | — | Nível do título das seções: `3` (padrão) ou `2`, quando o formulário é o conteúdo principal da página. As seções de dentro ficam um nível abaixo. |
| `defaultValues` | `(BrowserNativeObject \| NestedValue) & Record<string, unknown> \| { [x: string]: unknown; }` | — | Valores iniciais dos campos; o que falta começa vazio. O vazio de texto (`""`) vira `undefined`. Mudar depois (dado que chegou) preenche os campos que a pessoa não editou; objeto novo com o mesmo conteúdo não reinicia. |
| `loadDefaults` | `() => Promise<DefaultValues<output<S>>>` | — | Valores iniciais buscados ao montar (no `FormDialog`, ao abrir), por cima do `defaultValues`. Enquanto carrega, mostra o esqueleto; a falha mostra o erro com "Tentar de novo". O que chega não conta como alteração. |
| `validateOn` | `ValidateOn` | `"submit"` | Quando o campo valida: `"submit"` (padrão) no envio, e depois a cada mudança; `"blur"` ao sair do campo; `"change"` a cada mudança. Campo com erro sempre revalida quando o valor muda. Aceita padrão pelo `KitDefaults` (chave `FormBuilder`). Padrão `"submit"`. |
| `formRef` | `Ref<FormBuilderHandle<output<S>>>` | — | Acesso de fora ao formulário (`FormBuilderHandle`): `reset`, `validate`, `resetValidation`, `setValues`, `getValues`, `setErrors`, `isDirty` e `submit` (o envio do botão, que devolve se deu certo). Dentro de um `component`, o `useFormContext` do react-hook-form também lê e escreve os campos. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (gatilho, Cancelar, Esc, envio bem-sucedido). |
| `onOpenChangeComplete` | `(open: boolean) => void` | Chamado quando a animação de abrir ou de fechar termina (o `onOpenChangeComplete` do `Dialog`). |
| `onSubmit` | `((values: output<S>) => void) \| Promise<void>` | Envia os valores já validados (síncrono ou `async`). Para mostrar erro do servidor no campo, lance `FormSubmitError`; o que não tem campo vai para o erro geral. Outro erro vai ao console em dev e o topo mostra a mensagem do `onSubmitError` (ou a do kit). |
| `onSubmitError` | `(error: unknown) => string \| void` | Erro do `onSubmit` que não é `FormSubmitError` (rede, falha inesperada). Devolva um texto para trocar a mensagem do topo. Sem texto, o topo mostra o detalhe do servidor quando o erro o traz (`error.detail` ou `error.problem.detail`, como no `QueryState`) e, sem ele, a mensagem do kit (`messages.formSubmitError`). |
| `onDirtyChange` | `(dirty: boolean) => void` | Avisa quando o formulário passa a ter (ou deixa de ter) alteração pendente. |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-fullscreen`: A caixa ocupa a tela inteira (`fullscreen`, ou `"mobile"` no celular).
  - `data-maximized`: O sheet do celular está maximizado (pela alça).
  - `data-sheet-dragging`: A alça do sheet está sendo arrastada (a altura e, abaixo da altura compacta, a posição seguem o ponteiro).
  - `data-refused`: Uma tentativa de fechar foi recusada (`persistent`, `loading`) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.
- `classNames.backdrop`
- `classNames.background`
- `classNames.header`
- `classNames.title`
- `classNames.description`
- `classNames.body`
  - `data-scroll-start`: O corpo rola e há conteúdo escondido acima da vista.
  - `data-scroll-end`: O corpo rola e há conteúdo escondido abaixo da vista.
- `classNames.footer`
- `classNames.close`
- `classNames.handle`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DialogPart](https://geminexus.github.io/Reactify/api/tipos/DialogPart.md), [DialogSize](https://geminexus.github.io/Reactify/api/tipos/DialogSize.md), [FormActions](https://geminexus.github.io/Reactify/api/tipos/FormActions.md), [FormBuilderHandle](https://geminexus.github.io/Reactify/api/tipos/FormBuilderHandle.md), [FormBuilderPart](https://geminexus.github.io/Reactify/api/tipos/FormBuilderPart.md), [FormDialogSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormDialogSlotProps.md), [FormDialogStep](https://geminexus.github.io/Reactify/api/tipos/FormDialogStep.md), [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md), [FormSection](https://geminexus.github.io/Reactify/api/tipos/FormSection.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md), [ValidateOn](https://geminexus.github.io/Reactify/api/tipos/ValidateOn.md).

## Guia

### Props

#### Abrir por função

`openFormDialog(opções)` é o `confirm()` dos formulários: abre o diálogo sem `open`, sem `useState` e sem `<FormDialog>` na árvore, e resolve com os valores enviados (ou `undefined` se a pessoa cancelar). Serve ao `onSelect` de uma ação, a um atalho, a qualquer função; as opções são as props do `FormDialog`, e o tipo dos valores sai do `schema`. Com `onSubmit`, a gravação acontece com o diálogo aberto e um `FormSubmitError` mostra o erro do servidor nos campos; sem ele, o diálogo fecha ao validar e você grava depois. O host vem com o `KitProvider` da raiz; como as opções são as da chamada, um formulário que acompanha estado do app ou lê contexto próprio segue no `<FormDialog>`.

```tsx title="abrir-por-funcao.tsx"
import { ActionBar, List, ListItem, openFormDialog, useFormat } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema, type Task } from "./tarefa";

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
async function createTask(task: Task) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return task;
}

function TasksByFunction() {
  const { formatDate } = useFormat();
  const [tasks, setTasks] = useState<Task[]>([]);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <ActionBar
        primaryAction={{
          id: "new-task",
          label: "Nova tarefa",
          icon: <PlusIcon aria-hidden />,
          // Sem `open`, sem `useState` e sem `<FormDialog>` na árvore: a
          // função abre o formulário e devolve os valores (ou `undefined`
          // se a pessoa cancelar). A ação fica em andamento enquanto isso.
          onSelect: async () => {
            const task = await openFormDialog({
              title: "Nova tarefa",
              submitLabel: "Criar tarefa",
              schema: taskSchema,
              fields: taskFields,
              // Grava com o diálogo aberto: o botão gira e o erro do
              // servidor aparece nos campos.
              onSubmit: async (values) => {
                await createTask(values);
              },
            });
            if (task) setTasks((current) => [...current, task]);
          },
        }}
      />
      {tasks.length === 0 ? (
        <p className="text-body text-muted-foreground">Nenhuma tarefa ainda. Crie a primeira.</p>
      ) : (
        <List
          label="Tarefas criadas"
          items={tasks}
          getItemId={(task) => `${task.title}-${task.dueDate.getTime()}`}
          renderItem={(task) => (
            <ListItem
              title={task.title}
              description={`${task.assignee}, até ${formatDate(task.dueDate, "date")}`}
            />
          )}
        />
      )}
    </div>
  );
}
```

```ts title="tarefa.ts"
import type { FormEntry } from "@geminexus/reactify";
import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().min(3, "Dê um título à tarefa."),
  assignee: z.string({ error: "Escolha quem faz." }),
  dueDate: z.date({ error: "Escolha o prazo." }),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

export type Task = z.infer<typeof taskSchema>;

export const people = ["Renata Souza", "Diego Martins", "Lúcia Andrade"];

export const taskFields: FormEntry<Task>[] = [
  { name: "title", type: "text", label: "Título" },
  {
    name: "assignee",
    type: "select",
    label: "Responsável",
    options: people,
    colSpan: { base: 12, md: 6 },
  },
  { name: "dueDate", type: "date", label: "Prazo", colSpan: { base: 12, md: 6 } },
  { name: "notes", type: "textarea", label: "Observações", rows: 2 },
];
```

#### Etapas

`steps` agrupa as seções (pelo `id`) em etapas. Próximo valida só os campos da etapa; o `onSubmit` roda na última.

```tsx title="etapas.tsx"
import { Button, FormDialog, toast } from "@geminexus/reactify";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(3, "Informe o nome do produto."),
  sku: z.string().regex(/^[A-Z]{3}-\w+$/, "Use o formato ABC-123."),
  category: z.string({ error: "Escolha a categoria." }),
  price: z.number({ error: "Informe o preço." }).min(0.01, "Informe o preço."),
  stock: z.number({ error: "Informe o estoque." }).int().min(0),
  minStock: z.number().int().min(0).optional(),
});

function ProductSteps() {
  return (
    <FormDialog
      trigger={
        <Button variant="flat" color="primary">
          Cadastrar produto
        </Button>
      }
      title="Novo produto"
      schema={productSchema}
      sections={[
        {
          id: "dados",
          title: "Dados do produto",
          fields: [
            { name: "name", type: "text", label: "Nome" },
            {
              name: "sku",
              type: "text",
              label: "SKU",
              hint: "Três letras, traço e o código.",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "category",
              type: "select",
              label: "Categoria",
              options: ["Cafés", "Açúcares", "Laticínios"],
              colSpan: { base: 12, md: 6 },
            },
          ],
        },
        {
          id: "estoque",
          title: "Preço e estoque",
          fields: [
            { name: "price", type: "currency", label: "Preço", colSpan: { base: 12, md: 4 } },
            {
              name: "stock",
              type: "number",
              label: "Em estoque",
              suffix: "un.",
              min: 0,
              colSpan: { base: 6, md: 4 },
            },
            {
              name: "minStock",
              type: "number",
              label: "Estoque mínimo",
              suffix: "un.",
              min: 0,
              colSpan: { base: 6, md: 4 },
            },
          ],
        },
      ]}
      steps={[
        { title: "Dados", sectionIds: ["dados"] },
        { title: "Estoque", sectionIds: ["estoque"] },
      ]}
      submitLabel="Cadastrar produto"
      onSubmit={async (product) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        toast.success(`${product.name} cadastrado`);
      }}
    />
  );
}
```

#### Valores ao abrir

`loadDefaults` busca os valores ao abrir, com o esqueleto enquanto carrega; a falha mostra o erro com Tentar de novo. O que chega não conta como alteração. `slotProps` troca as props das subpeças: `dialog` (`size`, `closable`), `stepper` (`layout`), `card` e os avisos de erro; as props nativas (`data-*`, `ref`) chegam à caixa.

```tsx title="valores-ao-abrir.tsx"
import { Button, FormDialog, toast } from "@geminexus/reactify";
import { PencilIcon } from "lucide-react";
import { z } from "zod";

const deliverySchema = z.object({
  receiver: z.string().min(2, "Informe quem recebe."),
  deliverOn: z.date({ error: "Escolha a data." }),
  window: z.enum(["morning", "afternoon"]),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

type Delivery = z.infer<typeof deliverySchema>;

// No app, a busca da entrega na API; aqui, a resposta chega em 1 s.
async function fetchDelivery(): Promise<Delivery> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    receiver: "Marina Lopes",
    deliverOn: new Date(2026, 11, 17),
    window: "morning",
    notes: "Doca dos fundos, tocar a campainha da expedição.",
  };
}

function EditDelivery() {
  return (
    <FormDialog
      trigger={<Button prependIcon={<PencilIcon aria-hidden />}>Editar entrega #4821</Button>}
      title="Entrega do pedido #4821"
      schema={deliverySchema}
      loadDefaults={fetchDelivery}
      fields={[
        { name: "receiver", type: "text", label: "Quem recebe" },
        { name: "deliverOn", type: "date", label: "Data", colSpan: { base: 12, md: 6 } },
        {
          name: "window",
          type: "select",
          label: "Janela",
          options: [
            { value: "morning", label: "Manhã, 8h às 12h" },
            { value: "afternoon", label: "Tarde, 13h às 18h" },
          ],
          colSpan: { base: 12, md: 6 },
        },
        { name: "notes", type: "textarea", label: "Observações", rows: 2 },
      ]}
      submitLabel="Salvar entrega"
      onSubmit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        toast.success("Entrega atualizada");
      }}
    />
  );
}
```

#### Ação no rodapé

`actions` entra no rodapé, antes do Cancelar; em função, recebe `{ submitting }`. Aqui, Excluir confirma com `confirm()` e o app fecha o diálogo pelo `open` controlado.

```tsx title="excluir-no-rodape.tsx"
import { Button, FormDialog, confirm, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema } from "./tarefa";

const task = {
  title: "Enviar a fatura da Padaria Trigo Fino",
  assignee: "Diego Martins",
  dueDate: new Date(2026, 11, 18),
};

function EditTask() {
  // Aberto controlado: o app fecha o diálogo depois de excluir.
  const [open, setOpen] = useState(false);
  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Editar tarefa</Button>}
      title="Editar tarefa"
      schema={taskSchema}
      fields={taskFields}
      defaultValues={task}
      actions={({ submitting }) => (
        <Button
          variant="text"
          color="destructive"
          prependIcon={<Trash2Icon aria-hidden />}
          disabled={submitting ? "Espere a tarefa terminar de ser salva." : false}
          onClick={async () => {
            const confirmed = await confirm({
              title: "Excluir esta tarefa?",
              description: "Ela sai da lista de Diego Martins. Não dá para desfazer.",
              confirmLabel: "Excluir tarefa",
              destructive: true,
            });
            if (!confirmed) return;
            setOpen(false);
            toast("Tarefa excluída");
          }}
        >
          Excluir
        </Button>
      )}
      submitLabel="Salvar tarefa"
      onSubmit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        toast.success("Tarefa salva");
      }}
    />
  );
}
```

```ts title="tarefa.ts"
import type { FormEntry } from "@geminexus/reactify";
import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().min(3, "Dê um título à tarefa."),
  assignee: z.string({ error: "Escolha quem faz." }),
  dueDate: z.date({ error: "Escolha o prazo." }),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

export type Task = z.infer<typeof taskSchema>;

export const people = ["Renata Souza", "Diego Martins", "Lúcia Andrade"];

export const taskFields: FormEntry<Task>[] = [
  { name: "title", type: "text", label: "Título" },
  {
    name: "assignee",
    type: "select",
    label: "Responsável",
    options: people,
    colSpan: { base: 12, md: 6 },
  },
  { name: "dueDate", type: "date", label: "Prazo", colSpan: { base: 12, md: 6 } },
  { name: "notes", type: "textarea", label: "Observações", rows: 2 },
];
```

### Exemplos

#### Nova tarefa na lista

O envio que dá certo fecha o diálogo e a tarefa entra na lista do app. Digite algo e tente fechar com Esc: o diálogo pergunta antes de descartar.

```tsx title="nova-tarefa.tsx"
import { Button, FormDialog, toast, useFormat } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema, type Task } from "./tarefa";

// O `id` é do app (no app real, o que a API devolve).
type SavedTask = Task & { id: string };

const initialTasks: SavedTask[] = [
  {
    id: "t-101",
    title: "Conferir o estoque de café",
    assignee: "Renata Souza",
    dueDate: new Date(2026, 11, 15),
  },
  {
    id: "t-102",
    title: "Enviar a fatura da Padaria Trigo Fino",
    assignee: "Diego Martins",
    dueDate: new Date(2026, 11, 18),
  },
];

function NewTask() {
  const [tasks, setTasks] = useState(initialTasks);
  const { formatDate } = useFormat();
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-body font-semibold">Tarefas da semana</p>
        <FormDialog
          trigger={
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Nova tarefa
            </Button>
          }
          title="Nova tarefa"
          description="Ela entra na lista de quem for o responsável."
          schema={taskSchema}
          fields={taskFields}
          submitLabel="Criar tarefa"
          onSubmit={async (task) => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            setTasks((current) => [...current, { ...task, id: crypto.randomUUID() }]);
            toast.success("Tarefa criada");
          }}
        />
      </div>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body">{task.title}</span>
              <span className="text-meta text-muted-foreground">{task.assignee}</span>
            </span>
            <span className="shrink-0 text-meta tabular-nums text-muted-foreground">
              {formatDate(task.dueDate, "date")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```ts title="tarefa.ts"
import type { FormEntry } from "@geminexus/reactify";
import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().min(3, "Dê um título à tarefa."),
  assignee: z.string({ error: "Escolha quem faz." }),
  dueDate: z.date({ error: "Escolha o prazo." }),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

export type Task = z.infer<typeof taskSchema>;

export const people = ["Renata Souza", "Diego Martins", "Lúcia Andrade"];

export const taskFields: FormEntry<Task>[] = [
  { name: "title", type: "text", label: "Título" },
  {
    name: "assignee",
    type: "select",
    label: "Responsável",
    options: people,
    colSpan: { base: 12, md: 6 },
  },
  { name: "dueDate", type: "date", label: "Prazo", colSpan: { base: 12, md: 6 } },
  { name: "notes", type: "textarea", label: "Observações", rows: 2 },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Percorre os campos e os botões, presos no diálogo. |
| `Enter` | Num campo de texto, envia ou, com etapas, avança. |
| `Esc` | Fecha; com alteração não salva, pergunta antes de descartar. |

- O título é o nome acessível do diálogo; ao fechar, o foco volta ao gatilho.
- Enquanto envia, nada fecha: o X e o Cancelar ficam desabilitados.
- No celular, o diálogo vira um sheet de baixo (`mobile`).

## Quando usar e quando não usar

Use para criar ou editar um registro sem sair da tela: uma tarefa, um contato, um produto.

- Para um formulário longo ou que é a página inteira, use o **FormBuilder** na página.
- Para só confirmar uma ação, use o `confirm()`.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [FormSections](https://geminexus.github.io/Reactify/componentes/form-sections.md)
