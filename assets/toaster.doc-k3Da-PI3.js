import{r as e,t}from"./toast-m-3Mj6pQ.js";import{r as n,t as r}from"./define-CIHRzsRu.js";import{On as i}from"./base-ui-BfAuwm1M.js";var a=`import { Button, toast, type ToastCloseReason } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

const reasons: Record<ToastCloseReason, string> = {
  action: "Desfeito: a entrega #E-207 continua agendada.",
  dismiss: "Dispensado: a entrega #E-207 foi cancelada.",
  timeout: "O tempo acabou: a entrega #E-207 foi cancelada.",
};

export default function OnCloseReason() {
  const [result, setResult] = useState<string>();
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Button
        color="destructive"
        prependIcon={<Trash2Icon aria-hidden />}
        onClick={() => {
          setResult(undefined);
          // O cancelamento só vale de fato quando o toast sai sem o Desfazer.
          toast("Entrega #E-207 cancelada", {
            action: { label: "Desfazer", onSelect: () => {} },
            onClose: (reason) => setResult(reasons[reason]),
          });
        }}
      >
        Cancelar entrega
      </Button>
      <p role="status" className="min-h-6 text-ui text-muted-foreground">
        {result}
      </p>
    </div>
  );
}
`,o=`import { Button, Card, toast } from "@geminexus/reactify";
import { ArchiveIcon } from "lucide-react";
import { useState } from "react";

import { openOrders, type Order } from "./pedidos";

export default function ArchiveWithUndo() {
  const [orders, setOrders] = useState(openOrders);

  function archive(order: Order) {
    const position = orders.indexOf(order);
    setOrders((current) => current.filter((item) => item.id !== order.id));
    toast(\`Pedido #\${order.id} arquivado\`, {
      description: "Ele sai da lista de pedidos abertos.",
      action: {
        label: "Desfazer",
        // Volta o pedido ao mesmo lugar da lista.
        onSelect: () =>
          setOrders((current) => [
            ...current.slice(0, position),
            order,
            ...current.slice(position),
          ]),
      },
    });
  }

  return (
    <Card title="Pedidos abertos" className="w-full max-w-md">
      {orders.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-ui text-muted-foreground">Todos os pedidos foram arquivados.</p>
          <Button onClick={() => setOrders(openOrders)}>Trazer os pedidos de volta</Button>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0 text-ui break-words">
                #{order.id} · {order.customer}
              </span>
              <Button
                size="sm"
                variant="text"
                prependIcon={<ArchiveIcon aria-hidden />}
                onClick={() => archive(order)}
              >
                Arquivar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
`,s=`import { Button, toast } from "@geminexus/reactify";

export default function Duration() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast.success("Pedido salvo", { duration: 2000 })}>2 segundos</Button>
      <Button
        onClick={() =>
          toast.warning("Certificado digital vence em 3 dias", {
            description: "Renove antes para continuar emitindo notas.",
            duration: Infinity,
          })
        }
      >
        Até dispensar
      </Button>
      <Button
        onClick={() =>
          toast.info("Sincronizando o estoque", {
            id: "sync",
            dismissible: false,
            duration: 3000,
          })
        }
      >
        Sem o X
      </Button>
    </div>
  );
}
`,c=`import { Button, Progress, toast } from "@geminexus/reactify";
import { ReceiptTextIcon } from "lucide-react";
import { useState } from "react";

import { steps } from "./etapas";

const id = "nota-4821";

export default function InvoiceSendingToast() {
  const [sending, setSending] = useState(false);

  // Um toast só, com o mesmo \`id\`: cada etapa o troca, e o sucesso fecha a série.
  function send(step = 0) {
    if (step === steps.length) {
      toast.success("Nota 000.481 emitida", {
        id,
        description: "Autorizada e enviada ao cliente.",
      });
      setSending(false);
      return;
    }
    toast.loading("Emitindo a nota do pedido #4821", {
      id,
      description: (
        <Progress label={steps[step]} value={step} max={steps.length} size="sm" className="mt-2" />
      ),
    });
    setTimeout(() => send(step + 1), 900);
  }

  return (
    <Button
      variant="flat"
      color="primary"
      prependIcon={<ReceiptTextIcon aria-hidden />}
      loading={sending}
      onClick={() => {
        setSending(true);
        send();
      }}
    >
      Emitir nota
    </Button>
  );
}
`,l=`export const steps = [
  "Assinando a nota",
  "Enviando à Sefaz",
  "Aguardando a autorização",
  "Enviando ao cliente",
];
`,u=`export interface Order {
  id: string;
  customer: string;
}

export const openOrders: Order[] = [
  { id: "4821", customer: "Mercado Bom Preço" },
  { id: "4820", customer: "Padaria Trigo Fino" },
  { id: "4819", customer: "Café Serra Azul" },
];
`,d=`import { Button, toast } from "@geminexus/reactify";
import { DownloadIcon, FileBarChartIcon } from "lucide-react";

// O servidor de mentira do exemplo: responde em 2 s, com o total ou com falha.
function exportCustomers(fail: boolean) {
  return new Promise<number>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("timeout")) : resolve(128)), 2000),
  );
}

export default function PromiseToast() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        prependIcon={<DownloadIcon aria-hidden />}
        onClick={() =>
          void toast.promise(exportCustomers(false), {
            loading: "Exportando clientes",
            success: (total) => \`\${total} clientes exportados\`,
            error: "Não deu para exportar os clientes",
          })
        }
      >
        Exportar clientes
      </Button>
      <Button
        prependIcon={<FileBarChartIcon aria-hidden />}
        onClick={() =>
          // A promessa devolvida rejeita junto: o \`catch\` fica com o app.
          toast
            .promise(exportCustomers(true), {
              loading: "Gerando relatório de vendas",
              success: "Relatório pronto",
              error: "O relatório demorou demais. Tente de novo em instantes.",
            })
            .catch(() => {})
        }
      >
        Gerar relatório (falha)
      </Button>
    </div>
  );
}
`,f=`import { Button, toast } from "@geminexus/reactify";

export default function ToastTones() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast("Pedido arquivado")}>Neutro</Button>
      <Button onClick={() => toast.success("Fatura #1093 emitida")}>Sucesso</Button>
      <Button onClick={() => toast.info("Entrega remarcada para sexta-feira")}>Informação</Button>
      <Button
        onClick={() =>
          toast.warning("Estoque baixo", {
            description: "Restam 3 unidades da cadeira ergonômica.",
          })
        }
      >
        Aviso
      </Button>
      <Button
        onClick={() =>
          toast.error("Não deu para salvar o pedido", {
            description: "A conexão caiu. Tente de novo.",
          })
        }
      >
        Erro
      </Button>
    </div>
  );
}
`,p=i(),m=()=>{},h={"top-left":`items-start justify-start`,"top-center":`items-start justify-center`,"top-right":`items-start justify-end`,"bottom-left":`items-end justify-start`,"bottom-center":`items-end justify-center`,"bottom-right":`items-end justify-end`};function g({position:e}){return(0,p.jsx)(`div`,{inert:!0,className:`flex h-56 w-72 max-w-full rounded-lg border border-border bg-background p-3 ${h[e]}`,children:(0,p.jsx)(`div`,{className:`w-56 max-w-full`,children:(0,p.jsx)(t,{tone:`neutral`,title:`Pedido #4821 arquivado`,action:{label:`Desfazer`,onSelect:m},onDismiss:m})})})}var _=r({name:`Toaster`,slug:`toaster`,category:`feedback`,summary:"O host dos avisos passageiros: o `KitProvider` já o monta, e o app chama `toast()` de qualquer lugar.",thumbnail:(0,p.jsxs)(`div`,{className:`flex w-80 flex-col gap-2`,children:[(0,p.jsx)(t,{tone:`neutral`,title:`Pedido #4821 arquivado`,action:{label:`Desfazer`,onSelect:m},onDismiss:m}),(0,p.jsx)(t,{tone:`success`,title:`Fatura #1093 emitida`,onDismiss:m})]}),thumbnailScale:.7,usage:{component:g,controls:[{prop:`position`,kind:`segment`,options:[`top-left`,`top-center`,`top-right`,`bottom-left`,`bottom-center`,`bottom-right`]}]},api:[`Toaster`],anatomy:{parts:e,labels:{icon:`Ícone do tom`,title:`Título`,description:`Descrição`,action:`Ação`,close:`Dispensar (X)`},render:e=>(0,p.jsx)(`div`,{className:`w-80`,children:(0,p.jsx)(t,{tone:`success`,title:`Fatura #1093 emitida`,description:`Enviada ao cliente por e-mail.`,action:{label:`Ver fatura`,onSelect:m},classNames:e,onDismiss:m})})},guide:{props:[{title:`Tons`,text:"`toast()` é o aviso neutro, sem ícone; `toast.success`, `toast.info`, `toast.warning` e `toast.error` trazem o ícone do tom. O segundo argumento leva a `description`, abaixo do título.",example:n(`toaster-tons`,{"tons.tsx":f})},{title:`Ação desfazível`,text:"`action` é uma `ActionConfig`: clicar roda o `onSelect` e dispensa o toast. Com ação, o toast fica ao menos 8 s, para dar tempo de ler e clicar. Arquive um pedido e desfaça.",example:n(`toaster-arquivar-com-desfazer`,{"arquivar-com-desfazer.tsx":o,"pedidos.ts":u})},{title:`Promessa`,text:"`toast.promise` acompanha uma promessa num toast só: carregando, depois sucesso ou erro, que podem ler o resultado. Devolve a mesma promessa, e a falha fica com o app (`.catch`).",example:n(`toaster-promessa`,{"promessa.tsx":d})},{title:`Duração e dispensável`,text:"O toast fica 4 s (o `duration` do `Toaster`); o `duration` da chamada vence, e `Infinity` fica até dispensar. `dismissible: false` tira o X e o gesto de arrastar.",example:n(`toaster-duracao`,{"duracao.tsx":s})}],events:[{title:`onClose`,text:'Chamado uma vez, quando o toast sai, com o motivo: `"action"`, `"dismiss"` ou `"timeout"`. Aqui, o cancelamento só vale quando o toast sai sem o Desfazer.',example:n(`toaster-ao-fechar`,{"ao-fechar.tsx":a})}],examples:[{title:`Envio de nota com progresso`,text:"`toast.loading` fica na tela até um toast de mesmo `id` o trocar: cada etapa troca a descrição, com o **Progress**, e o `toast.success` de mesmo `id` fecha a série.",example:n(`toaster-envio-de-nota`,{"envio-de-nota.tsx":c,"etapas.ts":l})}]},a11y:{keys:[{keys:[`Tab`],action:`Chega à ação e ao X do toast.`},{keys:[`Enter`,`Espaço`],action:`Na ação, roda e dispensa; no X, dispensa.`}],notes:[`Cada tom tem ícone e texto (o neutro, só texto): a cor nunca é a única pista.`,"O X fica visível, além do gesto de arrastar para o lado; `dismissible: false` tira os dois.","No `toast.custom`, o conteúdo é anunciado inteiro; com `title` (texto), só o título é anunciado e o conteúdo segue alcançável pelo Tab.","Abaixo de 600px, o toast ocupa a largura da tela (menos a margem), e só vale o lado de cima ou de baixo de `position`.",'`position` aceita um valor por breakpoint (`{ base: "bottom-center", md: "top-right" }`). O `offset` conta a partir da borda livre: o kit soma a app bar, a `BottomNav` e a área segura, então o toast nunca fica sob elas.']},agent:{usage:!1,extras:[{name:`toast`,text:"Aviso passageiro de qualquer ponto do app: `toast()`, `toast.success`, `toast.error` e `toast.promise`, sem montar nada (o `KitProvider` já monta o host). `toast.custom(({ id, close }) => <MeuCartao />, opções)` desenha o cartão inteiro do app e mantém o motor do kit (posição, tempo, pilha, arrasto, anúncio, `onClose`; o mesmo `id` substitui); `title` em texto é o que o leitor de tela anuncia.",usage:`toast.success("Pedido #4821 salvo", { description: "O cliente recebe o e-mail em instantes." })`}]},related:[`Alert`,`Progress`],whenToUse:'Use para confirmar o que acabou de acontecer ("Pedido salvo") ou avisar uma falha que não bloqueia a tela.\n\n- O `KitProvider` da raiz já monta o host: mude o canto por `toaster={{ position: "top-center" }}` nele. Monte um `<Toaster />` só com `toaster={false}` no provider, ou fora dele.\n- Para um aviso que precisa continuar visível, use o **Alert**.\n- Para uma decisão que exige resposta, use o `confirm()`.'});export{_ as default};