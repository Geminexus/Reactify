import{St as e,Wt as t}from"./kit-provider-BnH491zx.js";import{t as n}from"./text-field-BvbSPy3Q.js";import{t as r}from"./archive-CrJciAcB.js";import{r as i,t as a}from"./define-144l1Jj-.js";import{bn as o}from"./base-ui-D1DvZW_E.js";var s=`import { Button, CurrencyField, Dialog, NumberField, Stack, TextField } from "@geminexus/reactify";
import { PackagePlusIcon } from "lucide-react";

export default function NewProduct() {
  return (
    <Dialog
      trigger={
        <Button variant="flat" color="primary" prependIcon={<PackagePlusIcon aria-hidden />}>
          Novo produto
        </Button>
      }
      title="Novo produto"
      description="Ele aparece no catálogo assim que for salvo."
      size="lg"
      // Os breakpoints do conteúdo seguem a caixa (672px no \`lg\`), não a tela.
      breakpointsOf="container"
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Salvar produto
          </Button>
        </>
      )}
    >
      <Stack gap="md">
        <TextField label="Nome" defaultValue="Café em grãos 1 kg" />
        {/* Lado a lado a partir de 640px de caixa (\`sm\`); no sheet do celular, um embaixo do outro. */}
        <Stack direction={{ base: "vertical", sm: "horizontal" }} gap="md">
          <CurrencyField className="flex-1" label="Preço" defaultValue={64.9} />
          <NumberField className="flex-1" label="Estoque inicial" defaultValue={120} />
        </Stack>
      </Stack>
    </Dialog>
  );
}
`,c=`import { Button, Dialog, useFormat } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

const shipment = {
  order: "4821",
  customer: "Mercado Boa Safra",
  carrier: "Transportes Rota Sul",
  tracking: "RS-88231-BR",
  forecast: new Date(2026, 11, 9),
  volumes: 3,
};

export default function ShipmentSheet() {
  const { formatDate, formatCount } = useFormat();
  return (
    <Dialog
      // Abre já aberto, para o quadro mostrar o sheet; no app, quem abre é o botão.
      defaultOpen
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<TruckIcon aria-hidden />}>
          Ver entrega
        </Button>
      }
      title={\`Entrega do pedido \${shipment.order}\`}
      description={shipment.customer}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Copiar rastreio
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Avisar o cliente
          </Button>
        </>
      )}
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
        <dt className="text-muted-foreground">Transportadora</dt>
        <dd>{shipment.carrier}</dd>
        <dt className="text-muted-foreground">Rastreio</dt>
        <dd className="font-mono">{shipment.tracking}</dd>
        <dt className="text-muted-foreground">Previsão</dt>
        <dd className="tabular-nums">{formatDate(shipment.forecast, "date")}</dd>
        <dt className="text-muted-foreground">Volumes</dt>
        <dd className="tabular-nums">{formatCount(shipment.volumes)}</dd>
      </dl>
    </Dialog>
  );
}
`,l=`import { Button, Dialog, TextField, toast } from "@geminexus/reactify";
import { MapPinIcon } from "lucide-react";
import { useState } from "react";

export default function DeliveryAddress() {
  const [saved, setSaved] = useState("Rua das Laranjeiras, 120 · Centro");
  const [draft, setDraft] = useState<string | undefined>(saved);
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <MapPinIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-ui font-semibold">Entrega do pedido 4821</p>
          <p className="text-meta text-muted-foreground">{saved}</p>
        </div>
      </div>
      <Dialog
        trigger={
          <Button variant="outlined" color="neutral" onClick={() => setDraft(saved)}>
            Editar endereço
          </Button>
        }
        title="Endereço de entrega"
        description="Vale para o pedido 4821 e para as próximas compras do cliente."
        // Lida na hora de fechar: só pergunta quando o rascunho mudou.
        confirmOnClose={() => draft !== saved}
        actions={({ close }) => (
          <>
            <Button variant="outlined" color="neutral" onClick={close}>
              Cancelar
            </Button>
            <Button
              variant="flat"
              color="primary"
              onClick={() => {
                setSaved(draft ?? "");
                close();
                toast.success("Endereço salvo");
              }}
            >
              Salvar endereço
            </Button>
          </>
        )}
      >
        <TextField label="Rua, número e bairro" value={draft} onChange={setDraft} />
      </Dialog>
    </div>
  );
}
`,u=`import { Button, Confirmation, toast } from "@geminexus/reactify";
import { ArchiveIcon } from "lucide-react";
import { useState } from "react";

export default function ArchiveTasks() {
  const [done, setDone] = useState(12);
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-meta text-muted-foreground tabular-nums">
        {done} tarefas concluídas no quadro
      </p>
      <Confirmation
        trigger={
          <Button
            variant="outlined"
            color="neutral"
            prependIcon={<ArchiveIcon aria-hidden />}
            disabled={done === 0 ? "Não há tarefa concluída para arquivar." : false}
          >
            Arquivar concluídas
          </Button>
        }
        title="Arquivar as tarefas concluídas?"
        description="Elas saem do quadro e ficam no arquivo do projeto, de onde dá para restaurar."
        confirmLabel="Arquivar tarefas"
        cancelLabel="Manter no quadro"
        // Em \`Promise\`, a caixa espera carregando e fecha quando ela resolve.
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          toast.success(\`\${done} tarefas arquivadas\`);
          setDone(0);
        }}
      />
    </div>
  );
}
`,d=`import { Button, confirm, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

interface Customer {
  id: string;
  name: string;
  city: string;
  openInvoices: number;
}

const initialCustomers: Customer[] = [
  { id: "c-104", name: "Mercado Boa Safra", city: "Goiânia", openInvoices: 0 },
  { id: "c-117", name: "Padaria Trigo Fino", city: "Anápolis", openInvoices: 2 },
  { id: "c-123", name: "Farmácia Vida Nova", city: "Goiânia", openInvoices: 0 },
];

// A API do app: recusa quem ainda tem fatura em aberto, com o detalhe do servidor.
async function deleteCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (customer.openInvoices > 0) {
    // O \`detail\` vai num \`Error\` (com pilha): o \`errorDetail\` do kit o lê do mesmo jeito.
    throw Object.assign(new Error("Cliente com faturas em aberto"), {
      detail: \`\${customer.name} tem \${customer.openInvoices} faturas em aberto.\`,
    });
  }
}

export default function DeleteCustomer() {
  const [customers, setCustomers] = useState(initialCustomers);

  async function remove(customer: Customer) {
    // Com \`onConfirm\`, a caixa espera carregando; se ele rejeitar, mostra o erro e fica aberta.
    const deleted = await confirm({
      title: \`Excluir \${customer.name}?\`,
      description: "O cadastro e o histórico de pedidos saem. Não dá para desfazer.",
      confirmLabel: "Excluir cliente",
      destructive: true,
      onConfirm: () => deleteCustomer(customer),
    });
    if (!deleted) return;
    setCustomers((current) => current.filter((item) => item.id !== customer.id));
    toast.success(\`\${customer.name} excluído\`);
  }

  return (
    <ul className="w-full max-w-md divide-y divide-border rounded-lg border border-border">
      {customers.map((customer) => (
        <li key={customer.id} className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="min-w-0">
            <span className="block text-body">{customer.name}</span>
            <span className="text-meta text-muted-foreground">{customer.city}</span>
          </span>
          <Button
            variant="text"
            color="destructive"
            size="icon"
            aria-label={\`Excluir \${customer.name}\`}
            onClick={() => remove(customer)}
          >
            <Trash2Icon aria-hidden />
          </Button>
        </li>
      ))}
      {customers.length === 0 && (
        <li className="px-4 py-6 text-center text-meta text-muted-foreground">
          Nenhum cliente na lista.
        </li>
      )}
    </ul>
  );
}
`,f=`import { Button, Dialog, TextField, toast } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

interface Task {
  id: string;
  title: string;
  assignee: string;
}

const initialTasks: Task[] = [
  { id: "t-101", title: "Conferir o estoque de café", assignee: "Renata Souza" },
  { id: "t-102", title: "Enviar a fatura da Padaria Trigo Fino", assignee: "Diego Martins" },
];

export default function NewTask() {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState<string | undefined>();
  const [assignee, setAssignee] = useState<string | undefined>();
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-body font-semibold">Tarefas da semana</p>
        <Dialog
          trigger={
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Nova tarefa
            </Button>
          }
          title="Nova tarefa"
          description="Ela entra na lista de quem for o responsável."
          onSubmit={(_event, { close }) => {
            setTasks((current) => [
              ...current,
              { id: \`t-\${current.length + 101}\`, title: title ?? "", assignee: assignee ?? "" },
            ]);
            setTitle(undefined);
            setAssignee(undefined);
            close();
            toast.success("Tarefa criada");
          }}
          actions={({ close }) => (
            <>
              <Button variant="outlined" color="neutral" onClick={close}>
                Cancelar
              </Button>
              <Button type="submit" variant="flat" color="primary">
                Criar tarefa
              </Button>
            </>
          )}
        >
          <div className="flex flex-col gap-4">
            <TextField label="Título" required value={title} onChange={setTitle} />
            <TextField
              label="Responsável"
              placeholder="Quem vai fazer"
              value={assignee}
              onChange={setAssignee}
            />
          </div>
        </Dialog>
      </div>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {tasks.map((task) => (
          <li key={task.id} className="flex flex-col gap-0.5 px-4 py-3">
            <span className="text-body">{task.title}</span>
            <span className="text-meta text-muted-foreground">
              {task.assignee || "Sem responsável"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,p=`import { Button, Dialog, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const orders = [
  { id: "4821", customer: "Mercado Boa Safra", total: 1289.5, items: 14 },
  { id: "4822", customer: "Padaria Trigo Fino", total: 342.8, items: 6 },
  { id: "4830", customer: "Farmácia Vida Nova", total: 2075.4, items: 21 },
];

export default function OrderDetails() {
  const { formatNumber, formatCount } = useFormat();
  // Um diálogo serve a lista inteira: o app diz quando abrir e qual pedido mostrar.
  const [open, setOpen] = useState(false);
  // O pedido fica depois de fechar, para o título não trocar durante a saída.
  const [order, setOrder] = useState(orders[0]);
  return (
    <>
      <ul className="w-full max-w-md divide-y divide-border rounded-lg border border-border">
        {orders.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body tabular-nums">Pedido {item.id}</span>
              <span className="text-meta text-muted-foreground">{item.customer}</span>
            </span>
            <Button
              variant="tonal"
              color="primary"
              size="sm"
              aria-label={\`Ver o pedido \${item.id}\`}
              onClick={() => {
                setOrder(item);
                setOpen(true);
              }}
            >
              Ver
            </Button>
          </li>
        ))}
      </ul>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={\`Pedido \${order.id}\`}
        description={order.customer}
        actions={({ close }) => (
          <Button variant="flat" color="primary" onClick={close}>
            Entendi
          </Button>
        )}
      >
        <p className="text-body">
          <span className="tabular-nums">{formatCount(order.items)}</span> itens, no total de{" "}
          <span className="tabular-nums">{formatNumber("currency", order.total)}</span>. Sai do
          Depósito Centro amanhã.
        </p>
      </Dialog>
    </>
  );
}
`,m=`import { Button, Dialog } from "@geminexus/reactify";
import { useState } from "react";

const warehouses = [
  { id: "norte", name: "Depósito Norte", stock: "9 unidades; o resto chega em 2 dias" },
  { id: "centro", name: "Depósito Centro", stock: "12 unidades em estoque" },
];

export default function ChooseWarehouse() {
  const [chosen, setChosen] = useState<string | undefined>();
  return (
    <div className="flex flex-col items-start gap-3">
      <Dialog
        trigger={
          <Button variant="flat" color="primary">
            Separar pedido 4821
          </Button>
        }
        // Sem o X e sem Esc nem clique fora: o pedido só segue com um depósito.
        closable={false}
        persistent
        title="Escolha o depósito de saída"
        description="O pedido 4821 só segue para a separação com um depósito definido."
        actions={({ close }) =>
          warehouses.map((warehouse, index) => (
            <Button
              key={warehouse.id}
              variant={index === warehouses.length - 1 ? "flat" : "outlined"}
              color={index === warehouses.length - 1 ? "primary" : "neutral"}
              onClick={() => {
                setChosen(warehouse.name);
                close();
              }}
            >
              {warehouse.name}
            </Button>
          ))
        }
      >
        <ul className="flex flex-col gap-1 text-body">
          {warehouses.map((warehouse) => (
            <li key={warehouse.id}>
              <span className="font-semibold">{warehouse.name}</span>: {warehouse.stock}
            </li>
          ))}
        </ul>
      </Dialog>
      <p className="text-meta text-muted-foreground">
        {chosen ? \`Sai do \${chosen}.\` : "Nenhum depósito escolhido."}
      </p>
    </div>
  );
}
`,h=o();function g(r){return(0,h.jsx)(e,{...r,trigger:(0,h.jsx)(t,{variant:`flat`,color:`primary`,children:`Renomear projeto`}),title:`Renomear projeto`,description:`O nome aparece nas tarefas e nos relatórios.`,actions:({close:e})=>(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(t,{variant:`outlined`,color:`neutral`,onClick:e,children:`Cancelar`}),(0,h.jsx)(t,{variant:`flat`,color:`primary`,onClick:e,children:`Salvar nome`})]}),children:(0,h.jsx)(n,{label:`Nome do projeto`,defaultValue:`Reforma da loja do centro`})})}function _({title:e,description:t,children:n,actions:r}){return(0,h.jsxs)(`div`,{className:`flex w-96 flex-col gap-4 rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg`,children:[(0,h.jsxs)(`div`,{className:`flex flex-col gap-1`,children:[(0,h.jsx)(`p`,{className:`text-title text-foreground`,children:e}),(0,h.jsx)(`p`,{className:`text-meta text-muted-foreground`,children:t})]}),n,(0,h.jsx)(`div`,{className:`flex justify-end gap-2`,children:r})]})}var v=a({name:`Dialog`,slug:`dialog`,category:`contencao`,summary:`Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo gatilho sem estado no app, vira bottom sheet no celular e pergunta antes de perder o que foi digitado.`,thumbnail:(0,h.jsx)(_,{title:`Renomear projeto`,description:`O nome aparece nas tarefas e nos relatórios.`,actions:(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(t,{variant:`outlined`,color:`neutral`,children:`Cancelar`}),(0,h.jsx)(t,{variant:`flat`,color:`primary`,children:`Salvar nome`})]}),children:(0,h.jsx)(n,{label:`Nome do projeto`,defaultValue:`Reforma da loja do centro`})}),thumbnailScale:.5,usage:{component:g,children:`<TextField label="Nome do projeto" defaultValue="Reforma da loja do centro" />`,codeProps:{trigger:`<Button variant="flat" color="primary">Renomear projeto</Button>`,title:`"Renomear projeto"`,description:`"O nome aparece nas tarefas e nos relatórios."`,actions:`({ close }) => <><Button onClick={close}>Cancelar</Button><Button variant="flat" color="primary" onClick={close}>Salvar nome</Button></>`},controls:[{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`],initial:`md`},{prop:`mobile`,kind:`segment`,options:[`sheet`,`dialog`]},{prop:`closable`,kind:`switch`,initial:!0},{prop:`persistent`,kind:`switch`},{prop:`confirmOnClose`,kind:`switch`}]},api:[`Dialog`,`Confirmation`],members:[{name:`Confirmation`,text:"A confirmação declarativa, com gatilho próprio: o mesmo `alertdialog` do `confirm()`, centrado também no celular. O `onConfirm` em `Promise` deixa a caixa carregando até resolver.",example:i(`dialog-confirmation`,{"confirmation.tsx":u}),thumbnail:(0,h.jsx)(_,{title:`Arquivar as tarefas concluídas?`,description:`Elas saem do quadro e ficam no arquivo do projeto.`,actions:(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(t,{variant:`outlined`,color:`neutral`,children:`Manter no quadro`}),(0,h.jsx)(t,{variant:`flat`,color:`primary`,prependIcon:(0,h.jsx)(r,{"aria-hidden":!0}),children:`Arquivar tarefas`})]})}),thumbnailScale:.5}],guide:{props:[{title:`Formulário e fechar por dentro`,text:'Com `onSubmit`, corpo e rodapé viram um `<form>`: Enter num campo ou o botão `type="submit"` envia, sem recarregar a página. `actions` e `children` em função recebem `{ close }`, que fecha sem estado no app.',example:i(`dialog-nova-tarefa`,{"nova-tarefa.tsx":f},`wide`)},{title:`Confirmar ao fechar`,text:'Mude o endereço e tente sair com Esc, o X ou um clique fora: `confirmOnClose` pergunta "Descartar alterações?". Em função, é lido na hora de fechar. O Cancelar e o Salvar fecham pelo `close()`, sem perguntar.',example:i(`dialog-confirmar-ao-fechar`,{"confirmar-ao-fechar.tsx":l})},{title:`Escolha obrigatória`,text:"`persistent` recusa Esc, clique fora e o gesto de voltar (o diálogo pulsa para avisar) e `closable={false}` tira o X: a pessoa decide por uma das ações.",example:i(`dialog-persistente`,{"persistente.tsx":m})},{title:`Celular`,text:'Abaixo de 768px de tela (`md`), o diálogo vira bottom sheet com alça: tocar nela, ou arrastá-la para cima, ocupa a tela; arrastar para baixo fecha. `mobile="dialog"` mantém a caixa centrada, e `fullscreen="mobile"` abre em tela cheia. Aqui o exemplo abre já aberto (`defaultOpen`).',example:i(`dialog-celular`,{"celular.tsx":c},{layout:`app`,width:`mobile`,height:`content`})},{title:`Breakpoints da caixa`,text:'A caixa abre num portal, fora de qualquer painel. Com `breakpointsOf="container"`, os valores por breakpoint do conteúdo seguem a largura dela: no `size="lg"` (672px), preço e estoque ficam lado a lado a partir de 640px de caixa (`sm`); no sheet do celular, um embaixo do outro.',example:i(`dialog-caixa-como-conteiner`,{"caixa-como-conteiner.tsx":s})},{title:`Controlado`,text:"Com `open` e `onOpenChange`, o app decide quando abrir: aqui, um diálogo só serve a lista inteira e mostra o pedido escolhido.",example:i(`dialog-pedido-controlado`,{"pedido-controlado.tsx":p},`wide`)}],examples:[{title:`Excluir cliente com confirm()`,text:"Para uma pergunta de sim ou não, `await confirm({ … })` abre a confirmação do kit e resolve `true` ou `false`, sem estado no app. Com `onConfirm`, a caixa espera carregando; se ele rejeitar, mostra o erro do servidor e deixa tentar de novo. Tente excluir a Padaria Trigo Fino.",example:i(`dialog-excluir-cliente`,{"excluir-cliente.tsx":d},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Percorre os campos e os botões, presos no diálogo.`},{keys:[`Esc`],action:"Fecha; com `persistent` ou carregando, não fecha e pulsa."},{keys:[`Enter`,`Espaço`],action:`Na alça do sheet, alterna a tela cheia.`}],notes:[`O título é o nome acessível do diálogo e a descrição, a descrição acessível; ao fechar, o foco volta ao gatilho.`,"O `confirm()` e a `Confirmation` usam o papel `alertdialog`, com o verbo da ação no botão de confirmar.",`No sheet, o foco abre no primeiro campo do corpo, nunca na alça nem no Fechar; aberto pelo toque, fica no sheet, para o teclado virtual não subir sozinho.`]},agent:{extras:[{name:`confirm`,text:"Pergunta de sim ou não sem estado no app: `await confirm({ … })` abre a confirmação do kit e resolve `true` ou `false`.",usage:`const ok = await confirm({
  title: "Excluir a fatura #1093?",
  confirmLabel: "Excluir fatura",
  destructive: true,
});`}]},related:[`FormDialog`,`Popover`],whenToUse:`Use para uma tarefa curta que pede foco: editar, escolher, conferir um detalhe.

- Para criar ou editar um registro com validação, use o **FormDialog**.
- Para uma pergunta de sim ou não, use o \`confirm()\` ou a **Confirmation**.
- Para conteúdo longo ou navegável, faça uma página.`});export{v as default};