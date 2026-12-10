import { Stepper, stepperParts, type StepperLayout } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import assistente from "../../../examples/stepper/assistente.example.tsx?raw";
import checkout from "../../../examples/stepper/checkout.example.tsx?raw";
import clicavel from "../../../examples/stepper/clicavel.example.tsx?raw";
import estados from "../../../examples/stepper/estados.example.tsx?raw";
import { checkoutSteps, orderSteps } from "../../../examples/stepper/etapas";
import etapas from "../../../examples/stepper/etapas.ts?raw";
import indicador from "../../../examples/stepper/indicador.example.tsx?raw";
import layouts from "../../../examples/stepper/layouts.example.tsx?raw";
import paineis from "../../../examples/stepper/paineis.tsx?raw";
import porBreakpoint from "../../../examples/stepper/por-breakpoint.example.tsx?raw";
import rastreio from "../../../examples/stepper/rastreio.example.tsx?raw";
import validacao from "../../../examples/stepper/validacao.example.tsx?raw";

// O Uso desenha três etapas curtas, para o `horizontal` caber em linha no
// palco; o código traz as props fixas e as dos controles. A `key` remonta a
// peça quando a etapa inicial muda, como um Stepper novo com esse `defaultValue`.
function EtapasDoUso(props: {
  layout?: StepperLayout;
  clickable?: boolean | "visited";
  defaultValue?: string;
}) {
  return (
    <Stepper
      {...props}
      key={props.defaultValue}
      label="Etapas do pedido"
      steps={orderSteps}
      className="w-full"
    />
  );
}

export default defineComponentDoc({
  name: "Stepper",
  slug: "stepper",
  category: "navegacao",
  summary:
    "As etapas de um processo e onde a pessoa está nele. Com painéis, vira assistente: Voltar, Continuar, validação antes de avançar e Concluir.",
  thumbnail: (
    <div className="w-[36rem]">
      <Stepper
        layout="compact"
        label="Etapas do pedido"
        steps={checkoutSteps}
        defaultValue="pagamento"
      />
    </div>
  ),
  thumbnailScale: 0.4,
  usage: {
    component: EtapasDoUso,
    codeProps: {
      label: '"Etapas do pedido"',
      steps: "orderSteps",
    },
    controls: [
      {
        prop: "layout",
        kind: "segment",
        options: ["horizontal", "compact", "vertical"],
        initial: "horizontal",
      },
      {
        prop: "defaultValue",
        kind: "segment",
        options: ["itens", "pagamento", "revisao"],
        initial: "pagamento",
      },
      {
        prop: "clickable",
        kind: "switch",
        label: 'clickable="visited"',
        on: { value: "visited", code: '"visited"' },
      },
    ],
  },
  api: ["Stepper"],
  anatomy: {
    parts: stepperParts,
    labels: {
      step: "Etapa",
      indicator: "Bolinha",
      label: "Título",
      description: "Descrição",
      connector: "Fio entre etapas",
      panel: "Painel do assistente",
      actions: "Ações do assistente",
    },
    render: (classNames) => (
      <div className="w-full max-w-[34rem]">
        <Stepper
          label="Etapas do pedido"
          classNames={classNames}
          defaultValue="entrega"
          onFinish={() => {}}
          steps={checkoutSteps.slice(0, 3).map((step) =>
            step.id === "entrega"
              ? {
                  ...step,
                  panel: <p className="text-body">Rua das Acácias, 128 · Campinas, SP.</p>,
                }
              : step,
          )}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Layout",
        text: 'O padrão, <ApiDefault of="Stepper.layout" />, põe as etapas em linha, com a seta entre elas; `compact` as deixa lado a lado com um fio no topo, para espaço apertado. Quando o `horizontal` não cabe na largura do Stepper (não da tela), ele vira o `compact`; o `compact` sem espaço rola na horizontal, com a ponta esmaecida e a etapa atual à vista. `vertical` é a coluna com a linha entre as bolinhas, o único que empilha. O desenho em vigor sai em `data-layout`, e `data-overflow="collapsed"` marca o `horizontal` que virou `compact` por falta de largura',
        example: exampleRef(
          "stepper-layouts",
          { "layouts.tsx": layouts, "etapas.ts": etapas },
          "wide",
        ),
      },
      {
        title: "Etapas clicáveis",
        text: 'Com `clickable="visited"`, as concluídas e a atual viram botão: dá para voltar, não para pular. `true` libera todas e `StepConfig.clickable` vence por etapa. Clique numa etapa anterior.',
        example: exampleRef(
          "stepper-clicavel",
          { "clicavel.tsx": clicavel, "etapas.ts": etapas },
          "wide",
        ),
      },
      {
        title: "Erro, indisponível e opcional",
        text: "`error` troca a bolinha pelo ícone de perigo; `disabled` deixa a bolinha tracejada e o título riscado (não depende só da cor), e a etapa não pode ser a atual nem trocar no clique; com um texto no lugar de `true`, o motivo, a etapa clicável segue focável, mostra o motivo numa dica e é lida como 'Indisponível: <motivo>' (a dica aceita `slotProps.tooltip`; com `clickable` `visited`, a desabilitada anterior à atual também vira botão inerte); `optional` escreve Opcional sob o título. O fio fica cheio até a etapa atual.",
        example: exampleRef("stepper-estados", { "estados.tsx": estados }, "wide"),
      },
      {
        title: "Ícone e conteúdo da etapa",
        text: "`icon` troca o número da bolinha enquanto a etapa não está concluída nem com erro. `content` aparece sob o texto da etapa: aqui, a hora de cada passo da entrega.",
        example: exampleRef("stepper-rastreio", { "rastreio.tsx": rastreio }),
      },
      {
        title: "Assistente",
        text: "Com `panel` nas etapas, o Stepper desenha o painel da atual e a linha de ações: Voltar, Continuar e, na última, Concluir (`finishLabel`). O foco vai ao painel novo. O painel em função recebe os controles (`next`, `back`, `goTo`, `finish`): a confirmação leva de volta à entrega sem estado no app.",
        example: exampleRef(
          "stepper-assistente",
          { "assistente.tsx": assistente, "paineis.tsx": paineis },
          "wide",
        ),
      },
      {
        title: "Layout por breakpoint",
        text: 'Com `layout={{ base: "horizontal", md: "vertical" }}`, abaixo de 768px de tela (`md`) as etapas ficam numa faixa sobre o painel; acima, em coluna, ao lado do painel (quando o próprio Stepper tem 768px ou mais; mais estreito, a coluna fica sobre ele). A troca é por JS, porque muda a estrutura da lista: no servidor vale a `base`, e o layout muda na hidratação. Troque a largura na barra do quadro.',
        example: exampleRef(
          "stepper-por-breakpoint",
          { "por-breakpoint.tsx": porBreakpoint, "etapas.ts": etapas },
          { layout: "app", height: "content" },
        ),
      },
    ],
    events: [
      {
        title: "canAdvance",
        text: "Roda antes de sair da etapa pelo Continuar e pelo Concluir; `false` segura a etapa. Em `Promise`, o botão fica carregando e outro clique não empilha. Tente avançar com o CEP vazio.",
        example: exampleRef(
          "stepper-validacao",
          { "validacao.tsx": validacao, "paineis.tsx": paineis },
          "wide",
        ),
      },
    ],
    slots: [
      {
        title: "Bolinha",
        text: "O slot `indicator` troca o que vai dentro da bolinha e recebe `{ index, status, step }` e o padrão; o kit mantém a bolinha. O slot `content` cobre o bloco de texto inteiro da etapa, e o `step`, a etapa inteira (com `onSelect` quando ela é clicável; `renderDefault` mantém o nome do painel). Os botões do assistente aceitam `slotProps.back`, `next` e `finish` (só o Concluir).",
        example: exampleRef(
          "stepper-indicador",
          { "indicador.tsx": indicador, "etapas.ts": etapas },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Checkout com pagamento recusado",
        text: "A etapa de pagamento abre com erro, e o `canAdvance` a segura até a pessoa trocar a forma. Na confirmação, o `onFinish` fecha o pedido com o botão carregando, e o cartão mostra o resultado.",
        example: exampleRef(
          "stepper-checkout",
          { "checkout.tsx": checkout, "paineis.tsx": paineis },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa pelas etapas clicáveis e pelas ações do assistente." },
      { keys: ["Enter", "Espaço"], action: "Na etapa clicável, vai a ela." },
    ],
    notes: [
      'As etapas são uma lista com o nome do `label`; a atual traz `aria-current="step"`.',
      "O estado de cada etapa é lido junto do título (concluída, com erro, indisponível).",
      "No assistente, o painel é uma região com o nome da etapa e recebe o foco ao trocar de etapa.",
    ],
  },
  related: ["Tabs", "FormBuilder"],
  whenToUse:
    "Use para um processo em etapas ordenadas (checkout, cadastro em partes, emissão de fatura).\n\n- Para seções que a pessoa visita em qualquer ordem, use as **Tabs**.\n- Para um formulário curto, uma tela só basta.",
});
