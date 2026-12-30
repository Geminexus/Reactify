import{t as e}from"./button-CXMxEZHT.js";import{t}from"./form-builder-DFKMq-s3.js";import{t as n}from"./form-dialog-CEKzJC1j.js";import{n as r}from"./toast-b10g3EUE.js";import{r as i,t as a}from"./define-C6gg7Qwt.js";import{n as o,t as s}from"./tarefa-cTEQv0W1.js";import{Nn as c}from"./base-ui-DhyQ_J3G.js";var l=`import { ActionBar, List, ListItem, openFormDialog, useFormat } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema, type Task } from "./tarefa";

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
async function createTask(task: Task) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return task;
}

export default function TasksByFunction() {
  const { formatDate } = useFormat();
  const [tasks, setTasks] = useState<Task[]>([]);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <ActionBar
        primaryAction={{
          id: "new-task",
          label: "Nova tarefa",
          icon: <PlusIcon aria-hidden />,
          // Sem \`open\`, sem \`useState\` e sem \`<FormDialog>\` na árvore: a
          // função abre o formulário e devolve os valores (ou \`undefined\`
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
          getItemId={(task) => \`\${task.title}-\${task.dueDate.getTime()}\`}
          renderItem={(task) => (
            <ListItem
              title={task.title}
              description={\`\${task.assignee}, até \${formatDate(task.dueDate, "date")}\`}
            />
          )}
        />
      )}
    </div>
  );
}
`,u=`import { Button, FormDialog, toast } from "@geminexus/reactify";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(3, "Informe o nome do produto."),
  sku: z.string().regex(/^[A-Z]{3}-\\w+$/, "Use o formato ABC-123."),
  category: z.string({ error: "Escolha a categoria." }),
  price: z.number({ error: "Informe o preço." }).min(0.01, "Informe o preço."),
  stock: z.number({ error: "Informe o estoque." }).int().min(0),
  minStock: z.number().int().min(0).optional(),
});

export default function ProductSteps() {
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
        toast.success(\`\${product.name} cadastrado\`);
      }}
    />
  );
}
`,d=`import { Button, FormDialog, confirm, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema } from "./tarefa";

const task = {
  title: "Enviar a fatura da Padaria Trigo Fino",
  assignee: "Diego Martins",
  dueDate: new Date(2026, 11, 18),
};

export default function EditTask() {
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
`,f=`import { Button, FormDialog, toast, useFormat } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { taskFields, taskSchema, type Task } from "./tarefa";

// O \`id\` é do app (no app real, o que a API devolve).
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

export default function NewTask() {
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
`,p=`import type { FormEntry } from "@geminexus/reactify";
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
`,m=`import { Button, FormDialog, toast } from "@geminexus/reactify";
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

export default function EditDelivery() {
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
`,h=c();function g(t){return(0,h.jsx)(n,{...t,trigger:(0,h.jsx)(e,{variant:`flat`,color:`primary`,children:`Nova tarefa`}),title:`Nova tarefa`,schema:o,fields:s,submitLabel:`Criar tarefa`,onSubmit:()=>{r.success(`Tarefa criada`)}})}var _=a({name:`FormDialog`,slug:`form-dialog`,category:`formulario`,summary:`O FormBuilder num diálogo: abre pelo gatilho, envia e fecha, faz etapas e pergunta antes de perder o que foi digitado.`,thumbnail:(0,h.jsxs)(`div`,{className:`flex w-96 flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-lg`,children:[(0,h.jsx)(`p`,{className:`text-title text-foreground`,children:`Nova tarefa`}),(0,h.jsx)(t,{schema:o,fields:s.slice(0,3),defaultValues:{title:`Conferir o estoque de café`,assignee:`Renata Souza`},actions:(0,h.jsx)(e,{variant:`text`,children:`Cancelar`}),submitLabel:`Criar tarefa`,onSubmit:()=>{}})]}),thumbnailScale:.42,usage:{component:g,codeProps:{trigger:`<Button variant="flat" color="primary">Nova tarefa</Button>`,title:`"Nova tarefa"`,schema:`taskSchema`,fields:`taskFields`,submitLabel:`"Criar tarefa"`,onSubmit:`createTask`},controls:[{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`],initial:`lg`},{prop:`confirmOnClose`,kind:`switch`}]},api:[`FormDialog`],guide:{props:[{title:`Abrir por função`,text:"`openFormDialog(opções)` é o `confirm()` dos formulários: abre o diálogo sem `open`, sem `useState` e sem `<FormDialog>` na árvore, e resolve com os valores enviados (ou `undefined` se a pessoa cancelar). Serve ao `onSelect` de uma ação, a um atalho, a qualquer função; as opções são as props do `FormDialog`, e o tipo dos valores sai do `schema`. Com `onSubmit`, a gravação acontece com o diálogo aberto e um `FormSubmitError` mostra o erro do servidor nos campos; sem ele, o diálogo fecha ao validar e você grava depois. O host vem com o `KitProvider` da raiz; como as opções são as da chamada, um formulário que acompanha estado do app ou lê contexto próprio segue no `<FormDialog>`.",example:i(`form-dialog-abrir-por-funcao`,{"abrir-por-funcao.tsx":l,"tarefa.ts":p})},{title:`Etapas`,text:"`steps` agrupa as seções (pelo `id`) em etapas. Próximo valida só os campos da etapa; o `onSubmit` roda na última.",example:i(`form-dialog-etapas`,{"etapas.tsx":u})},{title:`Valores ao abrir`,text:"`loadDefaults` busca os valores ao abrir, com o esqueleto enquanto carrega; a falha mostra o erro com Tentar de novo. O que chega não conta como alteração. `slotProps` troca as props das subpeças: `dialog` (`size`, `closable`), `stepper` (`layout`), `card` e os avisos de erro; as props nativas (`data-*`, `ref`) chegam à caixa.",example:i(`form-dialog-valores-ao-abrir`,{"valores-ao-abrir.tsx":m})},{title:`Ação no rodapé`,text:"`actions` entra no rodapé, antes do Cancelar; em função, recebe `{ submitting }`. Aqui, Excluir confirma com `confirm()` e o app fecha o diálogo pelo `open` controlado.",example:i(`form-dialog-excluir-no-rodape`,{"excluir-no-rodape.tsx":d,"tarefa.ts":p})}],examples:[{title:`Nova tarefa na lista`,text:`O envio que dá certo fecha o diálogo e a tarefa entra na lista do app. Digite algo e tente fechar com Esc: o diálogo pergunta antes de descartar.`,example:i(`form-dialog-nova-tarefa`,{"nova-tarefa.tsx":f,"tarefa.ts":p},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Percorre os campos e os botões, presos no diálogo.`},{keys:[`Enter`],action:`Num campo de texto, envia ou, com etapas, avança.`},{keys:[`Esc`],action:`Fecha; com alteração não salva, pergunta antes de descartar.`}],notes:[`O título é o nome acessível do diálogo; ao fechar, o foco volta ao gatilho.`,`Enquanto envia, nada fecha: o X e o Cancelar ficam desabilitados.`,"No celular, o diálogo vira um sheet de baixo (`mobile`)."]},related:[`FormBuilder`,`FormSections`],whenToUse:`Use para criar ou editar um registro sem sair da tela: uma tarefa, um contato, um produto.

- Para um formulário longo ou que é a página inteira, use o **FormBuilder** na página.
- Para só confirmar uma ação, use o \`confirm()\`.`});export{_ as default};