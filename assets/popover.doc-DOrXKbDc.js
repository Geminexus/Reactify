import{t as e}from"./button-BxEbUFJd.js";import{t}from"./checkbox-field-BTq8mnmy.js";import{t as n}from"./popover-BmaeZCck.js";import{gt as r}from"./i18n-ZHmQ7Wpb.js";import{r as i,t as a}from"./define-CIHRzsRu.js";import{On as o}from"./base-ui-BfAuwm1M.js";var s=`import { Button, Popover } from "@geminexus/reactify";
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

export default function CustomerContact() {
  return (
    <div className="text-body">
      Pedido 4821 de{" "}
      <Popover
        title="Mercado Boa Safra"
        description="Cliente desde março de 2021"
        // Abre também no hover, com o atraso das dicas; o clique e o toque continuam valendo.
        openOnHover
        trigger={
          <Button variant="plain" color="primary">
            Mercado Boa Safra
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-ui">
          <dt>
            <MailIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">E-mail</span>
          </dt>
          <dd className="[overflow-wrap:anywhere]">compras@boasafra.com.br</dd>
          <dt>
            <PhoneIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Telefone</span>
          </dt>
          <dd className="tabular-nums">(62) 3200-1234</dd>
          <dt>
            <MapPinIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Endereço</span>
          </dt>
          <dd>Rua 7, 120, Setor Central, Goiânia</dd>
        </dl>
      </Popover>
    </div>
  );
}
`,c=`import { Button, Popover } from "@geminexus/reactify";
import { FilterIcon } from "lucide-react";

const status = ["Aguardando", "Em separação", "Enviado", "Entregue"];

export default function CabecalhoProprio() {
  return (
    <Popover
      // Sem título: o \`label\` dá o nome, e o slot desenha o cabeçalho.
      label="Filtrar entregas"
      description="Mostra só as entregas destes status."
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<FilterIcon aria-hidden />}>
          Status
        </Button>
      }
      slots={{
        header: ({ renderDescription }) => (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ui font-medium">2 de 4 status</span>
              <Button variant="text" size="sm">
                Limpar
              </Button>
            </div>
            {renderDescription()}
          </>
        ),
      }}
    >
      <ul className="flex flex-col gap-1 text-ui font-normal">
        {status.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Popover>
  );
}
`,l=`import { Button, Popover } from "@geminexus/reactify";
import { useState } from "react";

const colors = [
  { id: "coral", label: "Coral", swatch: "bg-chart-1" },
  { id: "graphite", label: "Grafite", swatch: "bg-chart-2" },
  { id: "mustard", label: "Mostarda", swatch: "bg-chart-3" },
  { id: "pink", label: "Rosa", swatch: "bg-chart-4" },
  { id: "green", label: "Verde", swatch: "bg-chart-5" },
];

export default function TagColor() {
  const [color, setColor] = useState(colors[3]);
  return (
    <Popover
      // Sem título: a paleta se explica, e o \`label\` é o nome lido pelo leitor de tela.
      label="Cor da etiqueta"
      className="w-auto"
      trigger={
        <Button variant="outlined" color="neutral">
          <span aria-hidden className={\`size-4 rounded-full \${color.swatch}\`} />
          Etiqueta: {color.label}
        </Button>
      }
    >
      {({ close }) => (
        <div className="flex gap-1">
          {colors.map((option) => (
            <Button
              key={option.id}
              variant="text"
              color="neutral"
              size="icon"
              aria-label={option.label}
              aria-pressed={option.id === color.id}
              onClick={() => {
                setColor(option);
                close();
              }}
            >
              <span
                aria-hidden
                className={\`size-6 rounded-full ring-offset-2 ring-offset-popover \${option.swatch} \${option.id === color.id ? "ring-2 ring-foreground" : ""}\`}
              />
            </Button>
          ))}
        </div>
      )}
    </Popover>
  );
}
`,u=`import { Button, Popover } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";

const shipments = [
  { id: "ENT-1032", items: "3 caixas de café em grãos", status: "Entregue em 02/12" },
  { id: "ENT-1033", items: "1 moedor elétrico", status: "Em trânsito, previsão 09/12" },
  { id: "ENT-1034", items: "12 filtros de papel e 2 jarras de vidro", status: "Aguardando coleta" },
];

export default function OrderShipments() {
  return (
    // O respiro em volta do gatilho e a altura do painel aberto, reservada no quadro.
    <div className="flex min-h-96 justify-center p-6">
      <Popover
        // Abre já aberto, para o quadro mostrar o painel; no app, quem abre é o botão.
        defaultOpen
        title="Entregas do pedido 4821"
        description="O pedido saiu em três volumes."
        // A largura vai no \`className\`: \`w-96\` troca a padrão do kit.
        className="w-96"
        trigger={
          <Button variant="outlined" color="neutral" prependIcon={<PackageIcon aria-hidden />}>
            Ver entregas
          </Button>
        }
      >
        <ul className="flex flex-col divide-y divide-border">
          {shipments.map((shipment) => (
            <li key={shipment.id} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
              <span className="flex justify-between gap-3 text-ui">
                <span>{shipment.items}</span>
                <span className="shrink-0 font-mono text-meta text-muted-foreground">
                  {shipment.id}
                </span>
              </span>
              <span className="text-meta text-muted-foreground">{shipment.status}</span>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}
`,d=`import { Button, CheckboxField, Popover, useFormat } from "@geminexus/reactify";
import { FilterIcon } from "lucide-react";
import { useState } from "react";

const statuses = [
  { value: "pending", label: "Aguardando pagamento" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "canceled", label: "Cancelado" },
];

const orders = [
  { id: "4821", customer: "Mercado Boa Safra", status: "picking", total: 1289.5 },
  { id: "4822", customer: "Padaria Trigo Fino", status: "pending", total: 342.8 },
  { id: "4825", customer: "Oficina do Bairro", status: "shipped", total: 918 },
  { id: "4830", customer: "Farmácia Vida Nova", status: "picking", total: 2075.4 },
  { id: "4833", customer: "Livraria Horizonte", status: "canceled", total: 156.9 },
];

const initialStatuses = ["pending", "picking"];

export default function OrderFilter() {
  const { formatNumber } = useFormat();
  // O filtro aplicado e o rascunho do painel: só o Aplicar troca a lista.
  const [applied, setApplied] = useState(initialStatuses);
  const [draft, setDraft] = useState<string[] | undefined>(applied);
  const visible = orders.filter((order) => applied.includes(order.status));
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Popover
        title="Filtrar pedidos"
        description="Mostra só os pedidos nos estados marcados."
        onOpenChange={(open) => open && setDraft(applied)}
        trigger={
          <Button
            variant="outlined"
            color="neutral"
            className="self-start"
            prependIcon={<FilterIcon aria-hidden />}
          >
            Filtrar ({applied.length})
          </Button>
        }
      >
        {({ close }) => (
          <div className="flex flex-col gap-3">
            <CheckboxField
              label="Estado do pedido"
              options={statuses}
              value={draft}
              onChange={setDraft}
            />
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button
                variant="text"
                color="neutral"
                size="sm"
                onClick={() => {
                  setApplied(statuses.map((status) => status.value));
                  close();
                }}
              >
                Mostrar todos
              </Button>
              <Button
                variant="flat"
                color="primary"
                size="sm"
                onClick={() => {
                  setApplied(draft ?? []);
                  close();
                }}
              >
                Aplicar
              </Button>
            </div>
          </div>
        )}
      </Popover>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {visible.map((order) => (
          <li key={order.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body tabular-nums">Pedido {order.id}</span>
              <span className="text-meta text-muted-foreground">
                {order.customer} · {statuses.find((s) => s.value === order.status)?.label}
              </span>
            </span>
            <span className="shrink-0 text-body tabular-nums">
              {formatNumber("currency", order.total)}
            </span>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="px-4 py-6 text-center text-meta text-muted-foreground">
            Nenhum pedido nos estados marcados.
          </li>
        )}
      </ul>
    </div>
  );
}
`,f=o(),p=[{value:`pending`,label:`Aguardando pagamento`},{value:`picking`,label:`Em separação`},{value:`shipped`,label:`Enviado`}];function m(i){return(0,f.jsx)(n,{...i,title:`Filtrar pedidos`,description:`Mostra só os pedidos nos estados marcados.`,trigger:(0,f.jsx)(e,{variant:`outlined`,color:`neutral`,prependIcon:(0,f.jsx)(r,{"aria-hidden":!0}),children:`Filtrar`}),children:({close:n})=>(0,f.jsxs)(`div`,{className:`flex flex-col gap-3`,children:[(0,f.jsx)(t,{label:`Estado do pedido`,options:p,defaultValue:[`pending`,`picking`]}),(0,f.jsx)(e,{variant:`flat`,color:`primary`,size:`sm`,className:`self-end`,onClick:n,children:`Aplicar`})]})})}var h=a({name:`Popover`,slug:`popover`,category:`contencao`,summary:"Painel flutuante ancorado a um botão, para filtros, ajustes rápidos e um resumo de contexto. Guarda o próprio estado, e o conteúdo fecha o painel por `{ close }`.",thumbnail:(0,f.jsxs)(`div`,{className:`flex flex-col items-start gap-1`,children:[(0,f.jsx)(e,{variant:`outlined`,color:`neutral`,prependIcon:(0,f.jsx)(r,{"aria-hidden":!0}),children:`Filtrar`}),(0,f.jsxs)(`div`,{className:`flex w-72 flex-col gap-3 rounded-lg bg-popover p-4 text-popover-foreground shadow-md ring-1 ring-foreground/10`,children:[(0,f.jsxs)(`div`,{className:`flex flex-col gap-0.5`,children:[(0,f.jsx)(`p`,{className:`text-ui font-medium`,children:`Filtrar pedidos`}),(0,f.jsx)(`p`,{className:`text-meta text-muted-foreground`,children:`Mostra só os estados marcados.`})]}),(0,f.jsx)(t,{label:`Estado do pedido`,options:p,defaultValue:[`pending`,`picking`]})]})]}),thumbnailScale:.45,usage:{component:m,codeProps:{title:`"Filtrar pedidos"`,description:`"Mostra só os pedidos nos estados marcados."`,trigger:`<Button variant="outlined" color="neutral">Filtrar</Button>`},children:`{({ close }) => <><CheckboxField label="Estado do pedido" options={statuses} /><Button onClick={close}>Aplicar</Button></>}`,controls:[{prop:`side`,kind:`segment`,options:[`top`,`right`,`bottom`,`left`],initial:`bottom`},{prop:`align`,kind:`segment`,options:[`start`,`center`,`end`],initial:`start`},{prop:`openOnHover`,kind:`switch`}]},api:[`Popover`],guide:{props:[{title:`Fechar por dentro`,text:"Em função, `children` recebe `{ close }`: o Aplicar troca o filtro da lista e fecha o painel, sem estado de aberto no app. O rascunho do painel só vale no Aplicar.",example:i(`popover-filtro-de-pedidos`,{"filtro-de-pedidos.tsx":d},`wide`)},{title:`Sem título`,text:"Quando o conteúdo se explica (uma paleta de cores), o painel fica sem cabeçalho, e o `label` dá o nome lido pelo leitor de tela. Sem `title` nem `label`, o kit avisa em desenvolvimento.",example:i(`popover-cor-da-etiqueta`,{"cor-da-etiqueta.tsx":l})},{title:`Cabeçalho próprio`,text:"`slots.header` troca o conteúdo do cabeçalho e recebe `renderTitle`, `renderDescription` e `renderDefault`, para reaproveitar as peças do kit. O slot desenha o cabeçalho mesmo sem `title`; aí o nome vem do `label` (sem os dois, o kit avisa em desenvolvimento).",example:i(`popover-cabecalho-proprio`,{"cabecalho-proprio.tsx":c})},{title:`Abrir no hover`,text:"`openOnHover` abre o resumo do cliente ao passar o mouse no nome, com o atraso do `Tooltip`; o clique continua abrindo, e no toque só ele vale.",example:i(`popover-contato-no-hover`,{"contato-no-hover.tsx":s})},{title:`Largura`,text:"A largura vai no `className` (`w-96`), para o conteúdo que pede mais espaço; em tela estreita, o painel não passa da largura da tela. As props nativas (`id`, `data-*`) e a `ref` também vão no painel. Aqui o exemplo abre já aberto (`defaultOpen`).",example:i(`popover-entregas-do-pedido`,{"entregas-do-pedido.tsx":u},{layout:`app`,height:`content`})}],examples:[]},a11y:{keys:[{keys:[`Enter`,`Espaço`],action:`No botão, abre o painel e leva o foco para dentro.`},{keys:[`Tab`],action:`Percorre o conteúdo do painel.`},{keys:[`Esc`],action:`Fecha o painel e devolve o foco ao botão.`}],notes:["O painel tem o papel `dialog`, com o `title` (ou o `label`) como nome e a `description` como descrição.","O botão anuncia que abre um painel e se ele está aberto (`aria-expanded`).",`Para só um texto de ajuda, use o **Tooltip**; o Popover é para conteúdo que se usa.`]},related:[`Tooltip`,`Dialog`],whenToUse:`Use para controles pequenos que não merecem uma página (filtros, uma cor, um ajuste) ou para um resumo de contexto sem sair da tela.

- Para só um texto de ajuda, use o **Tooltip**.
- Para uma tarefa com várias etapas ou que pede foco, use o **Dialog**.
- Para uma lista de ações, use o **ActionMenu**.`});export{h as default};