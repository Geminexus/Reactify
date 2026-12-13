import{n as e,r as t}from"./acoes-Dn6cdIqu.js";import{r as n,t as r}from"./define-D4OSswxm.js";import{On as i}from"./base-ui-BfAuwm1M.js";var a=`import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PencilIcon, PrinterIcon, Trash2Icon } from "lucide-react";

/** As ações de um pedido: as mesmas no menu à vista e no clique direito. */
export function acoesDoPedido(codigo: string, separado: boolean): ActionConfig[] {
  return [
    {
      id: "editar",
      label: "Editar pedido",
      icon: <PencilIcon aria-hidden />,
      onSelect: () => toast(\`Editando o pedido \${codigo}\`),
    },
    {
      id: "duplicar",
      label: "Duplicar",
      icon: <CopyIcon aria-hidden />,
      onSelect: () => toast(\`Cópia de \${codigo} criada como rascunho\`),
    },
    {
      id: "etiqueta",
      label: "Imprimir etiqueta",
      icon: <PrinterIcon aria-hidden />,
      disabled: separado ? false : "O pedido ainda não foi separado.",
      onSelect: () => toast(\`Imprimindo a etiqueta de \${codigo}\`),
    },
    {
      id: "cancelar",
      label: "Cancelar pedido",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: {
        title: \`Cancelar o pedido \${codigo}?\`,
        description: "Os itens voltam ao estoque e o cliente recebe o aviso.",
        confirmLabel: "Cancelar pedido",
      },
      onSelect: () => toast.success(\`Pedido \${codigo} cancelado\`),
    },
  ];
}

/** As ações de um arquivo anexado. */
export function acoesDoArquivo(nome: string): ActionConfig[] {
  return [
    {
      id: "baixar",
      label: "Baixar",
      icon: <DownloadIcon aria-hidden />,
      onSelect: () => toast(\`Baixando \${nome}\`),
    },
    {
      id: "excluir",
      label: "Excluir arquivo",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: { title: \`Excluir \${nome}?\`, description: "O arquivo sai do pedido." },
      onSelect: () => toast.success(\`\${nome} excluído\`),
    },
  ];
}
`,o=`import { ContextMenu, useFormat } from "@geminexus/reactify";
import { FileImageIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";

import { acoesDoArquivo } from "./acoes";

const arquivos = [
  { nome: "nota-fiscal-1042.pdf", bytes: 186_368, icone: <FileTextIcon aria-hidden /> },
  { nome: "comprovante.jpg", bytes: 1_468_006, icone: <FileImageIcon aria-hidden /> },
  { nome: "itens-do-pedido.xlsx", bytes: 36_864, icone: <FileSpreadsheetIcon aria-hidden /> },
];

export default function AnexosDoPedido() {
  const { formatBytes } = useFormat();
  return (
    <ul className="m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3 p-0">
      {arquivos.map((arquivo) => {
        const tamanho = formatBytes(arquivo.bytes);
        return (
          <ContextMenu key={arquivo.nome} actions={acoesDoArquivo(arquivo.nome)}>
            {/* Focável: Shift+F10 e a tecla de menu abrem o menu no Windows e no Linux. */}
            <li
              tabIndex={0}
              className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 focus-visible:focus-outline [&_svg]:size-6 [&_svg]:text-muted-foreground"
            >
              {arquivo.icone}
              <span className="font-mono text-meta break-all">{arquivo.nome}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{tamanho}</span>
            </li>
          </ContextMenu>
        );
      })}
    </ul>
  );
}
`,s=`import { ContextMenu, SwitchField } from "@geminexus/reactify";
import { useState } from "react";

import { acoesDoPedido } from "./acoes";

export default function EdicaoBloqueada() {
  const [fechado, setFechado] = useState(true);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SwitchField label="Caixa do dia fechado" value={fechado} onChange={setFechado} />
      {/* Com \`disabled\`, o clique direito volta a abrir o menu do navegador. */}
      <ContextMenu actions={acoesDoPedido("PED-1045", true)} disabled={fechado}>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="m-0 font-semibold tabular-nums">PED-1045</p>
          <p className="m-0 text-meta text-muted-foreground">
            {fechado
              ? "Caixa fechado: o pedido não muda até amanhã."
              : "Clique com o botão direito para ver as ações."}
          </p>
        </div>
      </ContextMenu>
    </div>
  );
}
`,c=`import { ActionMenu, Chip, ContextMenu } from "@geminexus/reactify";

import { acoesDoPedido } from "./acoes";

const pedidos = [
  { codigo: "PED-1042", cliente: "Padaria Estrela", itens: 12, separado: true },
  { codigo: "PED-1043", cliente: "Mercado Bom Preço", itens: 48, separado: false },
  { codigo: "PED-1044", cliente: "Farmácia Vida Nova", itens: 6, separado: true },
];

export default function PedidosDoDia() {
  return (
    <ul className="m-0 flex w-full list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
      {pedidos.map((pedido) => {
        const acoes = acoesDoPedido(pedido.codigo, pedido.separado);
        return (
          // Clique direito (ou toque longo) na linha abre as mesmas ações do
          // menu à vista, que segue como o caminho do teclado e do leitor de tela.
          <ContextMenu key={pedido.codigo} actions={acoes}>
            <li className="flex items-center gap-3 py-2 ps-4 pe-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="m-0 font-semibold tabular-nums">{pedido.codigo}</p>
                  <Chip
                    variant="tonal"
                    color={pedido.separado ? "success" : "warning"}
                    density="compact"
                  >
                    {pedido.separado ? "Separado" : "Em separação"}
                  </Chip>
                </div>
                <p className="m-0 text-meta text-muted-foreground">
                  {pedido.cliente} · <span className="tabular-nums">{pedido.itens}</span> itens
                </p>
              </div>
              <ActionMenu label={\`Ações do pedido \${pedido.codigo}\`} actions={acoes} />
            </li>
          </ContextMenu>
        );
      })}
    </ul>
  );
}
`,l=i();function u(n){return(0,l.jsx)(t,{...n,actions:e(`PED-1042`,!1),children:(0,l.jsxs)(`div`,{tabIndex:0,className:`w-full max-w-sm rounded-lg border border-dashed border-border bg-card p-6 text-center focus-visible:focus-outline`,children:[(0,l.jsx)(`p`,{className:`m-0 font-semibold tabular-nums`,children:`PED-1042 · Padaria Estrela`}),(0,l.jsx)(`p`,{className:`m-0 text-meta text-muted-foreground`,children:`Clique com o botão direito ou toque e segure aqui.`})]})})}var d=r({name:`ContextMenu`,slug:`context-menu`,category:`contencao`,summary:"As ações de uma área pelo clique direito ou pelo toque longo, com as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem à vista.",thumbnail:(0,l.jsxs)(`div`,{className:`w-72 rounded-lg border border-dashed border-border bg-card p-5 text-center`,children:[(0,l.jsx)(`p`,{className:`m-0 font-semibold tabular-nums`,children:`PED-1042 · Padaria Estrela`}),(0,l.jsx)(`p`,{className:`m-0 text-meta text-muted-foreground`,children:`Clique com o botão direito`})]}),thumbnailScale:.8,usage:{component:u,children:`<div tabIndex={0}>PED-1042 · Padaria Estrela</div>`,codeProps:{actions:`acoesDoPedido`},controls:[{prop:`disabled`,kind:`switch`}]},api:[`ContextMenu`],guide:{props:[{title:`Atalho do menu à vista`,text:"O clique direito não se descobre e o leitor de tela não sabe que há menu: a linha mantém o `ActionMenu` com as mesmas ações, e a área fica sem `tabIndex`, para não somar duas paradas de Tab por linha.",example:n(`context-menu-linhas-de-pedido`,{"linhas-de-pedido.tsx":c,"acoes.tsx":a},`wide`)},{title:`Área focável`,text:"Sem menu à vista, deixe a área focável (`tabIndex={0}`): Shift+F10 e a tecla de menu abrem o menu no Windows e no Linux. O `children` precisa ser um elemento DOM, ou um componente que repasse props e ref.",example:n(`context-menu-arquivos`,{"arquivos.tsx":o,"acoes.tsx":a},`wide`)},{title:`Desabilitado`,text:"Com `disabled`, o clique direito volta a abrir o menu do navegador. Sem ação visível, o menu também não abre. As ações e o `itemProps` são os mesmos do `ActionMenu`.",example:n(`context-menu-desabilitado`,{"desabilitado.tsx":s,"acoes.tsx":a})}],examples:[]},a11y:{keys:[{keys:[`Shift+F10`,`Menu`],action:`Na área focada, abre o menu (Windows e Linux).`},{keys:[`↑`,`↓`],action:`Passa de item em item.`},{keys:[`Enter`],action:`Roda a ação (ou abre a confirmação).`},{keys:[`Esc`],action:`Fecha o menu.`}],notes:["No macOS e no leitor de tela, o caminho é um `ActionMenu` à vista com as mesmas ações.",`No toque, o menu abre ao segurar o dedo na área.`,`O motivo do item bloqueado é a descrição acessível dele.`]},related:[`ActionMenu`,`ActionBar`],whenToUse:`Use como atalho em listas e grades de registros, onde o clique direito poupa uma ida ao menu.

- Nunca como o único caminho para uma ação: deixe-a à vista num **ActionMenu** ou num **Button**.`});export{d as default};