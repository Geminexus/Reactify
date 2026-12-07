import{t as e}from"./chip-SNqVnYBe.js";import{n as t,t as n}from"./list-feL2yqeR.js";import{t as r}from"./list-item-9QaXHp7N.js";import{t as i}from"./clipboard-check-Ondxok4h.js";import{t as a}from"./file-text-CBLgB6xe.js";import{r as o,t as s}from"./define-BPsh7KBR.js";import{t as c}from"./tarefas-BsDQTqFU.js";import{bn as l}from"./base-ui-D1DvZW_E.js";var u=`import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import { CircleCheckIcon, MapPinIcon, OctagonXIcon, RotateCcwIcon, TruckIcon } from "lucide-react";

type DeliveryStatus = "route" | "delivered" | "failed";

const deliveries = [
  {
    id: "d1",
    recipient: "Mercado Bom Preço",
    address: "Rua das Flores, 120 · Centro",
    window: "8h–10h",
    status: "delivered",
  },
  {
    id: "d2",
    recipient: "Padaria Pão Quente",
    address: "Av. Brasil, 2.045 · Jardim América",
    window: "10h–12h",
    status: "route",
  },
  {
    id: "d3",
    recipient: "Farmácia Vida Plena",
    address: "Rua Sete de Setembro, 88, sala 4 · Vila Nova",
    window: "13h–15h",
    status: "failed",
  },
] satisfies { status: DeliveryStatus; [key: string]: string }[];

const statuses = {
  route: { label: "Em rota", color: "progress", icon: <TruckIcon /> },
  delivered: { label: "Entregue", color: "success", icon: <CircleCheckIcon /> },
  failed: { label: "Ausente", color: "danger", icon: <OctagonXIcon /> },
} satisfies Record<DeliveryStatus, ChipAppearance>;

// A placa do ícone ganha a cor da situação: reforço do carimbo, não o sinal.
const accents = { route: "progress", delivered: "success", failed: "danger" } as const;

export default function DeliveriesOfTheDay() {
  return (
    <List
      className="w-full"
      label="Entregas de hoje"
      // #region midia
      layout="media"
      divider="inset"
      // #endregion
      items={deliveries}
      render={(delivery) => ({
        id: delivery.id,
        title: delivery.recipient,
        description: delivery.address,
        media: <MapPinIcon aria-hidden />,
        accent: accents[delivery.status],
        details: <span>Janela {delivery.window}</span>,
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[delivery.status].color}
            prependIcon={statuses[delivery.status].icon}
          >
            {statuses[delivery.status].label}
          </Chip>
        ),
        actions:
          delivery.status === "failed"
            ? [
                {
                  id: "reagendar",
                  label: "Reagendar",
                  icon: <RotateCcwIcon aria-hidden />,
                  onSelect: () => toast.success(\`Entrega de \${delivery.recipient} reagendada\`),
                },
              ]
            : undefined,
      })}
    />
  );
}
`,d=`import { ButtonToggle, List, Stack } from "@geminexus/reactify";
import { ClipboardListIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import type { Task } from "./tarefas";

const states = [
  { value: "loading", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
];

export default function ListStates() {
  const [selected, setSelected] = useState(["empty"]);
  const state = selected[0];
  const retry = () => setSelected(["loading"]);
  return (
    <Stack gap="md" className="w-full">
      <ButtonToggle
        label="Estado da lista"
        items={states}
        value={selected}
        onValueChange={setSelected}
        mandatory
      />
      {/* #region estados */}
      <List
        label="Tarefas da equipe"
        divider="line"
        items={[] as Task[]}
        loading={state === "loading"}
        query={state === "error" ? { status: "error", refetch: retry } : undefined}
        empty={{
          icon: <ClipboardListIcon aria-hidden />,
          title: "Nenhuma tarefa por aqui",
          description: "As tarefas da equipe aparecem aqui quando alguém cria a primeira.",
          action: { label: "Criar tarefa", icon: <PlusIcon aria-hidden />, onSelect: retry },
        }}
        render={(task) => ({ id: task.id, title: task.title, description: task.notes })}
      />
      {/* #endregion */}
    </Stack>
  );
}
`,f=`import { Button, ListItem } from "@geminexus/reactify";
import { DownloadIcon, FileTextIcon } from "lucide-react";

const invoices = [
  {
    id: "0042",
    customer: "Papelaria Ponto Final",
    note: "Vence em 10 de dezembro; boleto enviado ao cliente.",
    when: "há 2 dias",
  },
  {
    id: "0043",
    customer: "Restaurante Maré Alta",
    note: "Paga com cartão em 3 vezes; a primeira parcela já caiu.",
    when: "ontem",
  },
  {
    id: "0044",
    customer: "Empório Vila Rica",
    note: "Aguardando o pedido de compra do cliente para emitir a nota.",
    when: "hoje",
  },
];

export default function RecentInvoices() {
  return (
    // O ListItem é só o desenho: a lista (\`ul\`) e o papel ficam com quem o usa.
    <ul aria-label="Faturas recentes" className="m-0 flex w-full list-none flex-col p-0">
      {invoices.map((invoice) => (
        <li key={invoice.id}>
          {/* #region item */}
          <ListItem
            icon={<FileTextIcon aria-hidden />}
            title={\`Fatura \${invoice.id} · \${invoice.customer}\`}
            description={invoice.note}
            meta={invoice.when}
            actions={
              <Button size="icon" variant="text" aria-label={\`Baixar a fatura \${invoice.id}\`}>
                <DownloadIcon aria-hidden />
              </Button>
            }
          />
          {/* #endregion */}
        </li>
      ))}
    </ul>
  );
}
`,p=`import { List, useFormat } from "@geminexus/reactify";
import { useState } from "react";
import { CoffeeIcon, CupSodaIcon, LampDeskIcon, NotebookIcon, SproutIcon } from "lucide-react";

const products = [
  {
    sku: "CAF-006",
    name: "Cafeteira italiana 6 xícaras",
    price: 189.9,
    stock: 148,
    icon: CoffeeIcon,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    price: 239,
    stock: 6,
    icon: LampDeskIcon,
  },
  { sku: "CAD-A5P", name: "Caderno pautado A5", price: 32.5, stock: 0, icon: NotebookIcon },
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", price: 89, stock: 12, icon: CupSodaIcon },
  { sku: "VAS-030", name: "Vaso de cerâmica 30 cm", price: 74.9, stock: 73, icon: SproutIcon },
];

export default function ProductGrid() {
  const { formatNumber, formatCount } = useFormat();
  const [chosen, setChosen] = useState("LUM-112");
  return (
    <List
      className="w-full"
      label="Produtos"
      // #region colunas
      layout="grid"
      columns={{ base: 1, sm: 2, lg: 3 }}
      // #endregion
      items={products}
      onItemClick={(product) => setChosen(product.sku)}
      render={(product) => ({
        id: product.sku,
        title: product.name,
        description: product.sku,
        media: <product.icon aria-hidden />,
        details: (
          <>
            <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
            <span className="tabular-nums">
              {product.stock === 0 ? "Esgotado" : \`\${formatCount(product.stock)} em estoque\`}
            </span>
          </>
        ),
        selected: product.sku === chosen,
      })}
    />
  );
}
`,m=`export type TaskStatus = "todo" | "doing" | "blocked" | "done";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  assignee?: string;
  due: string;
  status: TaskStatus;
}

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Conferir o inventário do Depósito Sul",
    notes: "Contar as prateleiras A a F e anotar as divergências na planilha do mês.",
    assignee: "Carla Mendonça",
    due: "hoje",
    status: "doing",
  },
  {
    id: "t2",
    title: "Renovar o contrato com a transportadora",
    notes: "Aguardando a proposta nova da Via Norte, com o frete por região.",
    assignee: "Bruno Takahashi",
    due: "amanhã",
    status: "blocked",
  },
  {
    id: "t3",
    title: "Atualizar as fotos da coleção de verão",
    due: "sex., 11 dez",
    status: "todo",
  },
  {
    id: "t4",
    title: "Enviar o fechamento de novembro ao financeiro",
    assignee: "Ana Lúcia Ferreira",
    due: "ontem",
    status: "done",
  },
];
`,h=`import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import {
  CheckIcon,
  CircleCheckIcon,
  CircleDotIcon,
  ClipboardListIcon,
  LoaderCircleIcon,
  OctagonXIcon,
  UserPlusIcon,
} from "lucide-react";
import { useState } from "react";

import { tasks as initialTasks, type TaskStatus } from "./tarefas";

const statuses = {
  todo: { label: "A fazer", color: "neutral", icon: <CircleDotIcon /> },
  doing: { label: "Em andamento", color: "progress", icon: <LoaderCircleIcon /> },
  blocked: { label: "Bloqueada", color: "danger", icon: <OctagonXIcon /> },
  done: { label: "Concluída", color: "success", icon: <CircleCheckIcon /> },
} satisfies Record<TaskStatus, ChipAppearance>;

export default function TeamTasks() {
  const [tasks, setTasks] = useState(initialTasks);
  const finish = (id: string) =>
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, status: "done" } : task)),
    );
  return (
    // #region lista
    <List
      className="w-full"
      label="Tarefas da equipe"
      divider="line"
      items={tasks}
      empty={{ icon: <ClipboardListIcon aria-hidden />, title: "Nenhuma tarefa por aqui" }}
      render={(task) => ({
        id: task.id,
        title: task.title,
        description: task.notes,
        details: (
          <>
            <span>{task.assignee ?? "Sem responsável"}</span>
            <span>Prazo: {task.due}</span>
          </>
        ),
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[task.status].color}
            prependIcon={statuses[task.status].icon}
          >
            {statuses[task.status].label}
          </Chip>
        ),
        actions: [
          {
            id: "concluir",
            label: "Concluir",
            icon: <CheckIcon aria-hidden />,
            disabled: task.status === "done" ? "A tarefa já está concluída." : false,
            onSelect: () => finish(task.id),
          },
          {
            id: "atribuir",
            label: "Atribuir",
            icon: <UserPlusIcon aria-hidden />,
            onSelect: () => toast(\`Escolha quem assume "\${task.title}"\`),
          },
        ],
      })}
    />
    // #endregion
  );
}
`,g=l(),_=t=>({id:t.id,title:t.title,description:t.notes,media:(0,g.jsx)(i,{"aria-hidden":!0}),details:(0,g.jsxs)(g.Fragment,{children:[(0,g.jsx)(`span`,{children:t.assignee??`Sem responsável`}),(0,g.jsxs)(`span`,{children:[`Prazo: `,t.due]})]}),status:t.status===`blocked`?(0,g.jsx)(e,{variant:`stamp`,density:`compact`,color:`danger`,children:`Bloqueada`}):void 0});function v(e){return(0,g.jsx)(n,{...e,className:`w-full`,label:`Tarefas da equipe`,items:c,render:_})}var y=s({name:`List`,slug:`list`,category:`contencao`,summary:`Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, e os estados de carregando, vazio e erro.`,thumbnail:(0,g.jsx)(`div`,{className:`w-[30rem]`,children:(0,g.jsx)(n,{label:`Tarefas da equipe`,layout:`media`,divider:`line`,items:c.slice(0,2),render:_})}),thumbnailScale:.5,usage:{component:v,codeProps:{label:`"Tarefas da equipe"`,items:`tasks`,render:`taskItem`},controls:[{prop:`layout`,kind:`segment`,options:[`simple`,`media`,`grid`],initial:`media`},{prop:`divider`,kind:`segment`,options:[`none`,`line`,`inset`],initial:`line`},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`]},{prop:`loading`,kind:`switch`}]},api:[`List`,`ListItem`],anatomy:{width:520,parts:t,labels:{item:`Cada item (linha ou cartão)`,media:`Placa da mídia`,actions:`Menu de ações`,details:`Linha de dados secundários`},render:e=>(0,g.jsx)(n,{label:`Tarefas da equipe`,layout:`media`,items:c.slice(0,2),classNames:e,render:e=>({..._(e),actions:[{id:`concluir`,label:`Concluir`,onSelect:()=>{}}]})})},members:[{name:`ListItem`,text:"O desenho de um item (ícone ou mídia, título, descrição, `meta` e ações), sem papel ARIA: a peça que o usa dá a lista e o comportamento. É o mesmo da linha da `List`, para montar uma lista própria.",example:o(`list-list-item`,{"list-item.tsx":f},`wide`),thumbnail:(0,g.jsx)(r,{className:`w-80`,icon:(0,g.jsx)(a,{"aria-hidden":!0}),title:`Fatura 0042 · Papelaria Ponto Final`,description:`Vence em 10 de dezembro.`,meta:`há 2 dias`}),thumbnailScale:.7}],guide:{props:[{title:`Linhas com ações e carimbo`,text:"`render` converte cada registro no conteúdo do item: título, descrição, `details`, o carimbo em `status` e as `actions` (com o motivo do desabilitado). Abaixo de 640px de lista (`sm`), o carimbo desce para baixo do texto.",example:o(`list-tarefas-da-equipe`,{"tarefas-da-equipe.tsx":h,"tarefas.ts":m},`wide`)},{title:`Mídia e fio recuado`,text:'`layout="media"` põe um ícone, avatar ou miniatura antes do texto, e `divider="inset"` recua o fio até o texto. `accent` tinge a placa com a cor da situação, como reforço do carimbo.',example:o(`list-entregas-do-dia`,{"entregas-do-dia.tsx":u},`wide`)},{title:`Grade com colunas por breakpoint`,text:'`layout="grid"` desenha cartões, e `columns` dá as colunas pela largura da própria lista, não da tela: aqui uma, duas a partir de 640px (`sm`) e três a partir de 1024px (`lg`). Clicar escolhe o produto (`onItemClick` e `selected`). Troque a largura do quadro.',example:o(`list-produtos-em-grade`,{"produtos-em-grade.tsx":p},`wide`)},{title:`Carregando, vazio e erro`,text:"`loading` sem itens desenha o esqueleto; com itens, eles ficam e aparece a marca Atualizando. `empty` diz o que falta e a ação que resolve, e a `query` com erro oferece Tentar de novo.",example:o(`list-estados`,{"estados.tsx":d,"tarefas.ts":m},`wide`)}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:`Leva ao título de cada item com destino e ao menu de ações.`},{keys:[`Enter`],action:"Abre o item (o link ou o `onItemClick`)."}],notes:["A lista tem o nome do `label`; cada item é um `li`.",'O item atual (`selected`) marca `aria-current="true"`.',"O item desabilitado não abre e o menu dele sai do Tab; diga o motivo na `description`."]},related:[`DataTable`,`TableFilters`],whenToUse:`Use para registros que se leem um a um: tarefas, entregas, clientes, produtos.

- Para comparar por coluna, ordenar e marcar em lote, use a **DataTable**.
- Para escolher entre opções de um campo, use os campos de escolha.`});export{y as default};