import{t as e}from"./button-CXMxEZHT.js";import{t}from"./tooltip-Cri9d5GN.js";import{t as n}from"./download-B_OS9Pv8.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { Button, Tooltip } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, MailIcon, PrinterIcon } from "lucide-react";

const actions = [
  { label: "Baixar o PDF", icon: <DownloadIcon aria-hidden /> },
  { label: "Imprimir", icon: <PrinterIcon aria-hidden /> },
  { label: "Reenviar ao cliente", icon: <MailIcon aria-hidden /> },
  { label: "Duplicar fatura", icon: <CopyIcon aria-hidden /> },
];

export default function InvoiceActions() {
  return (
    <div
      role="group"
      aria-label="Ações da fatura 2026-0412"
      className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
    >
      {/* Cada botão só de ícone tem o próprio nome; a dica o repete para quem usa o mouse. */}
      {actions.map((action) => (
        <Tooltip key={action.label} content={action.label}>
          <Button variant="text" color="neutral" size="icon" aria-label={action.label}>
            {action.icon}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
`,s=`import { Button, Tooltip } from "@geminexus/reactify";
import { Kbd, KbdGroup } from "@geminexus/reactify/primitives";
import { SaveIcon } from "lucide-react";

export default function ShortcutHint() {
  return (
    <Tooltip
      // \`content\` aceita qualquer nó: o rótulo e o atalho da ação.
      content={
        <>
          Salvar rascunho
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>S</Kbd>
          </KbdGroup>
        </>
      }
    >
      <Button variant="outlined" color="neutral" prependIcon={<SaveIcon aria-hidden />}>
        Salvar
      </Button>
    </Tooltip>
  );
}
`,c=`import { Button, Tooltip } from "@geminexus/reactify";

const delays = [0, 300, 800];

export default function TooltipDelay() {
  return (
    <div
      role="group"
      aria-label="Atrasos da dica"
      className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
    >
      {delays.map((delay) => (
        <Tooltip key={delay} content={\`Abre depois de \${delay} ms\`} delay={delay}>
          <Button variant="text" color="neutral" className="tabular-nums">
            {delay} ms
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
`,l=`import { Button } from "@geminexus/reactify";
import { SendIcon } from "lucide-react";

export default function DisabledReason() {
  return (
    // O motivo mora no \`disabled\` do Button: a dica abre no mouse, no foco e no
    // toque, e o texto vira a descrição acessível. Não embrulhe num Tooltip.
    <Button
      variant="flat"
      color="primary"
      prependIcon={<SendIcon aria-hidden />}
      disabled="A fatura 2026-0412 ainda não tem nota fiscal emitida."
    >
      Enviar fatura
    </Button>
  );
}
`,u=`import { Button, Tooltip, useFormat } from "@geminexus/reactify";
import { InfoIcon } from "lucide-react";

export default function TouchHint() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex items-center gap-1 text-body">
      Frete grátis
      {/* No toque não há hover: \`openOnClick\` abre no toque, e o toque fora fecha. */}
      {/* Abre já aberta, para o quadro mostrar a dica; no app, quem abre é o toque. */}
      <Tooltip
        content={\`Em pedidos acima de \${formatNumber("currency", 300)} para as capitais.\`}
        openOnClick
        defaultOpen
      >
        <Button variant="text" color="neutral" size="icon" aria-label="Sobre o frete grátis">
          <InfoIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  );
}
`,d=a();function f(r){return(0,d.jsx)(t,{...r,content:`Baixar a nota fiscal do pedido`,children:(0,d.jsx)(e,{variant:`outlined`,color:`neutral`,size:`icon`,"aria-label":`Baixar nota fiscal`,children:(0,d.jsx)(n,{"aria-hidden":!0})})})}var p=i({name:`Tooltip`,slug:`tooltip`,category:`contencao`,summary:`Dica curta ao passar o mouse ou focar com o teclado: nomeia um botão só de ícone ou mostra o atalho de uma ação.`,thumbnail:(0,d.jsxs)(`div`,{className:`flex flex-col items-center gap-2`,children:[(0,d.jsx)(`span`,{className:`rounded-lg bg-foreground px-3 py-1.5 text-xs text-background`,children:`Baixar a nota fiscal do pedido`}),(0,d.jsx)(e,{variant:`outlined`,color:`neutral`,size:`icon`,"aria-label":`Baixar nota fiscal`,children:(0,d.jsx)(n,{"aria-hidden":!0})})]}),thumbnailScale:.9,usage:{component:f,codeProps:{content:`"Baixar a nota fiscal do pedido"`},children:`<Button variant="outlined" color="neutral" size="icon" aria-label="Baixar nota fiscal"><DownloadIcon aria-hidden /></Button>`,controls:[{prop:`side`,kind:`segment`,options:[`top`,`right`,`bottom`,`left`],initial:`top`},{prop:`align`,kind:`segment`,options:[`start`,`center`,`end`],initial:`center`},{prop:`openOnClick`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`Tooltip`],guide:{props:[{title:`Botão só de ícone`,text:"Cada botão tem o próprio `aria-label`; a dica repete o nome para quem usa o mouse. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma abrir, a vizinha abre na hora.",example:r(`tooltip-acoes-da-fatura`,{"acoes-da-fatura.tsx":o})},{title:`Motivo do desabilitado`,text:'O motivo de um botão desabilitado vai no `disabled` do `Button` (`disabled="motivo"`), que mostra a dica no mouse, no foco e no toque e a lê como descrição. Não embrulhe o botão num `Tooltip`.',example:r(`tooltip-motivo-do-desabilitado`,{"motivo-do-desabilitado.tsx":l})},{title:`Atalho de teclado`,text:"`content` aceita qualquer nó: aqui, o rótulo e o atalho da ação, com o `Kbd` dos primitivos. As props nativas (`id`, `data-*`) e a `ref` vão ao balão.",example:r(`tooltip-atalho`,{"atalho.tsx":s})},{title:`No toque`,text:"No celular não há hover: com `openOnClick`, o toque abre a dica e o toque fora fecha. O `onClick` do botão continua valendo.",example:r(`tooltip-no-toque`,{"no-toque.tsx":u},{width:`mobile`})},{title:`Atraso`,text:"`delay` é quanto o mouse espera até a dica abrir, em milissegundos; o foco pelo teclado abre sem esperar. O padrão do app vai na chave `Tooltip` do `KitProvider.defaults`, e a instância vence.",example:r(`tooltip-atraso`,{"atraso.tsx":c})}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:`Focar o elemento abre a dica, sem o atraso.`},{keys:[`Esc`],action:`Fecha a dica, com o foco no lugar.`}],notes:["A dica complementa o elemento, nunca é a única forma de ler algo essencial: no toque, sem `openOnClick`, ela não abre.","O botão só de ícone precisa do `aria-label`: a dica não lhe dá nome.",`Para texto cortado, use o **TruncatedText**, que abre o texto inteiro na dica no mouse e no foco.`]},related:[`Popover`,`Button`,`TruncatedText`],whenToUse:`Use para nomear um botão só de ícone ou mostrar o atalho de uma ação.

- Para informação essencial, deixe-a visível: no celular não há hover.
- Para o motivo de um botão desabilitado, passe o texto em \`disabled\` do **Button**.
- Para conteúdo que se usa (campos, botões), use o **Popover**.`});export{p as default};