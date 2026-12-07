import{n as e,t}from"./progress-2qPqOe_W.js";import{r as n,t as r}from"./define-BPsh7KBR.js";import{bn as i}from"./base-ui-D1DvZW_E.js";var a=`// \`progress\` ausente: o tamanho do arquivo ainda não é conhecido.
export const uploads: { name: string; progress?: number }[] = [
  { name: "contrato-fornecedor-2026.pdf", progress: 82 },
  { name: "fotos-do-produto-lote-14-cadeira-ergonomica-preta.zip", progress: 37 },
  { name: "planilha-de-precos.xlsx" },
];
`,o=`import { Card, Progress } from "@geminexus/reactify";

import { uploads } from "./anexos";

export default function OrderAttachments() {
  return (
    <Card title="Anexos do pedido #4821" className="w-full max-w-md">
      <ul className="flex flex-col gap-3">
        {uploads.map((file) => (
          <li key={file.name} className="flex items-center gap-3">
            {/* O lugar já diz o que carrega: o rótulo fica só para o leitor de tela. */}
            <Progress
              type="circular"
              size={40}
              label={\`Enviando \${file.name}\`}
              value={file.progress}
              hideLabel
              className="shrink-0"
            />
            <span className="min-w-0 text-ui break-all">{file.name}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
`,s=`import { Progress } from "@geminexus/reactify";

export default function BarAndRing() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Importando pedidos" value={40} showValue />
      <div className="flex flex-wrap items-center gap-6">
        <Progress type="circular" label="Sincronizando clientes" value={72} showValue />
        <Progress type="circular" label="Backup das faturas" value={100} showValue />
      </div>
    </div>
  );
}
`,c=`import { Progress } from "@geminexus/reactify";

export default function ProgressColors() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Importando produtos" value={60} showValue />
      <Progress label="Meta de vendas do mês" value={92} showValue color="success" />
      <Progress label="Espaço do armazém ocupado" value={85} showValue color="warning" />
      <Progress label="Limite de crédito usado" value={98} showValue color="danger" />
    </div>
  );
}
`,l=`import { Alert, Button, Card, Progress, useFormat } from "@geminexus/reactify";
import { ReceiptTextIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { steps } from "./etapas";

export default function InvoiceSending() {
  const { formatNumber } = useFormat();
  // \`null\`: parado; um número: quantas etapas já terminaram.
  const [done, setDone] = useState<number | null>(null);
  const sending = done !== null && done < steps.length;
  const finished = done === steps.length;

  // O servidor de mentira do exemplo: uma etapa a cada 900 ms.
  useEffect(() => {
    if (!sending) return;
    const timer = setTimeout(() => setDone((current) => (current ?? 0) + 1), 900);
    return () => clearTimeout(timer);
  }, [sending, done]);

  return (
    <Card
      title="Nota fiscal do pedido #4821"
      subtitle="Mercado Bom Preço"
      className="w-full max-w-md"
    >
      <div className="flex flex-col gap-4">
        {done === null && (
          <p className="text-ui text-muted-foreground">
            14 itens, {formatNumber("currency", 1249.9)}. A nota vai à Sefaz e depois ao e-mail do
            cliente.
          </p>
        )}
        {sending && (
          <Progress
            label={steps[done]}
            value={done}
            max={steps.length}
            showValue
            formatValue={(value, max) => \`Etapa \${value + 1} de \${max}\`}
          />
        )}
        {finished && (
          <Alert tone="success" title="Nota emitida">
            A nota 000.481 foi autorizada e enviada ao cliente.
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          {finished ? (
            <Button prependIcon={<RotateCcwIcon aria-hidden />} onClick={() => setDone(null)}>
              Recomeçar
            </Button>
          ) : (
            <Button
              variant="flat"
              color="primary"
              prependIcon={<ReceiptTextIcon aria-hidden />}
              loading={sending}
              onClick={() => setDone(0)}
            >
              Emitir nota
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
`,u=`export const steps = [
  "Assinando a nota",
  "Enviando à Sefaz",
  "Aguardando a autorização",
  "Enviando ao cliente",
];
`,d=`import { Progress } from "@geminexus/reactify";

export default function Indeterminate() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Gerando relatório de vendas" />
      <Progress type="circular" label="Calculando frete" />
    </div>
  );
}
`,f=`import { Progress } from "@geminexus/reactify";

export default function Sizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-wrap items-center gap-6">
        <Progress type="circular" size="sm" label="Pequeno" value={40} hideLabel />
        <Progress type="circular" size="md" label="Médio" value={40} showValue hideLabel />
        <Progress type="circular" size="lg" label="Grande" value={40} showValue hideLabel />
      </div>
      <div className="flex flex-col gap-4">
        <Progress size="sm" label="Trilho de 4px (sm)" value={40} />
        <Progress size="md" label="Trilho de 6px (md)" value={40} />
        <Progress size="lg" label="Trilho de 10px (lg)" value={40} />
      </div>
    </div>
  );
}
`,p=`import { Progress } from "@geminexus/reactify";

export default function ValueText() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress
        label="Enviando fotos do produto"
        value={3}
        max={18}
        showValue
        formatValue={(value, max) => \`\${value} de \${max} arquivos\`}
      />
      <Progress label="Conferindo itens do pedido" value={9} max={18} showValue />
    </div>
  );
}
`,m=i();function h(e){return(0,m.jsx)(`div`,{className:`flex w-72 max-w-full justify-center`,children:(0,m.jsx)(t,{...e,label:`Importando pedidos`,className:`w-full`})})}var g=r({name:`Progress`,slug:`progress`,category:`feedback`,summary:`O andamento de uma tarefa longa, em barra ou em anel, com a porcentagem ou sem saber quanto falta.`,thumbnail:(0,m.jsxs)(`div`,{className:`flex w-72 items-center gap-6`,children:[(0,m.jsx)(t,{label:`Importando pedidos`,value:64,showValue:!0,className:`flex-1`}),(0,m.jsx)(t,{type:`circular`,label:`Sincronizando clientes`,value:72,showValue:!0,hideLabel:!0})]}),thumbnailScale:.75,usage:{component:h,codeProps:{label:`"Importando pedidos"`},controls:[{prop:`type`,kind:`segment`,options:[`linear`,`circular`]},{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`]},{prop:`color`,kind:`color`,options:[`progress`,`success`,`warning`,`danger`],initial:`progress`},{prop:`value`,kind:`switch`,label:`value (40)`,initial:!0,on:{value:40}},{prop:`showValue`,kind:`switch`,initial:!0},{prop:`hideLabel`,kind:`switch`}]},api:[`Progress`],anatomy:{parts:e,labels:{label:`Rótulo`,track:`Trilho`,indicator:`Traço do andamento`,value:`Valor`},render:e=>(0,m.jsx)(`div`,{className:`w-72`,children:(0,m.jsx)(t,{label:`Importando pedidos`,value:40,showValue:!0,classNames:e})})},guide:{props:[{title:`Barra e anel`,text:'`type="linear"` (padrão) é a barra, que ocupa a largura do contêiner; `type="circular"` é o anel, para onde não há largura. `showValue` mostra a porcentagem ao lado do rótulo ou no centro do anel.',example:n(`progress-barra-e-anel`,{"barra-e-anel.tsx":s})},{title:`Indeterminado`,text:"Sem `value`, a peça diz que algo anda sem dizer quanto falta: um traço percorre a barra, ou um arco gira no anel. No movimento reduzido, fica cheia e esmaecida, parada.",example:n(`progress-indeterminado`,{"indeterminado.tsx":d})},{title:`Máximo e texto do valor`,text:"`max` é o valor que fecha a tarefa (padrão 100); sem `formatValue`, o valor mostrado é a porcentagem de `value/max`. Com ele, o texto é seu, mostrado e anunciado.",example:n(`progress-texto-do-valor`,{"texto-do-valor.tsx":p})},{title:`Tamanho`,text:"`size` é `sm`, `md` (padrão) ou `lg`, ou um número em px: no anel, o diâmetro (32, 56 e 80px); na barra, a altura do trilho (4, 6 e 10px). Abaixo de 56px, o anel não mostra o valor.",example:n(`progress-tamanhos`,{"tamanhos.tsx":f})},{title:`Cor`,text:"O padrão é `progress`, o índigo de andamento. Use outro tom para o significado (`success`, `warning`, `danger`), não para enfeitar; `color` aceita também uma cor CSS.",example:n(`progress-cores`,{"cores.tsx":c})}],examples:[{title:`Envio de nota fiscal`,text:"Cada etapa avança a barra; `max` é o número de etapas e `formatValue` diz em qual se está. No fim, o aviso de sucesso toma o lugar da barra. Clique em Emitir nota.",example:n(`progress-envio-de-nota`,{"envio-de-nota.tsx":l,"etapas.ts":u})},{title:`Anexos do pedido`,text:"Um anel de 40px ao lado de cada arquivo, com `hideLabel`: o nome do arquivo já diz o que carrega. O terceiro ainda não sabe o tamanho e fica indeterminado.",example:n(`progress-anexos-do-pedido`,{"anexos-do-pedido.tsx":o,"anexos.ts":a})}]},a11y:{notes:["É uma `progressbar` com o rótulo como nome; sem `label`, o nome é “Carregando”. Com `hideLabel`, o rótulo fica só para o leitor de tela.","`aria-valuenow` acompanha o valor, e o texto de `formatValue` vira o `aria-valuetext`; no indeterminado, nenhum número é anunciado.",`O traço passa 3:1 contra o trilho e as superfícies em todo tom do kit.`]},related:[`Skeleton`,`Toaster`],whenToUse:`Use para uma tarefa longa: importação, envio de arquivo, emissão de nota.

- Para carregar uma tela, use o **Skeleton**, com a forma do conteúdo.
- Para a ação curta de um botão, use o \`loading\` do **Button**.`});export{g as default};