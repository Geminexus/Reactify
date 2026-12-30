import{n as e,t}from"./action-bar-Ds_p40i8.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{n as i,t as a}from"./acoes-hzj_sw__.js";import{Nn as o}from"./base-ui-DhyQ_J3G.js";var s=`import { ActionBar } from "@geminexus/reactify";
import { FileSpreadsheetIcon, SendIcon } from "lucide-react";

// O servidor de mentira: responde em 1,2 s.
const esperar = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

async function exportarPedidos() {
  await esperar();
}

async function faturarPedidos() {
  await esperar();
  // O erro traz o detalhe do servidor (\`detail\`): é ele que vai ao aviso.
  throw Object.assign(new Error("Request failed with status code 409"), {
    detail: "O pedido PED-1042 já foi faturado.",
  });
}

export default function AcoesDosPedidos() {
  return (
    // Nenhum \`useState\`: a promessa do \`onSelect\` põe a ação em andamento.
    <ActionBar
      variant="bar"
      overflowBelow={false}
      primaryAction={{
        id: "faturar",
        label: "Faturar pedidos",
        icon: <SendIcon aria-hidden />,
        onSelect: faturarPedidos,
      }}
      actions={[
        {
          id: "exportar",
          label: "Exportar CSV",
          icon: <FileSpreadsheetIcon aria-hidden />,
          onSelect: exportarPedidos,
          successMessage: "Exportação pronta",
        },
      ]}
    >
      3 pedidos marcados
    </ActionBar>
  );
}
`,c=`import { toast, type ActionConfig } from "@geminexus/reactify";
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  PencilIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react";

export const enviarFatura: ActionConfig = {
  id: "enviar",
  label: "Enviar fatura",
  icon: <SendIcon aria-hidden />,
  onSelect: () => toast.success("Fatura 2026-0412 enviada ao cliente"),
};

export const acoesDaFatura: ActionConfig[] = [
  {
    id: "editar",
    label: "Editar",
    icon: <PencilIcon aria-hidden />,
    onSelect: () => toast("Editando a fatura"),
  },
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    onSelect: () => toast("Cópia criada como rascunho"),
  },
  {
    id: "baixar",
    label: "Baixar PDF",
    icon: <DownloadIcon aria-hidden />,
    onSelect: () => toast("Baixando o PDF"),
  },
  {
    id: "arquivar",
    label: "Arquivar",
    icon: <ArchiveIcon aria-hidden />,
    onSelect: () => toast("Fatura arquivada"),
  },
  {
    id: "excluir",
    label: "Excluir fatura",
    icon: <Trash2Icon aria-hidden />,
    destructive: true,
    confirm: {
      title: "Excluir a fatura 2026-0412?",
      description: "O boleto enviado ao cliente deixa de valer. Não dá para desfazer.",
    },
    onSelect: () => toast.success("Fatura 2026-0412 excluída"),
  },
];
`,l=`export interface Fatura {
  numero: string;
  cliente: string;
  /** Em reais; a tela formata com o \`useFormat\` do kit. */
  valor: number;
}

export const faturasEmAberto: Fatura[] = [
  { numero: "2026-0411", cliente: "Padaria Estrela", valor: 312 },
  { numero: "2026-0412", cliente: "Farmácia Vida Nova", valor: 2075.4 },
  { numero: "2026-0413", cliente: "Empório Serra", valor: 864.15 },
  { numero: "2026-0414", cliente: "Mercado Bom Preço", valor: 1490 },
  { numero: "2026-0415", cliente: "Hortifruti da Praça", valor: 238.6 },
];
`,u=`import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PrinterIcon, SendIcon, XCircleIcon } from "lucide-react";

export const enviarFaturaDoPedido: ActionConfig = {
  id: "enviar",
  label: "Enviar fatura",
  icon: <SendIcon aria-hidden />,
  onSelect: () => toast.success("Fatura do pedido 10482 enviada ao cliente"),
};

export const acoesDoPedido: ActionConfig[] = [
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    // Sem \`priority\`: é a primeira a ir para "Mais ações".
    onSelect: () => toast("Pedido 10482 duplicado como rascunho"),
  },
  {
    id: "imprimir",
    label: "Imprimir",
    icon: <PrinterIcon aria-hidden />,
    // A expedição imprime toda hora: nunca recolhe.
    overflow: "never",
    onSelect: () => toast("Enviando o pedido 10482 para a impressora"),
  },
  {
    id: "exportar",
    label: "Exportar",
    icon: <DownloadIcon aria-hidden />,
    // Prioridade 1: entre as que recolhem, é a última a sair.
    priority: 1,
    onSelect: () => toast("Exportando o pedido 10482 em CSV"),
  },
  {
    id: "cancelar",
    label: "Cancelar pedido",
    icon: <XCircleIcon aria-hidden />,
    // A destrutiva vai sempre para o fim de "Mais ações".
    destructive: true,
    confirm: {
      title: "Cancelar o pedido 10482?",
      description: "O cliente recebe o aviso de cancelamento e o estoque volta.",
    },
    onSelect: () => toast.success("Pedido 10482 cancelado"),
  },
];
`,d=`import { ActionBar, Button, TextField, toast } from "@geminexus/reactify";
import { PlusIcon, UploadIcon } from "lucide-react";
import { useState } from "react";

export default function NovoClienteNoDialogo() {
  const [salvando, setSalvando] = useState(false);
  return (
    <ActionBar
      primaryAction={{
        id: "novo",
        label: "Novo cliente",
        icon: <PlusIcon aria-hidden />,
        // A ação abre o diálogo do kit: sem \`open\` nem \`useState\` de aberto no app.
        // As props seguem o estado do app depois de aberto (o \`loading\` do envio).
        dialog: {
          title: "Novo cliente",
          description: "O cliente entra na carteira da loja Centro.",
          loading: salvando,
          onSubmit: (_event, { close }) => {
            setSalvando(true);
            setTimeout(() => {
              setSalvando(false);
              close();
              toast.success("Cliente criado");
            }, 1200);
          },
          children: (
            <div className="flex flex-col gap-4">
              <TextField label="Nome" name="nome" required />
              <TextField label="E-mail" name="email" />
            </div>
          ),
          actions: ({ close }) => (
            <>
              <Button variant="text" color="neutral" onClick={close} disabled={salvando}>
                Cancelar
              </Button>
              <Button type="submit" variant="flat" color="primary" loading={salvando}>
                Criar cliente
              </Button>
            </>
          ),
        },
      }}
      actions={[
        {
          id: "importar",
          label: "Importar planilha",
          icon: <UploadIcon aria-hidden />,
          // No menu "Mais ações", o diálogo abre depois de o menu fechar.
          overflow: "always",
          dialog: {
            title: "Importar planilha",
            description: "Envie um CSV com nome e e-mail, um cliente por linha.",
            children: <p className="text-ui">Até 500 clientes por arquivo.</p>,
            actions: ({ close }) => (
              <Button variant="flat" color="primary" onClick={close}>
                Entendi
              </Button>
            ),
          },
        },
      ]}
      overflowBelow={false}
    >
      Clientes
    </ActionBar>
  );
}
`,f=`import { ActionBar, toast } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";
import { useState } from "react";

export default function EmitirNotas() {
  const [emitindo, setEmitindo] = useState(false);
  return (
    <div className="flex w-full flex-col gap-6">
      {/* Sem cliente com CNPJ, a primária explica o porquê. */}
      <ActionBar
        primaryAction={{
          id: "emitir",
          label: "Emitir notas",
          icon: <SendIcon aria-hidden />,
          disabled: "Cadastre o CNPJ do cliente para emitir.",
          onSelect: () => {},
        }}
        actions={[
          {
            id: "baixar",
            label: "Baixar rascunho",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => toast("Baixando o rascunho"),
          },
        ]}
        overflowBelow={false}
      >
        Pedido PED-1044
      </ActionBar>
      {/* Em andamento: a primária fica bloqueada, com o indicador. */}
      <ActionBar
        primaryAction={{
          id: "emitir",
          label: "Emitir notas",
          icon: <SendIcon aria-hidden />,
          loading: emitindo,
          onSelect: () => {
            setEmitindo(true);
            setTimeout(() => {
              setEmitindo(false);
              toast.success("3 notas emitidas");
            }, 1500);
          },
        }}
        overflowBelow={false}
      >
        Pedido PED-1042
      </ActionBar>
    </div>
  );
}
`,p=`import { ActionBar } from "@geminexus/reactify";

import { acoesDoPedido, enviarFaturaDoPedido } from "./pedido";

// A mesma barra em quatro larguras máximas: cada uma recolhe só o que não
// cabe. Numa tela mais estreita que o painel, ele fica com a largura dela.
const larguras = [
  { rotulo: "Painel de até 720 px", classe: "max-w-[720px]" },
  { rotulo: "Painel de até 480 px", classe: "max-w-[480px]" },
  { rotulo: "Painel de até 400 px", classe: "max-w-[400px]" },
  { rotulo: "Painel de até 320 px", classe: "max-w-[320px]" },
];

export default function PrioridadeDoPedido() {
  return (
    <div className="flex w-full flex-col gap-5">
      {larguras.map(({ rotulo, classe }) => (
        <section
          key={rotulo}
          aria-label={rotulo}
          className={\`flex w-full flex-col gap-2 \${classe}\`}
        >
          <p className="text-meta text-muted-foreground">{rotulo}</p>
          <ActionBar variant="bar" primaryAction={enviarFaturaDoPedido} actions={acoesDoPedido}>
            PED-1044
          </ActionBar>
        </section>
      ))}
    </div>
  );
}
`,m=`import { ActionBar } from "@geminexus/reactify";

import { acoesDaFatura, enviarFatura } from "./acoes";

export default function CabecalhoDaFatura() {
  return (
    // A barra mede a própria largura: estreita, só a primária fica à vista e
    // o resto vai para "Mais ações". A destrutiva vai sempre para o menu.
    <ActionBar
      variant="bar"
      className="w-full"
      aria-label="Ações da fatura"
      primaryAction={enviarFatura}
      actions={acoesDaFatura}
      overflowBelow={480}
    >
      Fatura 2026-0412 · Farmácia Vida Nova
    </ActionBar>
  );
}
`,h=`import { ActionBar, CheckboxField, toast, TruncatedText, useFormat } from "@geminexus/reactify";
import { CheckCheckIcon, DownloadIcon, MailIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { faturasEmAberto } from "./faturas";

export default function CobrancaEmLote() {
  const [marcadas, setMarcadas] = useState<string[]>(["2026-0411", "2026-0413"]);
  const { formatNumber, formatCount } = useFormat();
  const total = faturasEmAberto
    .filter((fatura) => marcadas.includes(fatura.numero))
    .reduce((soma, fatura) => soma + fatura.valor, 0);
  const quantas = formatCount(marcadas.length);
  const nenhuma = marcadas.length === 0 ? "Marque ao menos uma fatura." : false;
  return (
    <div className="flex w-full flex-col gap-3">
      {/* O início diz o que a ação vai alcançar; as ações agem sobre a seleção. */}
      <ActionBar
        variant="bar"
        aria-label="Ações das faturas marcadas"
        primaryAction={{
          id: "cobrar",
          label: "Enviar cobrança",
          icon: <MailIcon aria-hidden />,
          disabled: nenhuma,
          onSelect: () => toast.success(\`Cobrança enviada para \${quantas} clientes\`),
        }}
        actions={[
          {
            id: "pagas",
            label: "Marcar como pagas",
            icon: <CheckCheckIcon aria-hidden />,
            disabled: nenhuma,
            onSelect: () => toast.success(\`\${quantas} faturas marcadas como pagas\`),
          },
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            disabled: nenhuma,
            onSelect: () => toast("Exportando a planilha"),
          },
          {
            id: "excluir",
            label: "Excluir faturas",
            icon: <Trash2Icon aria-hidden />,
            destructive: true,
            disabled: nenhuma,
            confirm: {
              title: \`Excluir \${quantas} faturas?\`,
              description: "Os boletos enviados deixam de valer. Não dá para desfazer.",
            },
            onSelect: () => {
              toast.success(\`\${quantas} faturas excluídas\`);
              setMarcadas([]);
            },
          },
        ]}
      >
        <TruncatedText
          className="tabular-nums"
          text={
            marcadas.length === 0
              ? "Nenhuma fatura marcada"
              : \`\${quantas} marcadas · \${formatNumber("currency", total)}\`
          }
        />
      </ActionBar>
      <CheckboxField
        label="Faturas em aberto"
        options={faturasEmAberto.map((fatura) => ({
          value: fatura.numero,
          label: \`\${fatura.numero} · \${fatura.cliente}\`,
          description: formatNumber("currency", fatura.valor),
        }))}
        value={marcadas}
        onChange={setMarcadas}
      />
    </div>
  );
}
`,g=`import { ActionBar } from "@geminexus/reactify";

import { acoesDaFatura, enviarFatura } from "./acoes";

export default function Superficies() {
  return (
    <div className="flex w-full flex-col gap-6">
      {/* \`plain\`: solta, no cabeçalho de uma página ou no rodapé de um painel. */}
      <ActionBar primaryAction={enviarFatura} actions={acoesDaFatura.slice(0, 2)}>
        Fatura 2026-0412
      </ActionBar>
      {/* \`bar\`: barra de ferramentas com fundo, fio e raio, sobre a lista que comanda. */}
      <ActionBar variant="bar" primaryAction={enviarFatura} actions={acoesDaFatura.slice(0, 2)}>
        Fatura 2026-0412
      </ActionBar>
    </div>
  );
}
`,_=o();function v(e){return(0,_.jsx)(t,{...e,primaryAction:i,actions:a,className:`w-full max-w-2xl`})}var y=r({name:`ActionBar`,slug:`action-bar`,category:`contencao`,summary:`As ações de uma página, de um painel ou de uma seleção: a principal sempre à vista e o resto recolhido em “Mais ações” quando falta largura.`,thumbnail:(0,_.jsx)(`div`,{className:`w-[30rem]`,children:(0,_.jsx)(t,{variant:`bar`,primaryAction:i,actions:a.slice(0,2),overflowBelow:!1,children:`2 faturas marcadas`})}),thumbnailScale:.5,usage:{component:v,children:`Fatura 2026-0412`,codeProps:{primaryAction:`enviarFatura`,actions:`acoesDaFatura`},controls:[{prop:`variant`,kind:`segment`,options:[`plain`,`bar`],initial:`plain`}]},api:[`ActionBar`],anatomy:{parts:e,labels:{start:"Início (o `children`)",action:`Ação secundária`,primary:`Ação principal`},render:e=>(0,_.jsx)(`div`,{className:`w-[34rem] max-w-full`,children:(0,_.jsx)(t,{variant:`bar`,primaryAction:i,actions:a.slice(0,2),overflowBelow:!1,classNames:e,children:`Fatura 2026-0412`})})},guide:{props:[{title:`Superfície`,text:'O padrão é `"plain"`, solta, no cabeçalho da página ou no rodapé de um painel. `bar` é a barra de ferramentas, com fundo de folha, fio e raio, sobre a lista ou o editor que ela comanda.',example:n(`action-bar-superficie`,{"superficie.tsx":g,"acoes.tsx":c},`wide`)},{title:`Recolher em “Mais ações”`,text:"A barra mede a própria largura menos o início. Sem lugar para tudo, as ações vão para “Mais ações” uma a uma, de trás para frente; abaixo de `overflowBelow` (em px), só a primária fica à vista. A destrutiva nunca fica ao lado da primária: vai sempre para o fim do menu, e confirma antes. Veja no Celular.",example:n(`action-bar-recolher`,{"recolher.tsx":m,"acoes.tsx":c},`wide`)},{title:`Prioridade ao recolher`,text:'Cada `ActionConfig` diz como recolhe: sem `priority`, sai primeiro; com `priority`, `1` é a que fica por mais tempo; `overflow: "never"` deixa a ação sempre à vista e `"always"`, sempre no menu. O menu guarda a ordem de `actions`. O `data-overflow` da barra diz o estado (`none`, `partial` ou `collapsed`) para o CSS e os testes.',example:n(`action-bar-prioridade`,{"prioridade.tsx":p,"pedido.tsx":u},`wide`)},{title:`Motivo e carregando`,text:"Toda ação é uma `ActionConfig`: com texto em `disabled`, a primária diz por que está bloqueada; com `loading`, fica desabilitada com o indicador. Num contêiner do tamanho do conteúdo, `overflowBelow={false}` desliga o recolher. `slotProps` troca o estilo dos botões (`primaryButton`, `button`) e do “Mais ações” (`overflowMenu`); `itemProps` põe eventos e `data-*` no elemento de cada ação.",example:n(`action-bar-primaria-com-estado`,{"primaria-com-estado.tsx":f},`wide`)},{title:`Ação assíncrona`,text:"O `onSelect` que devolve uma promessa põe a ação em andamento sozinha, sem `useState` no app: fica desabilitada, com o indicador, até a promessa terminar (na barra e em “Mais ações”). No fim bom, o `successMessage` vira aviso. Se a promessa rejeitar, o kit avisa o erro: o `errorMessage` da ação, senão o detalhe que o erro traz (`detail` ou `problem.detail`), senão o texto genérico; nunca a `message` crua. Quem trata a falha no próprio `onSelect` (com `catch`) não recebe aviso. Exporte e depois fature.",example:n(`action-bar-acao-assincrona`,{"acao-assincrona.tsx":s},`wide`)},{title:`Abrir um diálogo`,text:"Com `dialog` (as props do `Dialog`), a ação abre o diálogo do kit, sem `open` nem `useState` de aberto no app. O diálogo fica na barra: lê as props atuais da ação (o `loading` do envio) e o contexto do app. O corpo e as `actions` em função recebem `{ close }`. Crie um cliente.",example:n(`action-bar-novo-cliente-no-dialogo`,{"novo-cliente-no-dialogo.tsx":d})}],examples:[{title:`Seleção em massa`,text:"O início diz quantas faturas a ação alcança e o total; sem marca, cada ação diz o motivo. Excluir confirma antes e limpa a seleção. Na `DataTable`, a mesma barra vem pronta com `selection.bulkActions`.",example:n(`action-bar-selecao-em-massa`,{"selecao-em-massa.tsx":h,"faturas.ts":l},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Passa por cada ação à vista, na ordem da barra.`},{keys:[`Enter`,`Espaço`],action:`Dispara a ação ou abre “Mais ações”.`}],notes:["Com `aria-label`, a barra é um `group` com esse nome: use-o quando há mais de uma barra na tela.",`A ação com motivo segue focável, e o motivo vira a descrição acessível.`,`O texto do início que não cabe corta com o texto inteiro num tooltip, no mouse e no foco.`,`Abaixo de 640px de tela, os botões têm 44px de altura (alvo de toque).`]},related:[`Button`,`ActionMenu`,`DataTable`],whenToUse:`Use no cabeçalho de um registro, sobre uma lista ou num rodapé de painel, com uma ação principal e algumas secundárias.

- No envio de um formulário, use os **Button** do próprio formulário.
- Na linha de uma tabela ou lista, use só o **ActionMenu**, que ocupa menos.`});export{y as default};