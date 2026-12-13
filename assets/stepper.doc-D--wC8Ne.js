import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{n as t,t as n}from"./stepper-CSFcj6yt.js";import{r,t as i}from"./define-D4OSswxm.js";import{n as a,t as o}from"./etapas-BahQjvtY.js";import{An as s,On as c}from"./base-ui-BfAuwm1M.js";var l=`import { Button, Stepper, toast, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, PanelHeader, PaymentPanel, ShippingPanel, total } from "./paineis";

export default function Wizard() {
  const { formatNumber } = useFormat();
  const [postalCode, setPostalCode] = useState("01310-100");
  return (
    <div className="w-full">
      <Stepper
        label="Etapas do pedido"
        finishLabel="Concluir pedido"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
        steps={[
          { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
          {
            id: "entrega",
            title: "Entrega",
            panel: <ShippingPanel postalCode={postalCode} onPostalCodeChange={setPostalCode} />,
          },
          { id: "pagamento", title: "Pagamento", panel: <PaymentPanel /> },
          {
            id: "confirmacao",
            title: "Confirmação",
            // #region controles
            // Em função, o painel recebe os controles e leva a outra etapa.
            panel: ({ goTo }) => (
              <div className="flex flex-col items-start gap-3">
                <PanelHeader
                  title="Revise e confirme"
                  detail={\`Entrega no CEP \${postalCode} · Pix\`}
                />
                <p className="text-heading tabular-nums">{formatNumber("currency", total)}</p>
                <Button variant="text" onClick={() => goTo("entrega")}>
                  Trocar o endereço
                </Button>
              </div>
            ),
            // #endregion
          },
        ]}
      />
    </div>
  );
}
`,u=`import { Button, Card, Stepper, type StepConfig } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, PaymentPanel } from "./paineis";

/** Fechar o pedido leva 1 s, como uma chamada ao servidor. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

export default function Checkout() {
  const [declined, setDeclined] = useState(true);
  const [placed, setPlaced] = useState(false);
  const steps: StepConfig[] = [
    { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
    {
      id: "pagamento",
      title: "Pagamento",
      error: declined,
      description: declined ? "Cartão recusado" : undefined,
      panel: declined ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-body">
            O banco recusou o cartão final 4821. Pague com Pix para seguir com o pedido.
          </p>
          <Button variant="outlined" onClick={() => setDeclined(false)}>
            Pagar com Pix
          </Button>
        </div>
      ) : (
        <PaymentPanel />
      ),
    },
    {
      id: "confirmacao",
      title: "Confirmação",
      panel: <p className="text-body">Revise o endereço e o pagamento e feche o pedido.</p>,
    },
  ];
  return (
    <Card
      className="w-full"
      title={placed ? "Pedido confirmado" : "Finalize o pedido"}
      subtitle="Pedido #4821 · 3 itens"
    >
      {placed ? (
        <p role="status" className="text-body">
          O QR Code do Pix chegou no e-mail do cliente; o pedido sai assim que o pagamento cair.
        </p>
      ) : (
        <Stepper
          label="Etapas do checkout"
          steps={steps}
          defaultValue="pagamento"
          // O pagamento recusado segura a etapa até a pessoa trocar a forma.
          canAdvance={(id) => id !== "pagamento" || !declined}
          finishLabel="Confirmar pedido"
          onFinish={async () => {
            await placeOrder();
            setPlaced(true);
          }}
        />
      )}
    </Card>
  );
}
`,d=`import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

export default function Clickable() {
  // Só as concluídas e a atual viram botão: dá para voltar, não para pular.
  return (
    <Stepper
      clickable="visited"
      label="Etapas do pedido"
      steps={checkoutSteps}
      defaultValue="pagamento"
    />
  );
}
`,f=`import { Stepper } from "@geminexus/reactify";

export default function States() {
  return (
    <Stepper
      label="Etapas do checkout"
      defaultValue="confirmacao"
      steps={[
        { id: "carrinho", title: "Carrinho" },
        { id: "cupom", title: "Cupom", optional: true },
        { id: "pagamento", title: "Pagamento", error: true, description: "Cartão recusado" },
        { id: "embrulho", title: "Embrulho", disabled: true },
        { id: "confirmacao", title: "Confirmação" },
      ]}
    />
  );
}
`,p=`import type { StepConfig } from "@geminexus/reactify";

// As etapas do checkout, sem painel: o Stepper só mostra onde a pessoa está.
export const checkoutSteps: StepConfig[] = [
  { id: "carrinho", title: "Carrinho", description: "Itens e quantidades" },
  { id: "entrega", title: "Entrega", description: "Endereço e frete" },
  { id: "pagamento", title: "Pagamento", description: "Pix, cartão ou boleto" },
  { id: "confirmacao", title: "Confirmação", description: "Revise e feche o pedido" },
];

// Três etapas de título curto, sem descrição: cabem em linha no palco do Uso
// também no \`horizontal\`, com a seta entre elas, e os três layouts se distinguem.
export const orderSteps: StepConfig[] = [
  { id: "itens", title: "Itens" },
  { id: "pagamento", title: "Pagamento" },
  { id: "revisao", title: "Revisão" },
];
`,m=`import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

export default function Indicator() {
  return (
    <Stepper
      label="Etapas do pedido"
      steps={checkoutSteps}
      defaultValue="entrega"
      // #region slot
      // A bolinha mostra uma letra; concluída, segue o ✓ do kit.
      slots={{
        indicator: ({ index, status }, renderDefault) =>
          status === "done" ? renderDefault() : String.fromCharCode(65 + index),
      }}
      // #endregion
    />
  );
}
`,h=`import { Stepper } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

export default function Layouts() {
  return (
    <div className="flex w-full flex-col gap-10">
      <Stepper label="Etapas do pedido" steps={checkoutSteps} defaultValue="pagamento" />
      <Stepper
        layout="compact"
        label="Etapas do pedido, compacto"
        steps={checkoutSteps}
        defaultValue="pagamento"
      />
      <Stepper
        layout="vertical"
        label="Etapas do pedido, vertical"
        steps={checkoutSteps}
        defaultValue="pagamento"
      />
    </div>
  );
}
`,g=`import { RadioField, TextField, useFormat } from "@geminexus/reactify";
import type { ReactNode } from "react";

// Os painéis do checkout do pedido #4821: o carrinho, a entrega, o pagamento.
export const items = [
  { id: "caneca", name: "Caneca esmaltada 350 ml", quantity: 2, price: 59.9 },
  { id: "pano", name: "Pano de prato de algodão (kit com 3)", quantity: 1, price: 44.9 },
  { id: "pote", name: "Pote de vidro com tampa de bambu 1 L", quantity: 1, price: 38.5 },
];

export const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

/** O título do painel e uma linha de contexto. */
export function PanelHeader({ title, detail }: { title: string; detail: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-title">{title}</h3>
      <p className="text-meta text-muted-foreground">{detail}</p>
    </div>
  );
}

export function CartPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Confira o carrinho" detail={\`Pedido #4821 · \${items.length} itens\`} />
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-ui">
            <span className="min-w-0">
              {item.name}
              <span className="tabular-nums text-muted-foreground"> × {item.quantity}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantity * item.price)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PaymentPanel() {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Forma de pagamento" detail="O valor é cobrado quando o pedido sai." />
      <RadioField
        label="Pagar com"
        defaultValue="pix"
        options={[
          { value: "pix", label: "Pix", description: "Aprovação na hora" },
          { value: "cartao", label: "Cartão de crédito", description: "Em até 3 vezes" },
          { value: "boleto", label: "Boleto", description: "Compensa em até 2 dias úteis" },
        ]}
      />
    </div>
  );
}

/** O CEP no formato 00000-000. */
export const POSTAL_CODE = /^\\d{5}-?\\d{3}$/;

export function ShippingPanel({
  postalCode,
  onPostalCodeChange,
  error,
}: {
  postalCode: string;
  onPostalCodeChange: (postalCode: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Endereço de entrega" detail="Chega em 3 dias úteis pela Rota Sul." />
      <TextField label="Rua e número" defaultValue="Rua das Acácias, 128" />
      <TextField
        label="CEP"
        placeholder="01310-100"
        value={postalCode}
        onChange={(value) => onPostalCodeChange(value ?? "")}
        error={error}
      />
    </div>
  );
}
`,_=`import { Stepper, toast } from "@geminexus/reactify";

import { checkoutSteps } from "./etapas";

// Cada etapa com um painel curto: o layout vertical põe as etapas ao lado dele.
const stepsWithPanels = checkoutSteps.map((step) => ({
  ...step,
  panel: <p className="text-body">{step.description}.</p>,
}));

export default function ByBreakpoint() {
  return (
    <div className="w-full p-4">
      {/* #region layout */}
      <Stepper
        layout={{ base: "horizontal", md: "vertical" }}
        label="Etapas do pedido"
        steps={stepsWithPanels}
        defaultValue="entrega"
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
      />
      {/* #endregion */}
    </div>
  );
}
`,v=`import { Stepper } from "@geminexus/reactify";
import { ClipboardCheckIcon, HouseIcon, PackageIcon, TruckIcon } from "lucide-react";

export default function Tracking() {
  return (
    <div className="w-full max-w-sm">
      <Stepper
        layout="vertical"
        label="Entrega do pedido #4821"
        value="rota"
        steps={[
          {
            id: "recebido",
            title: "Pedido recebido",
            icon: <ClipboardCheckIcon aria-hidden />,
            content: "03/12 às 09:14",
          },
          {
            id: "separado",
            title: "Separado no estoque",
            icon: <PackageIcon aria-hidden />,
            content: "03/12 às 15:40 · 3 volumes",
          },
          {
            id: "rota",
            title: "Em rota de entrega",
            icon: <TruckIcon aria-hidden />,
            content: "Saiu às 08:30 com a Rota Sul · previsão até 18h",
          },
          { id: "entregue", title: "Entregue", icon: <HouseIcon aria-hidden /> },
        ]}
      />
    </div>
  );
}
`,y=`import { Stepper, toast } from "@geminexus/reactify";
import { useState } from "react";

import { CartPanel, POSTAL_CODE, PaymentPanel, ShippingPanel } from "./paineis";

/** A consulta do CEP leva 600 ms, como uma chamada ao serviço de CEP. */
const lookUpPostalCode = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function Validation() {
  const [postalCode, setPostalCode] = useState("");
  const [error, setError] = useState<string>();
  // #region canAdvance
  const canAdvance = async (id: string) => {
    if (id !== "entrega") return true;
    await lookUpPostalCode();
    const valid = POSTAL_CODE.test(postalCode);
    setError(valid ? undefined : "Informe o CEP com 8 dígitos, como 01310-100.");
    return valid;
  };
  // #endregion
  return (
    <div className="w-full">
      <Stepper
        label="Etapas do pedido"
        defaultValue="entrega"
        canAdvance={canAdvance}
        onFinish={() => {
          toast.success("Pedido #4821 confirmado");
        }}
        steps={[
          { id: "carrinho", title: "Carrinho", panel: <CartPanel /> },
          {
            id: "entrega",
            title: "Entrega",
            panel: (
              <ShippingPanel
                postalCode={postalCode}
                onPostalCodeChange={setPostalCode}
                error={error}
              />
            ),
          },
          { id: "pagamento", title: "Pagamento", panel: <PaymentPanel /> },
        ]}
      />
    </div>
  );
}
`,b=e(s(),1),x=c();function S(e){return(0,b.createElement)(n,{...e,key:e.defaultValue,label:`Etapas do pedido`,steps:a,className:`w-full`})}var C=i({name:`Stepper`,slug:`stepper`,category:`navegacao`,summary:`As etapas de um processo e onde a pessoa está nele. Com painéis, vira assistente: Voltar, Continuar, validação antes de avançar e Concluir.`,thumbnail:(0,x.jsx)(`div`,{className:`w-[36rem]`,children:(0,x.jsx)(n,{layout:`compact`,label:`Etapas do pedido`,steps:o,defaultValue:`pagamento`})}),thumbnailScale:.4,usage:{component:S,codeProps:{label:`"Etapas do pedido"`,steps:`orderSteps`},controls:[{prop:`layout`,kind:`segment`,options:[`horizontal`,`compact`,`vertical`],initial:`horizontal`},{prop:`defaultValue`,kind:`segment`,options:[`itens`,`pagamento`,`revisao`],initial:`pagamento`},{prop:`clickable`,kind:`switch`,label:`clickable="visited"`,on:{value:`visited`,code:`"visited"`}}]},api:[`Stepper`],anatomy:{parts:t,labels:{step:`Etapa`,indicator:`Bolinha`,label:`Título`,description:`Descrição`,connector:`Fio entre etapas`,panel:`Painel do assistente`,actions:`Ações do assistente`},render:e=>(0,x.jsx)(`div`,{className:`w-full max-w-[34rem]`,children:(0,x.jsx)(n,{label:`Etapas do pedido`,classNames:e,defaultValue:`entrega`,onFinish:()=>{},steps:o.slice(0,3).map(e=>e.id===`entrega`?{...e,panel:(0,x.jsx)(`p`,{className:`text-body`,children:`Rua das Acácias, 128 · Campinas, SP.`})}:e)})})},guide:{props:[{title:`Layout`,text:'O padrão, `"horizontal"`, põe as etapas em linha, com a seta entre elas; `compact` as deixa lado a lado com um fio no topo, para espaço apertado. Quando o `horizontal` não cabe na largura do Stepper (não da tela), ele vira o `compact`; o `compact` sem espaço rola na horizontal, com a ponta esmaecida e a etapa atual à vista. `vertical` é a coluna com a linha entre as bolinhas, o único que empilha. O desenho em vigor sai em `data-layout`, e `data-overflow="collapsed"` marca o `horizontal` que virou `compact` por falta de largura',example:r(`stepper-layouts`,{"layouts.tsx":h,"etapas.ts":p},`wide`)},{title:`Etapas clicáveis`,text:'Com `clickable="visited"`, as concluídas e a atual viram botão: dá para voltar, não para pular. `true` libera todas e `StepConfig.clickable` vence por etapa. Clique numa etapa anterior.',example:r(`stepper-clicavel`,{"clicavel.tsx":d,"etapas.ts":p},`wide`)},{title:`Erro, indisponível e opcional`,text:"`error` troca a bolinha pelo ícone de perigo; `disabled` deixa a bolinha tracejada e o título riscado (não depende só da cor), e a etapa não pode ser a atual nem trocar no clique; com um texto no lugar de `true`, o motivo, a etapa clicável segue focável, mostra o motivo numa dica e é lida como 'Indisponível: <motivo>' (a dica aceita `slotProps.tooltip`; com `clickable` `visited`, a desabilitada anterior à atual também vira botão inerte); `optional` escreve Opcional sob o título. O fio fica cheio até a etapa atual.",example:r(`stepper-estados`,{"estados.tsx":f},`wide`)},{title:`Ícone e conteúdo da etapa`,text:"`icon` troca o número da bolinha enquanto a etapa não está concluída nem com erro. `content` aparece sob o texto da etapa: aqui, a hora de cada passo da entrega.",example:r(`stepper-rastreio`,{"rastreio.tsx":v})},{title:`Assistente`,text:"Com `panel` nas etapas, o Stepper desenha o painel da atual e a linha de ações: Voltar, Continuar e, na última, Concluir (`finishLabel`). O foco vai ao painel novo. O painel em função recebe os controles (`next`, `back`, `goTo`, `finish`): a confirmação leva de volta à entrega sem estado no app.",example:r(`stepper-assistente`,{"assistente.tsx":l,"paineis.tsx":g},`wide`)},{title:`Layout por breakpoint`,text:'Com `layout={{ base: "horizontal", md: "vertical" }}`, abaixo de 768px de tela (`md`) as etapas ficam numa faixa sobre o painel; acima, em coluna, ao lado do painel (quando o próprio Stepper tem 768px ou mais; mais estreito, a coluna fica sobre ele). A troca é por JS, porque muda a estrutura da lista: no servidor vale a `base`, e o layout muda na hidratação. Troque a largura na barra do quadro.',example:r(`stepper-por-breakpoint`,{"por-breakpoint.tsx":_,"etapas.ts":p},{layout:`app`,height:`content`})}],events:[{title:`canAdvance`,text:"Roda antes de sair da etapa pelo Continuar e pelo Concluir; `false` segura a etapa. Em `Promise`, o botão fica carregando e outro clique não empilha. Tente avançar com o CEP vazio.",example:r(`stepper-validacao`,{"validacao.tsx":y,"paineis.tsx":g},`wide`)}],slots:[{title:`Bolinha`,text:"O slot `indicator` troca o que vai dentro da bolinha e recebe `{ index, status, step }` e o padrão; o kit mantém a bolinha. O slot `content` cobre o bloco de texto inteiro da etapa, e o `step`, a etapa inteira (com `onSelect` quando ela é clicável; `renderDefault` mantém o nome do painel). Os botões do assistente aceitam `slotProps.back`, `next` e `finish` (só o Concluir).",example:r(`stepper-indicador`,{"indicador.tsx":m,"etapas.ts":p},`wide`)}],examples:[{title:`Checkout com pagamento recusado`,text:"A etapa de pagamento abre com erro, e o `canAdvance` a segura até a pessoa trocar a forma. Na confirmação, o `onFinish` fecha o pedido com o botão carregando, e o cartão mostra o resultado.",example:r(`stepper-checkout`,{"checkout.tsx":u,"paineis.tsx":g},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Passa pelas etapas clicáveis e pelas ações do assistente.`},{keys:[`Enter`,`Espaço`],action:`Na etapa clicável, vai a ela.`}],notes:['As etapas são uma lista com o nome do `label`; a atual traz `aria-current="step"`.',`O estado de cada etapa é lido junto do título (concluída, com erro, indisponível).`,`No assistente, o painel é uma região com o nome da etapa e recebe o foco ao trocar de etapa.`]},related:[`Tabs`,`FormBuilder`],whenToUse:`Use para um processo em etapas ordenadas (checkout, cadastro em partes, emissão de fatura).

- Para seções que a pessoa visita em qualquer ordem, use as **Tabs**.
- Para um formulário curto, uma tela só basta.`});export{C as default};