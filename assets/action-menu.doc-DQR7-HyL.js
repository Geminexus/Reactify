import{t as e}from"./action-menu-Br9tHkqz.js";import{t}from"./button-BxEbUFJd.js";import{Tt as n}from"./i18n-ZHmQ7Wpb.js";import{t as r}from"./download-ArAqEz5g.js";import{r as i,t as a}from"./define-CIHRzsRu.js";import{t as o}from"./acoes-do-pedido-C0iYcFOK.js";import{On as s}from"./base-ui-BfAuwm1M.js";var c=`import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, PencilIcon, PrinterIcon, Trash2Icon, TruckIcon } from "lucide-react";

export const acoesDoPedido: ActionConfig[] = [
  {
    id: "editar",
    label: "Editar pedido",
    icon: <PencilIcon aria-hidden />,
    onSelect: () => toast("Editando o pedido PED-1042"),
  },
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    onSelect: () => toast("Cópia criada como rascunho"),
  },
  {
    id: "etiqueta",
    label: "Imprimir etiqueta",
    icon: <PrinterIcon aria-hidden />,
    disabled: "O pedido ainda não foi separado.",
    onSelect: () => {},
  },
  {
    id: "rastrear",
    label: "Rastrear entrega",
    icon: <TruckIcon aria-hidden />,
    // Sem envio, a ação sai do menu.
    show: false,
    href: "/pedidos/PED-1042/rastreio",
  },
  {
    id: "cancelar",
    label: "Cancelar pedido",
    icon: <Trash2Icon aria-hidden />,
    destructive: true,
    confirm: {
      title: "Cancelar o pedido PED-1042?",
      description: "Os 12 itens voltam ao estoque e o cliente recebe o aviso.",
      confirmLabel: "Cancelar pedido",
    },
    onSelect: () => toast.success("Pedido PED-1042 cancelado"),
  },
];
`,l=`import { ActionMenu, Button, toast } from "@geminexus/reactify";
import { ChevronDownIcon, DownloadIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";

export default function ExportarRelatorio() {
  return (
    // O \`trigger\` troca o botão de reticências por um botão com texto.
    <ActionMenu
      trigger={
        <Button
          prependIcon={<DownloadIcon aria-hidden />}
          appendIcon={<ChevronDownIcon aria-hidden />}
        >
          Exportar
        </Button>
      }
      actions={[
        {
          id: "planilha",
          label: "Planilha (.xlsx)",
          icon: <FileSpreadsheetIcon aria-hidden />,
          onSelect: () => toast("Gerando a planilha de vendas"),
        },
        {
          id: "pdf",
          label: "PDF para impressão",
          icon: <FileTextIcon aria-hidden />,
          onSelect: () => toast("Gerando o PDF de vendas"),
        },
      ]}
    />
  );
}
`,u=`export interface Fatura {
  numero: string;
  cliente: string;
  /** Em reais; a tela formata com o \`useFormat\` do kit. */
  valor: number;
  vencimento: Date;
  paga: boolean;
}

export const faturas: Fatura[] = [
  {
    numero: "2026-0410",
    cliente: "Mercado Bom Preço",
    valor: 1284.9,
    vencimento: new Date(2026, 11, 8),
    paga: true,
  },
  {
    numero: "2026-0411",
    cliente: "Padaria Estrela",
    valor: 312,
    vencimento: new Date(2026, 11, 10),
    paga: false,
  },
  {
    numero: "2026-0412",
    cliente: "Farmácia Vida Nova e Drogaria Popular do Centro",
    valor: 2075.4,
    vencimento: new Date(2026, 11, 12),
    paga: false,
  },
];
`,d=`import { ActionMenu } from "@geminexus/reactify";
import { ExternalLinkIcon, MapPinIcon, ReceiptTextIcon } from "lucide-react";

export default function MenuDaEntrega() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card py-2 ps-4 pe-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Entrega 8813</p>
        <p className="m-0 text-meta text-muted-foreground">Mercado Bom Preço · Savassi</p>
      </div>
      {/* Com \`href\`, o item é um link de verdade, pelo \`linkRenderer\` do app. */}
      <ActionMenu
        label="Ações da entrega 8813"
        actions={[
          {
            id: "pedido",
            label: "Abrir o pedido",
            icon: <ReceiptTextIcon aria-hidden />,
            href: "https://loja.example.com/pedidos/PED-1043",
          },
          {
            id: "rota",
            label: "Ver a rota",
            icon: <MapPinIcon aria-hidden />,
            href: "https://loja.example.com/entregas/8813/rota",
          },
          {
            id: "transportadora",
            label: "Site da transportadora",
            icon: <ExternalLinkIcon aria-hidden />,
            href: "https://rastreio.example.com/8813",
          },
        ]}
      />
    </div>
  );
}
`,f=`import { ActionMenu, Chip, toast, useFormat } from "@geminexus/reactify";
import { DownloadIcon, MailIcon, Trash2Icon } from "lucide-react";

import { faturas } from "./faturas";

export default function FaturasDoMes() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <ul className="m-0 flex w-full list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
      {faturas.map((fatura) => (
        <li key={fatura.numero} className="flex items-center gap-3 py-2 ps-4 pe-2">
          <div className="min-w-0 flex-1">
            {/* O estado desce para baixo do número quando a linha estreita. */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="m-0 font-semibold">
                Fatura <span className="tabular-nums">{fatura.numero}</span>
              </p>
              <Chip variant="tonal" color={fatura.paga ? "success" : "neutral"} density="compact">
                {fatura.paga ? "Paga" : \`Vence \${formatDate(fatura.vencimento, "date")}\`}
              </Chip>
            </div>
            <p className="m-0 text-meta text-muted-foreground">
              {fatura.cliente} ·{" "}
              <span className="tabular-nums">{formatNumber("currency", fatura.valor)}</span>
            </p>
          </div>
          <ActionMenu
            label={\`Ações da fatura \${fatura.numero}\`}
            actions={[
              {
                id: "baixar",
                label: "Baixar PDF",
                icon: <DownloadIcon aria-hidden />,
                onSelect: () => toast(\`Baixando a fatura \${fatura.numero}\`),
              },
              {
                id: "reenviar",
                label: "Reenviar ao cliente",
                icon: <MailIcon aria-hidden />,
                disabled: fatura.paga ? "A fatura já foi paga." : false,
                onSelect: () => toast.success(\`Fatura \${fatura.numero} reenviada\`),
              },
              {
                id: "excluir",
                label: "Excluir fatura",
                icon: <Trash2Icon aria-hidden />,
                destructive: true,
                disabled: fatura.paga ? "Fatura paga não se exclui; faça o estorno." : false,
                confirm: {
                  title: \`Excluir a fatura \${fatura.numero}?\`,
                  description: "O boleto enviado ao cliente deixa de valer.",
                },
                onSelect: () => toast.success(\`Fatura \${fatura.numero} excluída\`),
              },
            ]}
          />
        </li>
      ))}
    </ul>
  );
}
`,p=`import { ActionMenu } from "@geminexus/reactify";

import { acoesDoPedido } from "./acoes-do-pedido";

export default function MenuDoPedido() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card py-2 ps-4 pe-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Pedido PED-1042</p>
        <p className="m-0 text-meta text-muted-foreground">Padaria Estrela · 12 itens</p>
      </div>
      {/* O motivo aparece abaixo do rótulo; a ação com \`show: false\` não aparece. */}
      <ActionMenu label="Ações do pedido PED-1042" actions={acoesDoPedido} />
    </div>
  );
}
`,m=s();function h(t){return(0,m.jsx)(e,{...t,label:`Ações do pedido PED-1042`,actions:o})}var g=a({name:`ActionMenu`,slug:`action-menu`,category:`contencao`,summary:`As ações de uma linha ou de um cartão atrás das reticências (ou de um botão seu). Diz por que a ação está bloqueada e confirma antes de destruir.`,thumbnail:(0,m.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,m.jsx)(e,{label:`Ações do pedido PED-1042`,actions:o}),(0,m.jsx)(t,{prependIcon:(0,m.jsx)(r,{"aria-hidden":!0}),appendIcon:(0,m.jsx)(n,{"aria-hidden":!0}),children:`Exportar`})]}),thumbnailScale:.9,usage:{component:h,codeProps:{label:`"Ações do pedido PED-1042"`,actions:`acoesDoPedido`},controls:[{prop:`variant`,kind:`segment`,options:[`text`,`outlined`,`tonal`,`plain`]},{prop:`rounded`,kind:`segment`,options:[`sm`,`md`,`full`]},{prop:`disabled`,kind:`switch`,label:`disabled (motivo)`,on:{value:`O pedido está bloqueado para edição.`,code:`"O pedido está bloqueado para edição."`}}]},api:[`ActionMenu`],guide:{props:[{title:`Motivo, ação oculta e destrutiva`,text:"Com texto em `disabled`, o motivo aparece abaixo do rótulo; `show: false` tira a ação do menu (sem permissão, sem sentido no contexto). A `destructive` vai para o fim, separada, e com `confirm` pergunta antes de rodar. Com `dialog` (as props do `Dialog`), o item abre o diálogo do kit depois de o menu fechar, sem estado no app. O `label` aceita nó (um selo ao lado do verbo) com `textValue`, o texto que o botão de confirmar repete; `itemProps` põe eventos e `data-*` em cada item.",example:i(`action-menu-motivo-e-oculta`,{"motivo-e-oculta.tsx":p,"acoes-do-pedido.tsx":c})},{title:`Ativador próprio`,text:"`trigger` troca as reticências por um elemento seu, que precisa desenhar um `<button>`: aqui, o `Button` com texto. Com nome visível, o `label` fica de fora.",example:i(`action-menu-exportar`,{"exportar.tsx":l})},{title:`Ação que navega`,text:"Com `href`, o item vira o link do app (o `linkRenderer` do `KitProvider`), com o papel de link: dá para abrir em nova aba e ver o destino. Link não pede confirmação.",example:i(`action-menu-links`,{"links.tsx":d})}],examples:[{title:`Menu por linha`,text:"Cada fatura com o próprio menu e o número no `label`, para o leitor de tela distinguir as linhas. A fatura paga diz por que não se reenvia nem se exclui.",example:i(`action-menu-menu-por-linha`,{"menu-por-linha.tsx":f,"faturas.ts":u},`wide`)}]},a11y:{keys:[{keys:[`Enter`,`Espaço`],action:`No ativador, abre o menu.`},{keys:[`↑`,`↓`],action:`Passa de item em item, inclusive o bloqueado com motivo.`},{keys:[`Enter`],action:`Roda a ação (ou abre a confirmação).`},{keys:[`Esc`],action:`Fecha o menu e devolve o foco ao ativador.`}],notes:['O botão de reticências tem o nome do `label` (sem ele, "Mais ações"). Dê o nome da linha a cada um: "Ações da fatura 2026-0411".',"O ativador tem o papel e o estado de menu; cada ação é um `menuitem`.",`O motivo do item bloqueado é a descrição acessível dele.`,`A destrutiva sem ícone ganha o de alerta: o tom nunca é o único sinal.`]},related:[`ActionBar`,`ContextMenu`,`Button`],whenToUse:`Use para as ações de uma linha, de um cartão ou de um registro que não cabem à vista.

- Para a ação principal de uma área, deixe-a à vista num **Button** ou na **ActionBar**.
- Para o mesmo menu pelo clique direito, some o **ContextMenu**.`});export{g as default};