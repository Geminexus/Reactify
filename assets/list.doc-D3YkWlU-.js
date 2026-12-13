import{t as e}from"./chip-4CU719Up.js";import{n as t,t as n}from"./list-DOktI0KZ.js";import{t as r}from"./list-item-C7RS5gKa.js";import{t as i}from"./clipboard-check-Bae9HHxr.js";import{t as a}from"./file-text-B5CZpSM0.js";import{r as o,t as s}from"./define-D4OSswxm.js";import{t as c}from"./tarefas-BsDQTqFU.js";import{On as l}from"./base-ui-BfAuwm1M.js";var u=`import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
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
`,p=`import { List, ListItem, useFormat } from "@geminexus/reactify";

const deliveries = [
  {
    id: "A-12",
    customer: "Papelaria Ponto Final",
    address: "Rua das Flores, 120 · sala 4, fundos",
    packages: 3,
  },
  {
    id: "B-07",
    customer: "Restaurante Maré Alta",
    address: "Avenida Beira-Mar, 2.400 · entrega pela doca de serviço até as 10h",
    packages: 12,
  },
  { id: "C-31", customer: "Empório Vila Rica", address: "Praça Central, 8", packages: 1 },
];

export default function DeliveryQueue() {
  const { formatPlural } = useFormat();
  return (
    <List
      label="Fila de entregas"
      ordered
      items={deliveries}
      getItemId={(delivery) => delivery.id}
      renderItem={(delivery) => (
        // #region item
        <ListItem
          // O código e os pacotes em coluna, ao lado do título e da descrição.
          metaLayout="column"
          title={delivery.customer}
          description={delivery.address}
          meta={
            <>
              <div className="text-title text-foreground">{delivery.id}</div>
              <div>{formatPlural(delivery.packages, { one: "# pacote", other: "# pacotes" })}</div>
            </>
          }
        />
        // #endregion
      )}
    />
  );
}
`,m=`import { Image, List } from "@geminexus/reactify";
import { useState } from "react";

import { products } from "./produtos-com-foto";

export default function ProductCovers() {
  const [chosen, setChosen] = useState("mochila");
  return (
    <List
      className="w-full"
      label="Produtos"
      // #region capa
      // Miniatura nas linhas do celular; capa no topo do cartão a partir do \`md\`.
      layout={{ base: "media", md: "grid" }}
      columns={{ base: 2, sm: 3, md: 4 }}
      items={products}
      onItemClick={(product) => setChosen(product.id)}
      render={(product) => ({
        id: product.id,
        title: product.name,
        // A luminária fica sem descrição: o cartão encolhe sem buraco.
        description: product.id === "luminaria" ? undefined : product.price,
        // Sem foto, a \`Image\` mostra a reserva no mesmo tamanho.
        cover: <Image src={product.photo} alt="" aspect="square" />,
        selected: product.id === chosen,
      })}
      // #endregion
    />
  );
}
`,h=`// Os produtos com foto da capa (o exemplo da List com capa). Fotos
// ilustradas em SVG (data URI), para o exemplo não depender de rede.
// No app, \`photo\` é a URL da foto do produto.
const picture = (width: number, height: number, background: string, shape: string) =>
  \`data:image/svg+xml,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \${width} \${height}" width="\${width}" height="\${height}"><rect width="\${width}" height="\${height}" fill="\${background}"/>\${shape}</svg>\`,
  )}\`;

export interface Product {
  id: string;
  name: string;
  price: string;
  photo?: string;
}

export const products: Product[] = [
  {
    id: "caneca",
    name: "Caneca de cerâmica 350 ml",
    price: "R$ 49,90",
    photo: picture(
      480,
      480,
      "#E8DFD3",
      '<rect x="150" y="150" width="150" height="190" rx="18" fill="#3D6FA8"/><path d="M300 190h28a40 40 0 0 1 0 80h-28" fill="none" stroke="#3D6FA8" stroke-width="22"/><ellipse cx="240" cy="355" rx="130" ry="14" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "mochila",
    name: "Mochila de lona com bolso para notebook de até 15 polegadas",
    price: "R$ 289,00",
    photo: picture(
      480,
      480,
      "#DCE7F3",
      '<rect x="140" y="120" width="200" height="250" rx="40" fill="#4F7F52"/><rect x="175" y="240" width="130" height="90" rx="14" fill="#3F6842"/><path d="M190 120v-24a50 50 0 0 1 100 0v24" fill="none" stroke="#3F6842" stroke-width="16"/>',
    ),
  },
  { id: "luminaria", name: "Luminária de mesa articulada", price: "R$ 159,00" },
  {
    id: "vaso",
    name: "Vaso de barro",
    price: "R$ 79,90",
    photo: picture(
      480,
      480,
      "#EFE3D3",
      '<path d="M190 140h100l-12 40c50 30 60 120 20 180H182c-40-60-30-150 20-180z" fill="#B0603F"/><path d="M240 140c-10-40 10-70 40-90" fill="none" stroke="#4F7F52" stroke-width="10"/>',
    ),
  },
];
`,g=`import { List, useFormat } from "@geminexus/reactify";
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
`,_=`import { Stack, List, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const products = [
  { sku: "CAF-006", name: "Cafeteira italiana 6 xícaras", supplier: "Casa Ponto", stock: 148 },
  { sku: "LUM-112", name: "Luminária de mesa articulada", supplier: "Ilumina Sul", stock: 6 },
  { sku: "CAD-A5P", name: "Caderno pautado A5", supplier: "Papelaria Ponto Final", stock: 0 },
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", supplier: "Casa Ponto", stock: 12 },
];

const bestSellers = [
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", sold: 1240 },
  { sku: "CAF-006", name: "Cafeteira italiana 6 xícaras", sold: 980 },
  { sku: "CAD-A5P", name: "Caderno pautado A5", sold: 733 },
];

export default function ProductsByCode() {
  const { formatCount } = useFormat();
  const [preloaded, setPreloaded] = useState<string>();
  return (
    <Stack className="w-full" gap="lg">
      <List
        className="w-full"
        label="Produtos por código"
        layout="media"
        // #region codigo
        mediaSize="auto"
        mediaFrame="none"
        classNames={{ media: "w-20 font-mono text-meta" }}
        // #endregion
        items={products}
        // #region preload
        itemProps={(product) => ({
          onPointerEnter: () => setPreloaded(product.sku),
          "data-preloaded": product.sku === preloaded ? "" : undefined,
        })}
        // #endregion
        render={(product) => ({
          id: product.sku,
          href: \`/produtos/\${product.sku}\`,
          media: product.sku,
          title: product.name,
          description: product.supplier,
          meta: product.sku === preloaded ? "pré-carregado" : undefined,
          details: (
            <span className="tabular-nums">
              {product.stock === 0 ? "Esgotado" : \`\${formatCount(product.stock)} em estoque\`}
            </span>
          ),
        })}
      />
      <List
        className="w-full"
        label="Mais vendidos do mês"
        // #region ordered
        ordered
        // #endregion
        items={bestSellers}
        render={(product) => ({
          id: product.sku,
          title: product.name,
          details: <span className="tabular-nums">{formatCount(product.sold)} vendidos</span>,
        })}
      />
    </Stack>
  );
}
`,v=`import { List, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useRef, useState } from "react";

interface Order {
  id: string;
  customer: string;
  total: number;
}

const customers = ["Papelaria Ponto Final", "Casa Aurora", "Mercadinho Sol", "Oficina do Vale"];
const pageSize = 10;
const totalOrders = 30;

const orders: Order[] = Array.from({ length: totalOrders }, (_, index) => ({
  id: \`#\${4800 + index}\`,
  customer: customers[index % customers.length]!,
  total: 120 + ((index * 37) % 400),
}));

export default function InfiniteOrders() {
  const { formatNumber } = useFormat();
  const [loaded, setLoaded] = useState(pageSize);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ detail: string } | null>(null);
  // Simula uma falha na 2ª página: a primeira tentativa erra, a seguinte acerta.
  const failed = useRef(false);

  const loadMore = () => {
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (loaded === pageSize && !failed.current) {
        failed.current = true;
        setError({ detail: "Não foi possível carregar mais pedidos." });
        return;
      }
      setLoaded((count) => Math.min(count + pageSize, totalOrders));
    }, 1200);
  };

  return (
    <List
      label="Pedidos"
      items={orders.slice(0, loaded)}
      render={(order) => ({
        id: order.id,
        title: \`Pedido \${order.id}\`,
        description: order.customer,
        media: <PackageIcon aria-hidden />,
        details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
      })}
      hasMore={loaded < totalOrders}
      onEndReached={loadMore}
      loadingMore={loading}
      loadMoreError={error}
      layout="media"
    />
  );
}
`,y=`import { List } from "@geminexus/reactify";
import { BoxIcon } from "lucide-react";
import { useState } from "react";

const products = Array.from({ length: 24 }, (_, index) => ({
  sku: \`PRD-\${100 + index}\`,
  name: \`Produto \${100 + index}\`,
}));

export default function InfiniteGrid() {
  const [loaded, setLoaded] = useState(9);
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    setLoading(true);
    setTimeout(() => {
      setLoaded((count) => Math.min(count + 9, products.length));
      setLoading(false);
    }, 1200);
  };

  return (
    <List
      label="Produtos"
      layout="grid"
      columns={{ base: 1, sm: 2, lg: 3 }}
      items={products.slice(0, loaded)}
      render={(product) => ({
        id: product.sku,
        title: product.name,
        description: product.sku,
        media: <BoxIcon aria-hidden />,
      })}
      hasMore={loaded < products.length}
      onEndReached={loadMore}
      loadingMore={loading}
    />
  );
}
`,b=`export type TaskStatus = "todo" | "doing" | "blocked" | "done";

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
`,x=`import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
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
`,S=l(),C=t=>({id:t.id,title:t.title,description:t.notes,media:(0,S.jsx)(i,{"aria-hidden":!0}),details:(0,S.jsxs)(S.Fragment,{children:[(0,S.jsx)(`span`,{children:t.assignee??`Sem responsável`}),(0,S.jsxs)(`span`,{children:[`Prazo: `,t.due]})]}),status:t.status===`blocked`?(0,S.jsx)(e,{variant:`stamp`,density:`compact`,color:`danger`,children:`Bloqueada`}):void 0});function w(e){return(0,S.jsx)(n,{...e,className:`w-full`,label:`Tarefas da equipe`,items:c,render:C})}var T=s({name:`List`,slug:`list`,category:`contencao`,summary:"Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, os estados de carregando, vazio e erro e a rolagem infinita (`hasMore` e `onEndReached`).",thumbnail:(0,S.jsx)(`div`,{className:`w-[30rem]`,children:(0,S.jsx)(n,{label:`Tarefas da equipe`,layout:`media`,divider:`line`,items:c.slice(0,2),render:C})}),thumbnailScale:.5,usage:{component:w,codeProps:{label:`"Tarefas da equipe"`,items:`tasks`,render:`taskItem`},controls:[{prop:`layout`,kind:`segment`,options:[`simple`,`media`,`grid`],initial:`media`},{prop:`divider`,kind:`segment`,options:[`none`,`line`,`inset`],initial:`line`},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`]},{prop:`loading`,kind:`switch`}]},api:[`List`,`ListItem`,`ListItemPosition`,`ListItemCover`,`ListItemMedia`,`ListItemTitle`,`ListItemDescription`,`ListItemDetails`,`ListItemMeta`,`ListItemStatus`,`ListItemActions`],anatomy:{width:520,parts:t,labels:{item:`Cada item (linha ou cartão)`,media:`Placa da mídia`,actions:`Menu de ações`,details:`Linha de dados secundários`},render:e=>(0,S.jsx)(n,{label:`Tarefas da equipe`,layout:`media`,items:c.slice(0,2),classNames:e,render:e=>({...C(e),actions:[{id:`concluir`,label:`Concluir`,onSelect:()=>{}}]})})},members:[{name:`ListItem`,text:'Um item de lista: ícone ou mídia, título, descrição, `meta` e ações. Por props, na `List ordered`, a posição entra sozinha. `href` ou `onClick` o tornam clicável, e `disabled` aceita o motivo (`disabled="Sem estoque"`). Vale na forma por props ou composta, com `ListItemMedia`, `ListItemTitle` e as outras peças. Dentro da `List` é o próprio `li`; sozinho, serve para montar uma lista própria.',example:o(`list-list-item`,{"list-item.tsx":f},`wide`),thumbnail:(0,S.jsx)(r,{className:`w-80`,icon:(0,S.jsx)(a,{"aria-hidden":!0}),title:`Fatura 0042 · Papelaria Ponto Final`,description:`Vence em 10 de dezembro.`,meta:`há 2 dias`}),thumbnailScale:.7}],guide:{props:[{title:`Linhas com ações e carimbo`,text:"`render` converte cada registro no conteúdo do item: título, descrição, `details`, o carimbo em `status` e as `actions` (com o motivo do desabilitado). Abaixo de 640px de lista (`sm`), o carimbo desce para baixo do texto.",example:o(`list-tarefas-da-equipe`,{"tarefas-da-equipe.tsx":x,"tarefas.ts":b},`wide`)},{title:`Mídia e fio recuado`,text:'`layout="media"` põe um ícone, avatar ou miniatura antes do texto, e `divider="inset"` recua o fio até o texto. `accent` tinge a placa com a cor da situação, como reforço do carimbo.',example:o(`list-entregas-do-dia`,{"entregas-do-dia.tsx":u},`wide`)},{title:`Grade com colunas por breakpoint`,text:'`layout="grid"` desenha cartões, e `columns` dá as colunas pela largura da própria lista, não da tela: aqui uma, duas a partir de 640px (`sm`) e três a partir de 1024px (`lg`). Clicar escolhe o produto (`onItemClick` e `selected`). Troque a largura do quadro.',example:o(`list-produtos-em-grade`,{"produtos-em-grade.tsx":g},`wide`)},{title:`Capa na grade`,text:'`cover` põe a capa no topo do cartão da grade, de ponta a ponta, em qualquer densidade; o clique nela abre o item. Nas linhas, sem `media`, a mesma capa vira a miniatura (`mediaSize`, padrão `lg`, 56px). Com `layout={{ base: "media", md: "grid" }}`, o celular mostra as linhas com miniatura e a tela a partir de 768px (`md`), os cartões com capa. Use uma `Image` com `aspect` e `alt=""`: o título já nomeia o item. Na composição, a parte é o `ListItemCover`.',example:o(`list-produtos-com-capa`,{"produtos-com-capa.tsx":m,"produtos-com-foto.ts":h},`wide`)},{title:`Código à esquerda, preload e numeração`,text:'`mediaSize="auto"` e `mediaFrame="none"` deixam o código do produto ocupar a mídia, em fonte mono por `classNames.media`. `itemProps` põe eventos e `data-*` no `li` de cada item: aqui o ponteiro dispara o preload. `ordered` numera a lista (`start` muda o primeiro número, útil na página 2). Para um item próprio, `renderItem` com `getItemId` devolve um `ListItem` composto com `ListItemTitle`, `ListItemDescription`, `ListItemDetails` e as outras partes.',example:o(`list-produtos-por-codigo`,{"produtos-por-codigo.tsx":_},`wide`)},{title:`Meta em coluna`,text:'O `meta` fica na linha do título, e a descrição usa a linha de baixo inteira. Com `metaLayout="column"` (ou o padrão em `KitDefaults.ListItem`), ele vira uma coluna ao lado do título e da descrição: cada filho de bloco é uma linha, aqui o código e os pacotes, e a descrição para antes dela. Por props, na lista `ordered`, a posição entra sozinha.',example:o(`list-meta-em-coluna`,{"meta-em-coluna.tsx":p},`wide`)},{title:`Rolagem infinita`,text:"`hasMore` e `onEndReached` carregam o resto conforme a pessoa rola: o kit chama `onEndReached` quando o fim chega a meia altura do rolador (o `main` da casca; fora dela, a tela), no máximo uma vez por estado. Num rolador próprio (painel com rolagem, `Dialog`), a lista carrega quando o fim aparece, sem antecipar. `loadingMore` desenha o esqueleto no fim, e `loadMoreError` troca o esqueleto pelo aviso com **Tentar de novo**, que chama `onEndReached`. Sem mais itens, `endLabel` (padrão: `messages.listEnd`; `false` some) fecha a lista. Num rolador próprio, `scrollRoot` (o elemento) volta a antecipar a carga; `slots.end` troca o fim inteiro (um botão **Carregar mais** com o `retry`, sem a carga automática), e `slotProps.end` leva atributos à área do fim. Aqui cada parte leva 1,2 s e a 2ª falha uma vez.",example:o(`list-rolagem-infinita`,{"rolagem-infinita.tsx":v},{layout:`app`,width:`tablet`})},{title:`Rolagem infinita em grade`,text:'Em `layout="grid"` o esqueleto do fim ocupa uma fileira de cartões, nas mesmas colunas da lista. A parte `end` (`classNames.end`) e os `data-loading` e `data-error` dela estilizam a área do fim.',example:o(`list-rolagem-infinita-grade`,{"rolagem-infinita-grade.tsx":y},{layout:`app`,width:`tablet`})},{title:`Carregando, vazio e erro`,text:"`loading` sem itens desenha o esqueleto; com itens, eles ficam e aparece a marca Atualizando. `empty` diz o que falta e a ação que resolve, e a `query` com erro oferece Tentar de novo.",example:o(`list-estados`,{"estados.tsx":d,"tarefas.ts":b},`wide`)}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:`Leva ao título de cada item com destino e ao menu de ações.`},{keys:[`Enter`],action:"Abre o item (o link ou o `onItemClick`)."}],notes:["A lista tem o nome do `label`; cada item é um `li`.","Na `List`, o `ListItem` é o próprio `li`; `ordered` usa `ol`, e a raiz é uma `div` que recebe `className` e as props nativas.",'O item atual (`selected`) marca `aria-current="true"`.','O item desabilitado não abre e o menu dele sai do Tab; passe o motivo em `disabled` (`disabled="Sem estoque"`), mostrado sob a descrição.']},related:[`DataTable`,`TableFilters`],whenToUse:`Use para registros que se leem um a um: tarefas, entregas, clientes, produtos.

- Para comparar por coluna, ordenar e marcar em lote, use a **DataTable**.
- Para escolher entre opções de um campo, use os campos de escolha.`});export{T as default};