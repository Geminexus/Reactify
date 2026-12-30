import{n as e,t}from"./button-CXMxEZHT.js";import{bt as n,yt as r}from"./i18n-By0H2G2G.js";import{t as i}from"./printer-BNYrezyu.js";import{r as a,t as o}from"./define-C6gg7Qwt.js";import{Nn as s}from"./base-ui-DhyQ_J3G.js";var c=`import { ActionMenu, Button, Card, Chip, Stack, toast, useFormat } from "@geminexus/reactify";
import { CheckIcon, CopyIcon, PrinterIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { pedido } from "./pedido";

export default function AcoesDoPedido() {
  const [aprovado, setAprovado] = useState(false);
  const { formatNumber } = useFormat();
  return (
    // O cartão é o contêiner dos breakpoints: o \`md\` de dentro segue a
    // largura dele; o \`mobile\` é o aparelho e segue sempre a tela.
    <Card breakpointsOf="container" className="w-full">
      <Stack
        direction={{ base: "vertical", md: "horizontal" }}
        align={{ base: "stretch", md: "center" }}
      >
        <div className="min-w-0 flex-1">
          <p className="m-0 flex flex-wrap items-center gap-2 font-semibold">
            Pedido <code className="font-mono">{pedido.codigo}</code>
            <Chip variant="tonal" color={aprovado ? "success" : "warning"} density="compact">
              {aprovado ? "Aprovado" : pedido.status}
            </Chip>
          </p>
          <p className="m-0 text-meta text-muted-foreground">
            {pedido.cliente} · {pedido.itens} itens ·{" "}
            <span className="tabular-nums">{formatNumber("currency", pedido.total)}</span>
          </p>
        </div>
        <Stack direction="horizontal" gap="sm" align="center">
          {/* No celular, só o ícone; o \`aria-label\` segue como nome. */}
          <Button
            size={{ mobile: "icon" }}
            aria-label="Imprimir pedido"
            prependIcon={<PrinterIcon aria-hidden />}
          >
            Imprimir
          </Button>
          <Button
            variant="flat"
            color="primary"
            prependIcon={<CheckIcon aria-hidden />}
            disabled={aprovado ? "O pedido já foi aprovado." : false}
            onClick={() => {
              setAprovado(true);
              toast.success(\`Pedido \${pedido.codigo} aprovado\`);
            }}
          >
            Aprovar
          </Button>
          <ActionMenu
            label={\`Mais ações do pedido \${pedido.codigo}\`}
            actions={[
              {
                id: "duplicar",
                label: "Duplicar pedido",
                icon: <CopyIcon aria-hidden />,
                onSelect: () => toast("Cópia criada como rascunho"),
              },
              {
                id: "excluir",
                label: "Excluir pedido",
                icon: <Trash2Icon aria-hidden />,
                destructive: true,
                confirm: {
                  title: \`Excluir o pedido \${pedido.codigo}?\`,
                  description: \`Os \${pedido.itens} itens voltam ao estoque. Não dá para desfazer.\`,
                },
                onSelect: () => toast.success(\`Pedido \${pedido.codigo} excluído\`),
              },
            ]}
          />
        </Stack>
      </Stack>
    </Card>
  );
}
`,l=`import { Button } from "@geminexus/reactify";
import { BanIcon, CheckIcon, TruckIcon } from "lucide-react";

export default function ConferenciaDaEntrega() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Entrega 8812 · Rota Centro</p>
        <p className="m-0 text-meta text-muted-foreground">
          Padaria Estrela · 14 volumes · saída às 9h40
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="flat" color="success" prependIcon={<CheckIcon aria-hidden />}>
          Confirmar entrega
        </Button>
        <Button color="primary" prependIcon={<TruckIcon aria-hidden />}>
          Reagendar
        </Button>
        <Button variant="text" color="destructive" prependIcon={<BanIcon aria-hidden />}>
          Recusar
        </Button>
      </div>
    </div>
  );
}
`,u=`import { Button } from "@geminexus/reactify";
import { PackageIcon, ReceiptTextIcon } from "lucide-react";

export default function ReservaDeEstoque() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="flat"
        color="primary"
        prependIcon={<PackageIcon aria-hidden />}
        disabled="Sem estoque no depósito. Chega na sexta, dia 12."
      >
        Reservar produto
      </Button>
      <Button
        prependIcon={<ReceiptTextIcon aria-hidden />}
        disabled="Selecione ao menos um pedido na lista."
      >
        Emitir 0 faturas
      </Button>
    </div>
  );
}
`,d=`import { Button, confirm, toast, useFormat } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

export default function ExcluirFatura() {
  const [excluida, setExcluida] = useState(false);
  const { formatNumber, formatDate } = useFormat();

  async function excluir() {
    const confirmado = await confirm({
      title: "Excluir a fatura 2026-0412?",
      description: "O boleto enviado ao cliente deixa de valer. Não dá para desfazer.",
      confirmLabel: "Excluir fatura",
      destructive: true,
    });
    if (!confirmado) return;
    setExcluida(true);
    toast.success("Fatura 2026-0412 excluída");
  }

  if (excluida) {
    return <p className="m-0 text-muted-foreground">A fatura 2026-0412 foi excluída.</p>;
  }
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Fatura 2026-0412</p>
        <p className="m-0 text-meta text-muted-foreground">
          Farmácia Vida Nova ·{" "}
          <span className="tabular-nums">{formatNumber("currency", 2075.4)}</span> · vence em{" "}
          {formatDate(new Date(2026, 11, 12), "date")}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
        <Button variant="text">Reenviar boleto</Button>
        <Button
          variant="flat"
          color="destructive"
          prependIcon={<Trash2Icon aria-hidden />}
          onClick={excluir}
        >
          Excluir fatura
        </Button>
      </div>
    </div>
  );
}
`,f=`import { Button } from "@geminexus/reactify";
import { HeartIcon } from "lucide-react";

export default function FavoritarProduto() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-lg border border-border bg-card px-4 py-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Cafeteira italiana, 6 xícaras</p>
        <p className="m-0 text-meta text-muted-foreground">14 unidades no estoque</p>
      </div>
      {/* #region favoritar */}
      <Button
        size="icon"
        variant="text"
        color="primary"
        aria-label="Favoritar produto"
        defaultPressed={false}
        pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}
        feedback={{ haptic: "tap", animation: "pop" }}
        slots={{
          // Um anel que se expande uma vez a cada vez que o produto vira favorito.
          feedbackEffect: ({ reducedMotion, done }) =>
            reducedMotion ? null : (
              <span
                onAnimationEnd={done}
                className="absolute inset-1 animate-ping rounded-full border-2 border-current [animation-iteration-count:1]"
              />
            ),
        }}
      >
        <HeartIcon aria-hidden />
      </Button>
      {/* #endregion */}
    </div>
  );
}
`,p=`import { Button } from "@geminexus/reactify";
import { PrinterIcon, TagIcon } from "lucide-react";
import { useState } from "react";

// O servidor de mentira do exemplo: gera a etiqueta em pouco mais de um segundo.
const gerarNoServidor = () => new Promise((resolve) => setTimeout(resolve, 1200));

export default function GerarEtiqueta() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [gerada, setGerada] = useState(false);

  async function gerar() {
    setLoading(true);
    await gerarNoServidor();
    setLoading(false);
    setSuccess(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="flat"
        color="primary"
        prependIcon={<TagIcon aria-hidden />}
        loading={loading}
        success={success}
        successLabel="Gerada"
        onClick={gerar}
        onSuccessEnd={() => {
          setSuccess(false);
          setGerada(true);
        }}
      >
        Gerar etiqueta
      </Button>
      {gerada && (
        <Button variant="text" prependIcon={<PrinterIcon aria-hidden />}>
          Imprimir a etiqueta do pedido 4F2A9C
        </Button>
      )}
    </div>
  );
}
`,m=`import { Button } from "@geminexus/reactify";
import { DownloadIcon, ExternalLinkIcon } from "lucide-react";

export default function LinksDaEntrega() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        href="https://rastreio.example.com/BR123456789"
        target="_blank"
        appendIcon={<ExternalLinkIcon aria-hidden />}
      >
        Rastrear a entrega
      </Button>
      <Button
        variant="text"
        href="https://notas.example.com/4F2A9C.pdf"
        target="_blank"
        prependIcon={<DownloadIcon aria-hidden />}
      >
        Baixar a nota fiscal
      </Button>
    </div>
  );
}
`,h=`export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Em reais; a tela formata com o \`useFormat\` do kit. */
  total: number;
  status: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  status: "Aguardando aprovação",
};
`,g=`import { Button, Stack } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

export default function ConfirmarColeta() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Coleta do pedido 4F2B11</p>
        <p className="m-0 text-meta text-muted-foreground">
          Padaria Estrela · 3 volumes · retirada até 17h
        </p>
      </div>
      {/* No celular, cada botão ocupa a linha toda; \`flex-wrap-reverse\` sobe a linha da principal.
          A ordem do DOM e do Tab segue a da mesa: a secundária, depois a principal. */}
      <Stack
        direction="horizontal"
        justify="end"
        gap="sm"
        className="flex-wrap-reverse border-t border-border pt-4"
      >
        <Button block={{ mobile: true }}>Reagendar</Button>
        <Button
          block={{ mobile: true }}
          variant="flat"
          color="primary"
          prependIcon={<TruckIcon aria-hidden />}
        >
          Confirmar coleta
        </Button>
      </Stack>
    </div>
  );
}
`,_=`import { Button } from "@geminexus/reactify";
import { SaveIcon, SendIcon } from "lucide-react";
import { useState } from "react";

// O servidor de mentira do exemplo: responde em pouco mais de um segundo.
const salvarNoServidor = () => new Promise((resolve) => setTimeout(resolve, 1200));

function useSalvar() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  return {
    loading,
    success,
    // O sucesso some sozinho; desligá-lo deixa o próximo clique mostrar de novo.
    onSuccessEnd: () => setSuccess(false),
    onClick: async () => {
      setLoading(true);
      await salvarNoServidor();
      setLoading(false);
      setSuccess(true);
    },
  };
}

export default function SalvarProduto() {
  const salvar = useSalvar();
  const publicar = useSalvar();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<SaveIcon aria-hidden />} {...salvar}>
        Salvar produto
      </Button>
      <Button prependIcon={<SendIcon aria-hidden />} successLabel="Publicado" {...publicar}>
        Publicar no catálogo
      </Button>
    </div>
  );
}
`,v=`import { Button } from "@geminexus/reactify";
import { PencilIcon, PrinterIcon, RefreshCwIcon } from "lucide-react";

export default function BarraDaTarefa() {
  return (
    <div className="flex w-full max-w-md items-center gap-2 rounded-lg border border-border bg-card px-4 py-2">
      <p className="m-0 min-w-0 flex-1 font-semibold">Conferir o estoque do depósito 2</p>
      <Button variant="text" size="icon" aria-label="Editar a tarefa">
        <PencilIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Imprimir a tarefa">
        <PrinterIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Atualizar a tarefa">
        <RefreshCwIcon aria-hidden />
      </Button>
    </div>
  );
}
`,y=`import { Button, Stack } from "@geminexus/reactify";
import { ArrowRightIcon } from "lucide-react";

export default function Sizes() {
  return (
    <Stack gap="lg" align="start">
      {/* #region tamanhos */}
      <Stack direction="horizontal" gap="sm" align="center">
        <Button variant="flat" color="primary" size="sm">
          Filtrar
        </Button>
        <Button variant="flat" color="primary">
          Salvar pedido
        </Button>
        <Button variant="flat" color="primary" size="lg">
          Criar o primeiro pedido
        </Button>
        <Button
          variant="flat"
          color="primary"
          size="xl"
          appendIcon={<ArrowRightIcon aria-hidden />}
        >
          Começar grátis
        </Button>
      </Stack>
      {/* #endregion */}
      {/* Por breakpoint: \`lg\` no celular e \`xl\` a partir de 768px. */}
      <Button variant="outlined" size={{ base: "lg", md: "xl" }}>
        Falar com vendas
      </Button>
    </Stack>
  );
}
`,b=`import { Button } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, ReceiptTextIcon } from "lucide-react";

export default function AcoesDaFatura() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<ReceiptTextIcon aria-hidden />}>
        Emitir fatura
      </Button>
      <Button variant="tonal" prependIcon={<CopyIcon aria-hidden />}>
        Duplicar
      </Button>
      <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar CSV</Button>
      <Button variant="text">Ver histórico</Button>
      <Button variant="plain">Cancelar</Button>
    </div>
  );
}
`,x=s(),S=o({name:`Button`,slug:`button`,category:`contencao`,summary:`Dispara uma ação ou leva a outra página. Diz por que está desabilitado, mostra o carregando e confirma antes de destruir.`,thumbnail:(0,x.jsxs)(`div`,{className:`flex gap-2.5`,children:[(0,x.jsx)(t,{variant:`flat`,prependIcon:(0,x.jsx)(n,{"aria-hidden":!0}),children:`Aprovar pedido`}),(0,x.jsx)(t,{variant:`outlined`,color:`neutral`,prependIcon:(0,x.jsx)(i,{"aria-hidden":!0}),children:`Imprimir`})]}),thumbnailScale:.75,usage:{component:t,children:`Aprovar pedido`,controls:[{prop:`variant`,kind:`segment`,options:[`flat`,`tonal`,`outlined`,`text`,`plain`],initial:`flat`},{prop:`color`,kind:`color`,options:[`primary`,`neutral`,`success`,`destructive`],initial:`primary`},{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`,`xl`]},{prop:`prependIcon`,kind:`switch`,initial:!0,on:{value:(0,x.jsx)(n,{"aria-hidden":!0}),code:`<CheckIcon aria-hidden />`}},{prop:`loading`,kind:`switch`},{prop:`disabled`,kind:`switch`,label:`disabled (motivo)`,on:{value:`Selecione ao menos um item.`,code:`"Selecione ao menos um item."`}}]},api:[`Button`],anatomy:{parts:e,labels:{prependIcon:`Ícone do início`,appendIcon:`Ícone do fim`,spinner:`Indicador do carregando`,success:`Camada do sucesso (✓ e rótulo)`,feedbackContent:"Conteúdo que remonta a cada disparo (só com `feedback`)",feedbackEffect:"Camada de efeito do disparo (só com `feedback`)"},render:e=>(0,x.jsx)(t,{variant:`flat`,color:`primary`,prependIcon:(0,x.jsx)(n,{"aria-hidden":!0}),appendIcon:(0,x.jsx)(r,{"aria-hidden":!0}),classNames:e,children:`Aprovar pedido`})},guide:{props:[{title:`Variante`,text:'Cinco estilos; o padrão é `"outlined"`. Um `flat` com `color="primary"` por área, para a ação principal; `text` e `plain` para as discretas.',example:a(`button-variantes`,{"variantes.tsx":b})},{title:`Cor`,text:'A cor diz o papel: `primary` para a ação principal, `success` para concluir e `destructive` para apagar ou recusar, sempre com ícone e texto. O padrão é `"neutral"`; `color` aceita também uma cor CSS (`color="#0F766E"`).',example:a(`button-cores`,{"cores.tsx":l})},{title:`Tamanho`,text:"`sm` serve a listas densas e barras de filtro; `md` é o padrão e segue a densidade; `lg` é a ação de uma tela vazia; `xl` é a chamada principal de uma página de apresentação ou de entrada (56px no toque, 48px a partir de `sm`). `size` aceita valor por breakpoint, resolvido por CSS.",example:a(`button-tamanhos`,{"tamanhos.tsx":y})},{title:`Carregando e sucesso`,text:'Clique para salvar: `loading` bloqueia novos cliques sem tirar o foco nem mudar a largura, e `success` mostra o ✓ com "Salvo" (ou o `successLabel`), anuncia ao leitor de tela e volta sozinho. Comece com `success={false}`, e não `undefined`, para a largura não saltar.',example:a(`button-salvar`,{"salvar.tsx":_})},{title:`Desabilitado com motivo`,text:"Passe o motivo como texto em `disabled`: o botão continua focável, mostra a dica no mouse, no foco e no toque, e o motivo vira a descrição acessível. `slotProps.tooltip` ajusta a dica (`side`, `align`, classes).",example:a(`button-desabilitado-com-motivo`,{"desabilitado-com-motivo.tsx":u})},{title:`Só ícone`,text:'`size="icon"` exige `aria-label` no tipo: sem ele, não compila. O ícone vai com `aria-hidden`.',example:a(`button-so-icone`,{"so-icone.tsx":v})},{title:`Retorno ao ativar`,text:'Toque no coração: `feedback` vibra o aparelho (`haptic`, um nome como `"tap"` ou a série crua `[30, 40, 30]`) e anima o conteúdo (`animation: "pop"`). Na alternância, dispara só ao marcar (`on: "activate"`, o padrão ali); fora dela, a cada clique (`"press"`). Montar já marcado nunca dispara. A animação do app entra pelo `data-feedback` da raiz (`odd` e `even`, alternados a cada disparo), pela parte `feedbackContent` (remonta a cada disparo: `classNames={{ feedbackContent: "data-feedback:animate-…" }}`) ou pelo `slots.feedbackEffect`, uma camada sobre o botão que monta de novo a cada disparo e recebe `reducedMotion` e `done()`. Com movimento reduzido, o `pop` não anima e a vibração segue.',example:a(`button-favoritar`,{"favoritar.tsx":f})},{title:`Link`,text:'Com `href`, o botão vira o link do app (o `linkRenderer` do `KitProvider`), com o papel de link. Em `target="_blank"`, ganha `rel="noopener noreferrer"`.',example:a(`button-link`,{"link.tsx":m})}],events:[{title:`onSuccessEnd`,text:"Chamado quando o sucesso some, depois de mostrar o ✓. Aqui, desliga o `success` e mostra o próximo passo: imprimir a etiqueta recém-gerada.",example:a(`button-gerar-etiqueta`,{"gerar-etiqueta.tsx":p})}],examples:[{title:`Ações do pedido`,text:'A principal ao lado das secundárias e a destrutiva no menu, com confirmação. Com o cartão abaixo de 768px (`md`, medido nele por `breakpointsOf="container"`), a `Stack` põe as ações embaixo do resumo. No celular (tela abaixo de 768px), o Imprimir fica só com o ícone (`size={{ mobile: "icon" }}`): o `mobile` é o aparelho e segue a tela mesmo dentro do cartão.',example:a(`button-acoes-do-pedido`,{"acoes-do-pedido.tsx":c,"pedido.ts":h},`wide`)},{title:`Excluir fatura com confirmação`,text:"Quando não dá para desfazer, o clique pergunta com `confirm()`, que diz o que se perde e repete o verbo no botão de confirmar.",example:a(`button-excluir-fatura`,{"excluir-fatura.tsx":d})},{title:`Rodapé no celular`,text:"Com `block={{ mobile: true }}`, abaixo de 768px (`md`) cada botão ocupa a linha toda e a ação principal fica por cima; acima, ficam à direita, lado a lado. No celular, `md` tem 44px de altura (alvo de toque).",example:a(`button-rodape-celular`,{"rodape-celular.tsx":g})}]},a11y:{keys:[{keys:[`Tab`],action:`Leva ao botão, mesmo desabilitado com motivo.`},{keys:[`Enter`,`Espaço`],action:`Dispara a ação. Desabilitado ou carregando, não dispara.`}],notes:["O botão só de ícone exige `aria-label`, que vira o nome acessível. No só-ícone por breakpoint, ele contém o texto do rótulo visível (Imprimir → `Imprimir pedido`), para quem comanda pela voz o que vê (WCAG 2.5.3).",`O motivo do desabilitado é a descrição acessível; o leitor de tela o lê junto com o nome.`,'O carregando marca `aria-busy`, e o sucesso é anunciado ("Salvo") numa região viva.',"Os ícones de `prependIcon` e `appendIcon` são decorativos e ficam fora do nome."]},related:[`ButtonToggle`,`ActionBar`,`ActionMenu`],whenToUse:`Use para disparar uma ação ou ir a outra página com cara de ação.

- Para navegar dentro de um texto, prefira \`variant="plain"\` ou um link.
- Para escolher entre opções que ficam marcadas, use o **ButtonToggle**.
- Para várias ações de uma linha ou cartão, use o **ActionMenu**.
- Para o grupo de ações de uma página ou de uma seleção, use a **ActionBar**.`});export{S as default};