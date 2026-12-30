import{t as e}from"./copy-button-BZAoRNaf.js";import{r as t,t as n}from"./define-C6gg7Qwt.js";import{Nn as r}from"./base-ui-DhyQ_J3G.js";var i=`import { CopyButton, toast } from "@geminexus/reactify";

export default function CopyWithToast() {
  return (
    <div className="flex items-center gap-2 text-ui">
      <span>
        Cupom <code className="font-mono font-medium">FRETE10</code>
      </span>
      <CopyButton
        value="FRETE10"
        aria-label="Copiar o cupom FRETE10"
        // O ✓ já confirma; o aviso serve quando há algo a mais para dizer.
        onCopy={(text) => toast.success(\`Cupom \${text} copiado. Vale até domingo.\`)}
        onError={() => toast.error("Não deu para copiar. Selecione o cupom e copie à mão.")}
      />
    </div>
  );
}
`,a=`import { CopyButton, TextField } from "@geminexus/reactify";

export default function ApiKeyField() {
  return (
    <div className="w-full max-w-md">
      <TextField
        label="Chave da API de pedidos"
        hint="Mostrada só agora. Guarde num cofre de senhas."
        defaultValue="loja_live_7f3k92mxq4tz81bn"
        readonly
        classNames={{ control: "font-mono" }}
        // O botão mora no fim do campo, onde a pessoa espera a ação do valor.
        slots={{
          appendInner: (
            <CopyButton value="loja_live_7f3k92mxq4tz81bn" aria-label="Copiar a chave da API" />
          ),
        }}
      />
    </div>
  );
}
`,o=`import { CopyButton } from "@geminexus/reactify";

export default function WithLabel() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton value="BR482715930PT">Copiar código</CopyButton>
      <CopyButton value="BR482715930PT" variant="outlined" size="md">
        Copiar código
      </CopyButton>
      <CopyButton value="BR482715930PT" variant="flat" color="primary" size="lg">
        Copiar código
      </CopyButton>
    </div>
  );
}
`,s=`import { CopyButton } from "@geminexus/reactify";

const variants = ["text", "outlined", "tonal", "flat"] as const;

export default function Styles() {
  return (
    <div className="grid w-full max-w-md grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-4">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <CopyButton
            value="FRETE10"
            variant={variant}
            aria-label={\`Copiar o cupom FRETE10 (\${variant})\`}
          />
          <code className="font-mono text-meta text-muted-foreground">{variant}</code>
        </div>
      ))}
    </div>
  );
}
`,c=`import { Card, Chip, CopyButton, useFormat } from "@geminexus/reactify";

const invoice = {
  id: "F-2310",
  customer: "Empório Vida Plena",
  total: 1289.5,
  dueAt: new Date(2026, 11, 30),
  link: "https://pagar.example.com/f/2310",
};

export default function PaymentLink() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <Card
      title={\`Fatura \${invoice.id}\`}
      subtitle={invoice.customer}
      headerActions={
        <Chip variant="tonal" color="warning" density="compact">
          Aguardando pagamento
        </Chip>
      }
      actions={
        <CopyButton value={invoice.link} variant="flat" color="primary" size="md">
          Copiar link de pagamento
        </CopyButton>
      }
      className="w-full max-w-sm"
    >
      <p className="text-heading tabular-nums">{formatNumber("currency", invoice.total)}</p>
      <p className="text-meta text-muted-foreground">
        Vence em {formatDate(invoice.dueAt, "date")}. O link abre o pagamento por Pix ou cartão.
      </p>
    </Card>
  );
}
`,l=`import { Chip, CopyButton } from "@geminexus/reactify";

const deliveries = [
  { id: "4827", customer: "Mercado Bom Preço", code: "BR482715930PT", status: "Em transporte" },
  {
    id: "4821",
    customer: "Livraria do Bairro",
    code: "BR482112044PT",
    status: "Saiu para entrega",
  },
  { id: "4809", customer: "Empório Vida Plena", code: "BR480977316PT", status: "Entregue" },
] as const;

const statusColors = {
  "Em transporte": "progress",
  "Saiu para entrega": "warning",
  Entregue: "success",
} as const;

export default function TrackingCodes() {
  return (
    <ul className="flex w-full max-w-md flex-col divide-y divide-border">
      {deliveries.map((delivery) => (
        <li key={delivery.id} className="flex items-center gap-3 py-2.5">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="text-ui font-medium break-words">
              #{delivery.id} · {delivery.customer}
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Chip variant="tonal" color={statusColors[delivery.status]} density="compact">
                {delivery.status}
              </Chip>
              <code className="font-mono text-meta text-muted-foreground">{delivery.code}</code>
            </div>
          </div>
          {/* Só ícone: o nome acessível diz o que cada botão copia. */}
          <CopyButton
            value={delivery.code}
            aria-label={\`Copiar o código de rastreio do pedido \${delivery.id}\`}
          />
        </li>
      ))}
    </ul>
  );
}
`,u=`import { ButtonToggle, CopyButton } from "@geminexus/reactify";
import { useState } from "react";

const periods = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
];

export default function ReportLink() {
  const [period, setPeriod] = useState<readonly string[]>(["30"]);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <ButtonToggle
        label="Período do relatório"
        items={periods}
        value={period}
        onValueChange={setPeriod}
        mandatory
      />
      <code className="font-mono text-meta break-all text-muted-foreground">
        loja.example.com/relatorios/vendas?dias={period[0]}
      </code>
      {/* A função roda no clique: o link sai com o período escolhido na hora. */}
      <CopyButton
        variant="outlined"
        size="md"
        value={() => \`https://loja.example.com/relatorios/vendas?dias=\${period[0]}\`}
      >
        Copiar link do relatório
      </CopyButton>
    </div>
  );
}
`,d=r(),f=`BR482715930PT`;function p(t){return(0,d.jsxs)(`div`,{className:`flex items-center gap-2 text-ui`,children:[(0,d.jsx)(`span`,{className:`text-muted-foreground`,children:`Rastreio`}),(0,d.jsx)(`code`,{className:`font-mono font-medium`,children:f}),(0,d.jsx)(e,{...t,value:f,"aria-label":`Copiar código de rastreio`})]})}var m=n({name:`CopyButton`,slug:`copy-button`,category:`contencao`,summary:`Botão que copia um texto e confirma ali mesmo: o ícone vira ✓ por um instante e o leitor de tela ouve a confirmação. Só ícone, ou com rótulo.`,thumbnail:(0,d.jsxs)(`div`,{className:`flex w-64 items-center gap-2 rounded-lg border border-border bg-card py-2 ps-3 pe-2 text-ui`,children:[(0,d.jsxs)(`div`,{className:`flex min-w-0 flex-1 flex-col`,children:[(0,d.jsx)(`span`,{className:`text-meta text-muted-foreground`,children:`Código de rastreio`}),(0,d.jsx)(`code`,{className:`font-mono font-medium`,children:f})]}),(0,d.jsx)(e,{value:f,"aria-label":`Copiar código de rastreio`})]}),thumbnailScale:.9,usage:{component:p,codeProps:{value:`order.trackingCode`,"aria-label":`"Copiar código de rastreio"`},controls:[{prop:`variant`,kind:`segment`,options:[`text`,`outlined`,`tonal`,`flat`],initial:`text`,initialIsDefault:!0},{prop:`color`,kind:`color`,options:[`neutral`,`primary`,`success`],initial:`neutral`},{prop:`disabled`,kind:`switch`,label:`disabled (motivo)`,on:{value:`O código sai quando a transportadora coletar o pedido.`,code:`"O código sai quando a transportadora coletar o pedido."`}}]},api:[`CopyButton`],guide:{props:[{title:`Só ícone, com o nome do que copia`,text:"Sem `children`, o botão é só o ícone, e o `aria-label` é o nome dele. Numa lista, diga o que cada um copia: vários botões “Copiar” iguais não ajudam quem navega pelo leitor de tela.",example:t(`copy-button-rastreio`,{"rastreio.tsx":l})},{title:`Com rótulo`,text:'Com `children`, o botão ganha o rótulo ao lado do ícone, e `size` (`"sm"`, `"md"`, `"lg"`, padrão `"sm"`) passa a valer. Ao copiar, o rótulo dá lugar ao ✓ e à confirmação, sem mudar a largura do botão.',example:t(`copy-button-com-rotulo`,{"com-rotulo.tsx":o})},{title:`Estilo do Button`,text:"A peça é um `Button`: aceita `variant`, `color`, `rounded`, `disabled` (com o motivo) e as outras props de estilo dele. Sem `variant`, o botão é `text`, discreto ao lado do valor.",example:t(`copy-button-estilos`,{"estilos.tsx":s})},{title:`Valor lido na hora`,text:"`value` aceita uma função, chamada no clique: serve ao texto que muda com a tela (o link com os filtros, o conteúdo de um campo) sem guardar outro estado.",example:t(`copy-button-valor-na-hora`,{"valor-na-hora.tsx":u})}],events:[{title:`onCopy e onError`,text:"`onCopy` roda depois de copiar, com o texto; `onError`, quando a área de transferência recusa (sem permissão, página sem HTTPS). O ✓ já confirma: use o `onCopy` quando há algo a mais para dizer ou registrar. `timeout` muda quanto o ✓ fica à vista.",example:t(`copy-button-avisar-ao-copiar`,{"avisar-ao-copiar.tsx":i})}],examples:[{title:`Link de pagamento num cartão`,text:"A ação principal do cartão é copiar: o botão vai nas `actions`, com rótulo e no estilo `flat`.",example:t(`copy-button-link-de-pagamento`,{"link-de-pagamento.tsx":c})},{title:`Chave de API num campo só leitura`,text:"O valor fica num `TextField` com `readonly`, que a pessoa também pode selecionar, e o botão entra no fim do campo, pelo slot `appendInner`.",example:t(`copy-button-chave-de-api`,{"chave-de-api.tsx":a})}]},a11y:{keys:[{keys:[`Enter`,`Espaço`],action:`Copia o texto.`}],notes:["É um botão de verdade. Só ícone, o nome vem do `aria-label` (sem ele, o texto de `messages.copy`); com rótulo, do próprio rótulo.",`A confirmação é anunciada ao leitor de tela pelo próprio botão, sem tirar o foco dele; a falha também é anunciada.`,`O ✓ não é o único sinal: o anúncio acompanha a troca do ícone.`,"A área de transferência só existe em contexto seguro (HTTPS ou localhost). Fora dele, a cópia falha, o `onError` é chamado e o console avisa em desenvolvimento."]},agent:{usage:`<CopyButton value={order.trackingCode} aria-label="Copiar código de rastreio" />`},related:[`Button`,`CodeBlock`,`TruncatedText`],whenToUse:"Use ao lado de um valor que a pessoa leva para outro lugar: código de rastreio, link de pagamento, chave de API, cupom, chave Pix.\n\n- Para copiar a partir de outra peça (um item de menu, uma linha da tabela), use o `useCopy`, que dá `copy` e `copied`.\n- Para um bloco de código, o **CodeBlock** já traz o botão de copiar.\n- Não use para valores que a pessoa só lê: o botão a mais vira ruído."});export{m as default};