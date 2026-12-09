import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-144l1Jj-.js";import{n as i,t as a}from"./details-CFsyAnrR.js";import{t as o}from"./doc-example-BVxsF47F.js";var s=t(),c=`import type { KitDefaults } from "@geminexus/reactify";

// Os padrões do app, como um \`kit-setup.ts\` os escreveria: no app vão nos
// \`defaults\` do \`KitProvider\` da raiz; para um trecho, num \`KitDefaults\`.
// Constante de módulo: um objeto novo a cada render redesenha quem os lê.
export const appDefaults: KitDefaults = {
  global: { density: "compact" },
  Button: { variant: "tonal", rounded: "full" },
  ChipGroup: { filter: true },
  Card: { classNames: { header: "border-b border-border pb-3", subtitle: "tabular-nums" } },
};
`,l=`import { ButtonToggle, KitDefaults } from "@geminexus/reactify";
import { useState } from "react";

import { appDefaults } from "./padroes";
import { OrdersScreen } from "./tela";

const choices = [
  { value: "kit", label: "Padrões do kit" },
  { value: "app", label: "Padrões do app" },
];

const kitOnly: KitDefaults = {};

export default function AppDefaults() {
  const [choice, setChoice] = useState(["app"]);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Padrões em vigor"
        items={choices}
        value={choice}
        onValueChange={setChoice}
        mandatory
      />
      {/* A tela é a mesma: só os padrões em volta mudam. */}
      <KitDefaults value={choice[0] === "app" ? appDefaults : kitOnly}>
        <OrdersScreen />
      </KitDefaults>
    </div>
  );
}
`,u=`import { Button } from "@geminexus/reactify";
import { DownloadIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { OrdersScreen } from "./tela";

function ExportButton() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      prependIcon={<DownloadIcon aria-hidden />}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1500);
      }}
      // Função do estado: os nomes são os dos \`data-*\` do Button (\`buttonStates\`).
      // #region spinner
      classNames={{ spinner: ({ loading: busy }) => (busy ? "text-primary" : undefined) }}
      // #endregion
    >
      Exportar
    </Button>
  );
}

export default function PartClasses() {
  return (
    <OrdersScreen
      // As partes de dentro do cartão; a raiz seria o \`className\`.
      cardClassNames={{ header: "border-b border-border pb-3", title: "tracking-tight" }}
      // \`data-selected\` é contrato (\`listStates\`): estilize pela variante do Tailwind.
      listClassNames={{
        item: "data-selected:ring-2 data-selected:ring-primary",
        details: "font-medium text-foreground",
      }}
      actions={
        <>
          <ExportButton />
          <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
            Novo pedido
          </Button>
        </>
      }
    />
  );
}
`,d=`export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
`,f=`import { KitDefaults } from "@geminexus/reactify";

import { OrdersScreen } from "./tela";

// O mesmo formato das props: valor simples, ou um por breakpoint. \`mobile\`
// vale abaixo do breakpoint de celular e, acima, volta ao padrão da peça.
const responsiveDefaults: KitDefaults = {
  Card: { density: { mobile: "compact" } },
  ChipGroup: { density: { mobile: "compact" } },
  List: { density: { base: "compact", lg: "comfortable" } },
};

export default function ResponsiveDefaults() {
  return (
    <KitDefaults value={responsiveDefaults}>
      <OrdersScreen />
    </KitDefaults>
  );
}
`,p=`import { Card } from "@geminexus/reactify";
import {
  Checkbox,
  Label,
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@geminexus/reactify/primitives";
import { useState } from "react";

// O kit não tem a lista de conferência da separação: ela sai dos primitivos,
// que seguem o tema e os tokens, mas não leem os padrões nem o vocabulário.
const items = [
  { id: "farinha", name: "Farinha de trigo tipo 1, 25 kg", place: "Corredor 3 · prateleira B" },
  {
    id: "fermento",
    name: "Fermento biológico seco, caixa com 12",
    place: "Corredor 1 · câmara fria",
  },
  { id: "acucar", name: "Açúcar refinado, fardo com 10 kg", place: "Corredor 3 · prateleira D" },
  { id: "embalagem", name: "Saco kraft para pão, pacote com 500", place: "Corredor 6 · gaveta 2" },
];

export default function PickingChecklist() {
  const [picked, setPicked] = useState<string[]>(["farinha"]);
  const toggle = (id: string, checked: boolean) =>
    setPicked((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));
  return (
    <Card
      title="Separação do pedido #4820"
      subtitle="Padaria Trigo Fino · Sorocaba"
      className="w-full"
    >
      <div className="flex flex-col gap-4">
        <Progress value={(picked.length / items.length) * 100}>
          <ProgressLabel>Itens separados</ProgressLabel>
          <ProgressValue>{() => \`\${picked.length} de \${items.length}\`}</ProgressValue>
        </Progress>
        <ul className="flex flex-col divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Label className="flex items-start gap-3 py-3">
                <Checkbox
                  checked={picked.includes(item.id)}
                  onCheckedChange={(checked) => toggle(item.id, checked)}
                  className="mt-0.5"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="text-body">{item.name}</span>
                  <span className="text-meta font-normal text-muted-foreground">{item.place}</span>
                </span>
              </Label>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
`,m=`import { Button, KitDefaults } from "@geminexus/reactify";
import { DownloadIcon, PlusIcon, PrinterIcon } from "lucide-react";

import { appDefaults } from "./padroes";
import { OrdersScreen } from "./tela";

// Os padrões do app pedem botões \`tonal\` em pílula. A prop escrita no uso
// vence o padrão; o que ela não diz continua vindo dele.
export default function InstanceProps() {
  return (
    <KitDefaults value={appDefaults}>
      <OrdersScreen
        actions={
          <>
            {/* Some no celular; acima, aparece. */}
            <Button hide="mobile" prependIcon={<PrinterIcon aria-hidden />}>
              Imprimir etiquetas
            </Button>
            {/* Só ícone no celular: o \`aria-label\` contém o rótulo visível. */}
            <Button
              size={{ mobile: "icon" }}
              aria-label="Exportar pedidos"
              prependIcon={<DownloadIcon aria-hidden />}
            >
              Exportar
            </Button>
            <Button
              variant="flat"
              color="primary"
              rounded="md"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
          </>
        }
      />
    </KitDefaults>
  );
}
`,h=`import { OrdersScreen } from "./tela";

export default function PartSlots() {
  return (
    <OrdersScreen
      pagination={{
        pageSize: 3,
        // O slot troca o conteúdo do resumo; a região que anuncia e os botões
        // ficam com o kit. \`renderDefault\` desenha o "Página X de Y" do kit.
        slots: {
          summary: (_vars, renderDefault) => <>{renderDefault()} · 3 por página</>,
        },
      }}
    />
  );
}
`,g=`import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao \`classNames\` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao \`classNames\` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os \`slots\` vão para a \`Pagination\`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={\`Loja Centro · \${orders.length} pedidos\`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: \`#\${order.id} · \${order.city} · \${order.items} itens\`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(\`Etiqueta do pedido #\${order.id} na fila\`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
`,_=`import { ButtonToggle, ThemeScope, useTheme } from "@geminexus/reactify";
import { useState, type CSSProperties } from "react";

import { OrdersScreen } from "./tela";

// Uma variável só: o kit deriva da \`--brand\` a primária, o contorno e o foco
// nos dois temas. No app ela vai no \`:root\` do CSS; aqui, num \`ThemeScope\`.
const brands = [
  { value: "#087cf0", label: "Azul do kit" },
  { value: "#0f7a5c", label: "Verde" },
  { value: "#9d2a5b", label: "Vinho" },
];

export default function BrandTokens() {
  const { resolvedTheme } = useTheme();
  const [brand, setBrand] = useState([brands[0].value]);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Cor da marca"
        items={brands.map((item) => ({
          value: item.value,
          label: item.label,
          icon: (
            <span
              aria-hidden
              className="block size-4 rounded-full"
              style={{ background: item.value }}
            />
          ),
        }))}
        value={brand}
        onValueChange={setBrand}
        mandatory
      />
      <ThemeScope
        theme={resolvedTheme}
        className="bg-transparent"
        style={{ "--brand": brand[0] } as CSSProperties}
      >
        <OrdersScreen />
      </ThemeScope>
    </div>
  );
}
`,v={toc:[{id:`1-tokens-e-tema`,title:`1. Tokens e tema`,level:2},{id:`cor-da-marca`,title:`Cor da marca`,level:3},{id:`2-padrões`,title:`2. Padrões`,level:2},{id:`padrões-do-app`,title:`Padrões do app`,level:3},{id:`por-breakpoint`,title:`Por breakpoint`,level:3},{id:`densidade-por-breakpoint`,title:`Densidade por breakpoint`,level:3},{id:`3-props`,title:`3. Props`,level:2},{id:`a-instância-vence-o-padrão`,title:`A instância vence o padrão`,level:3},{id:`4-classname-e-classnames`,title:`4. className e classNames`,level:2},{id:`classes-por-parte-e-por-estado`,title:`Classes por parte e por estado`,level:3},{id:`5-slots`,title:`5. slots`,level:2},{id:`resumo-da-paginação`,title:`Resumo da paginação`,level:3},{id:`6-primitivos`,title:`6. Primitivos`,level:2},{id:`conferência-da-separação`,title:`Conferência da separação`,level:3},{id:`precedência`,title:`Precedência`,level:2}]};function y(e){let t={a:`a`,code:`code`,h2:`h2`,h3:`h3`,li:`li`,ol:`ol`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(t.p,{children:`A mesma tela de pedidos, ajustada camada por camada, da mais ampla à mais local. A camada mais ampla que resolve é a certa: a cor do app vai no tema, não numa classe em cada botão.`}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Camada`}),(0,s.jsx)(t.th,{children:`Onde`}),(0,s.jsx)(t.th,{children:`Alcance`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`1. Tokens e tema`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`--brand`}),` e os tokens no CSS, `,(0,s.jsx)(t.code,{children:`ThemeScope`})]}),(0,s.jsx)(t.td,{children:`o app ou um trecho`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`2. Padrões`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`defaults`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`}),`, `,(0,s.jsx)(t.code,{children:`KitDefaults`})]}),(0,s.jsx)(t.td,{children:`o app ou um trecho`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`3. Props`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`variant`}),`, `,(0,s.jsx)(t.code,{children:`color`}),`, `,(0,s.jsx)(t.code,{children:`density`}),`, `,(0,s.jsx)(t.code,{children:`rounded`}),`, `,(0,s.jsx)(t.code,{children:`hide`}),`…`]}),(0,s.jsx)(t.td,{children:`um uso`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsxs)(t.td,{children:[`4. `,(0,s.jsx)(t.code,{children:`className`}),` e `,(0,s.jsx)(t.code,{children:`classNames`})]}),(0,s.jsx)(t.td,{children:`a raiz e cada parte de dentro`}),(0,s.jsx)(t.td,{children:`um uso ou os padrões`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsxs)(t.td,{children:[`5. `,(0,s.jsx)(t.code,{children:`slots`})]}),(0,s.jsx)(t.td,{children:`o conteúdo de uma parte`}),(0,s.jsx)(t.td,{children:`um uso ou os padrões`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`6. Primitivos`}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`@geminexus/reactify/primitives`})}),(0,s.jsx)(t.td,{children:`a peça que o kit não tem`})]})]})]}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Qual camada usar`}),(0,s.jsx)(t.p,{children:`Percorra de cima para baixo e pare no primeiro "sim".`}),(0,s.jsxs)(t.ol,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Muda a cor, o raio ou a sombra do app ou de uma área?`}),` Tokens e tema.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Muda o mesmo em muitos usos?`}),` Padrões: `,(0,s.jsx)(t.code,{children:`defaults`}),` no `,(0,s.jsx)(t.code,{children:`KitProvider`}),` para o app, `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` para um trecho.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Muda um uso só?`}),` A prop na instância.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Muda o estilo de uma parte de dentro (o título do Card, o rótulo do Chip)?`}),` `,(0,s.jsx)(t.code,{children:`classNames`}),`, com a chave da parte; a posição e a largura, `,(0,s.jsx)(t.code,{children:`className`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Muda o conteúdo de uma parte (o resumo da paginação, o título da confirmação)?`}),` `,(0,s.jsx)(t.code,{children:`slots`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`A peça não existe ou não serve?`}),` Monte com os primitivos.`]}),`
`]}),(0,s.jsxs)(t.p,{children:[`Os ícones que o kit desenha (fechar, ✓, setas) trocam por papel no `,(0,s.jsx)(t.code,{children:`icons`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`}),`; textos, idioma e moeda vão em `,(0,s.jsx)(t.code,{children:`messages`}),`, `,(0,s.jsx)(t.code,{children:`locale`}),` e `,(0,s.jsx)(t.code,{children:`currency`}),`. Não use `,(0,s.jsx)(t.code,{children:`className`}),` com cor ou tamanho solto (`,(0,s.jsx)(t.code,{children:`bg-blue-600`}),`, `,(0,s.jsx)(t.code,{children:`text-[13px]`}),`) para o que um token ou uma prop resolve, nem copie o componente para mudar um padrão.`]})]}),`
`,(0,s.jsx)(t.h2,{id:`1-tokens-e-tema`,children:`1. Tokens e tema`}),`
`,(0,s.jsxs)(t.p,{children:[`Uma variável muda a marca: o kit deriva dela a primária, o contorno e o foco nos dois temas. No app, `,(0,s.jsx)(t.code,{children:`--brand`}),` vai no `,(0,s.jsx)(t.code,{children:`:root`}),` do CSS; para um trecho, no `,(0,s.jsx)(t.code,{children:`ThemeScope`}),`. Os papéis de cor e o contraste de cada par estão em `,(0,s.jsx)(t.a,{href:`/estilos/cor`,children:`Cor`}),`.`]}),`
`,(0,s.jsx)(o,{title:`Cor da marca`,example:r(`customizacao-tema`,{"tema.tsx":_,"tela.tsx":g,"pedidos.ts":d},{layout:`wide`}),id:`cor-da-marca`}),`
`,(0,s.jsx)(t.h2,{id:`2-padrões`,children:`2. Padrões`}),`
`,(0,s.jsx)(t.p,{children:`Os padrões trocam o que a peça usa quando o uso não diz, sem tocar em cada uso. A tela é a mesma: troque os padrões no exemplo e veja a densidade, os botões, os filtros e o cabeçalho do cartão mudarem.`}),`
`,(0,s.jsx)(o,{title:`Padrões do app`,example:r(`customizacao-padroes`,{"padroes.tsx":l,"padroes.ts":c,"tela.tsx":g,"pedidos.ts":d},{layout:`wide`}),id:`padrões-do-app`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`global`}),` leva o vocabulário comum; a chave de cada peça leva as props dela, `,(0,s.jsx)(t.code,{children:`className`}),`, `,(0,s.jsx)(t.code,{children:`classNames`}),` e `,(0,s.jsx)(t.code,{children:`slots`}),`. Chave, parte ou valor desconhecido não compila. Um `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` dentro de outro mescla chave a chave.`]}),`
`,(0,s.jsx)(t.h3,{id:`por-breakpoint`,children:`Por breakpoint`}),`
`,(0,s.jsxs)(t.p,{children:[`Os padrões aceitam o mesmo formato das props: `,(0,s.jsx)(t.code,{children:`T | { base, sm, md, lg, xl, mobile }`}),`. O exemplo abre no celular: ali o cartão, os filtros e a lista ficam compactos; troque a largura na barra para ver a lista voltar ao respiro a partir de `,(0,s.jsx)(t.code,{children:`lg`}),`.`]}),`
`,(0,s.jsx)(o,{title:`Densidade por breakpoint`,example:r(`customizacao-por-breakpoint`,{"por-breakpoint.tsx":f,"tela.tsx":g,"pedidos.ts":d},{layout:`wide`,width:`mobile`}),id:`densidade-por-breakpoint`}),`
`,(0,s.jsxs)(t.p,{children:[`O valor escrito no uso vence o padrão inteiro; só `,(0,s.jsx)(t.code,{children:`{ mobile: v }`}),` compõe com o padrão em vigor (vale `,(0,s.jsx)(t.code,{children:`v`}),` no celular e, acima, o padrão).`]}),`
`,(0,s.jsx)(t.h2,{id:`3-props`,children:`3. Props`}),`
`,(0,s.jsxs)(t.p,{children:[`A prop escrita no uso vence o padrão; o que ela não diz continua vindo dele. Aqui os padrões pedem botões `,(0,s.jsx)(t.code,{children:`tonal`}),` em pílula, e "Novo pedido" diz `,(0,s.jsx)(t.code,{children:`flat`}),`, `,(0,s.jsx)(t.code,{children:`primary`}),` e `,(0,s.jsx)(t.code,{children:`md`}),`. No celular, "Imprimir etiquetas" some (`,(0,s.jsx)(t.code,{children:`hide="mobile"`}),`) e "Exportar" fica só ícone.`]}),`
`,(0,s.jsx)(o,{title:`A instância vence o padrão`,example:r(`customizacao-props`,{"props.tsx":m,"padroes.ts":c,"tela.tsx":g,"pedidos.ts":d},{layout:`wide`}),id:`a-instância-vence-o-padrão`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`hide`}),` vale em toda peça do kit: `,(0,s.jsx)(t.code,{children:`hide`}),` esconde sempre, `,(0,s.jsx)(t.code,{children:`hide="md"`}),` do `,(0,s.jsx)(t.code,{children:`md`}),` para cima, `,(0,s.jsx)(t.code,{children:`hide="mobile"`}),` só no celular, e um objeto (`,(0,s.jsx)(t.code,{children:`{ base: true, lg: false }`}),`) por breakpoint. É visual: o elemento segue montado. Num elemento seu, use o `,(0,s.jsx)(t.code,{children:`hideClass`}),` de `,(0,s.jsx)(t.code,{children:`helpers`}),`.`]}),`
`,(0,s.jsxs)(t.h2,{id:`4-classname-e-classnames`,children:[`4. `,(0,s.jsx)(t.code,{children:`className`}),` e `,(0,s.jsx)(t.code,{children:`classNames`})]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`className`}),` vai na raiz; `,(0,s.jsx)(t.code,{children:`classNames`}),`, nas partes de dentro, uma chave por parte. As classes somam às do kit e, no conflito, a sua vence. Nas peças com estado, a parte aceita uma função do estado; e o estado sai também em `,(0,s.jsx)(t.code,{children:`data-*`}),` estáveis, para estilizar só por CSS. Clique num pedido e em "Exportar".`]}),`
`,(0,s.jsx)(o,{title:`Classes por parte e por estado`,example:r(`customizacao-partes`,{"partes.tsx":u,"tela.tsx":g,"pedidos.ts":d},{layout:`wide`}),id:`classes-por-parte-e-por-estado`}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`classNames={{ spinner: ({ loading: busy }) => (busy ? "text-primary" : undefined) }}
`})}),`
`,(0,s.jsxs)(t.p,{children:[`Cada peça exporta as partes (`,(0,s.jsx)(t.code,{children:`cardParts`}),`, `,(0,s.jsx)(t.code,{children:`listParts`}),`) e os `,(0,s.jsx)(t.code,{children:`data-*`}),` (`,(0,s.jsx)(t.code,{children:`buttonStates`}),`, `,(0,s.jsx)(t.code,{children:`listStates`}),`); a aba Partes da página de API de cada uma os lista. Os `,(0,s.jsx)(t.code,{children:`data-*`}),` são contrato: não mudam de nome entre versões menores. Use tokens (`,(0,s.jsx)(t.code,{children:`border-border`}),`, `,(0,s.jsx)(t.code,{children:`text-primary`}),`), não valor solto.`]}),`
`,(0,s.jsxs)(t.h2,{id:`5-slots`,children:[`5. `,(0,s.jsx)(t.code,{children:`slots`})]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`slots`}),` troca o conteúdo de uma parte; o elemento em volta, o papel e o foco ficam com o kit. Em função, o slot recebe as variáveis da parte e o `,(0,s.jsx)(t.code,{children:`renderDefault`}),`, que desenha o padrão. Aqui a lista pagina, e o resumo da paginação embrulha o padrão com quantos pedidos cabem por página.`]}),`
`,(0,s.jsx)(o,{title:`Resumo da paginação`,example:r(`customizacao-slots`,{"slots.tsx":h,"tela.tsx":g,"pedidos.ts":d},{layout:`wide`}),id:`resumo-da-paginação`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`null`}),` deixa a parte sem conteúdo e `,(0,s.jsx)(t.code,{children:`undefined`}),` conta como não passado. Muitas peças têm slots, por exemplo a confirmação, o `,(0,s.jsx)(t.code,{children:`Markdown`}),`, a `,(0,s.jsx)(t.code,{children:`DataTable`}),`, as `,(0,s.jsx)(t.code,{children:`Tabs`}),`, a `,(0,s.jsx)(t.code,{children:`Page`}),` e o `,(0,s.jsx)(t.code,{children:`QueryState`}),`; a aba Slots da página de API de cada uma lista os dela.`]}),`
`,(0,s.jsx)(t.h2,{id:`6-primitivos`,children:`6. Primitivos`}),`
`,(0,s.jsxs)(t.p,{children:[`Quando a peça não existe, monte com os primitivos. Eles seguem o tema, os tokens e o `,(0,s.jsx)(t.code,{children:`className`}),`, mas não leem os padrões nem o vocabulário. Marque os itens separados.`]}),`
`,(0,s.jsx)(o,{title:`Conferência da separação`,example:r(`customizacao-primitivos`,{"primitivos.tsx":p}),id:`conferência-da-separação`}),`
`,(0,s.jsx)(t.h2,{id:`precedência`,children:`Precedência`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[`Props, configuráveis e `,(0,s.jsx)(t.code,{children:`slots`}),` substituem:`]}),` vence a prop do uso, depois o `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` mais interno, os de fora, os `,(0,s.jsx)(t.code,{children:`defaults`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`}),` e o padrão da peça. A chave da peça vence a `,(0,s.jsx)(t.code,{children:`global`}),` no mesmo nível.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[(0,s.jsx)(t.code,{children:`className`}),` e `,(0,s.jsx)(t.code,{children:`classNames`}),` somam:`]}),` dos `,(0,s.jsx)(t.code,{children:`defaults`}),` do provider para os `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` de fora para dentro e, por último, a instância; no conflito, vence a mais interna.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Tokens:`}),` vale o escopo mais próximo (`,(0,s.jsx)(t.code,{children:`ThemeScope`}),`, `,(0,s.jsx)(t.code,{children:`.light`}),`, `,(0,s.jsx)(t.code,{children:`.dark`}),`).`]}),`
`]})]})}var b=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(y,{...e})}):y(e)});export{b as default,v as handle};