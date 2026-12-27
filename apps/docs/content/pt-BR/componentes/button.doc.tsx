import { Button, buttonParts } from "@geminexus/reactify";
import { CheckIcon, ChevronDownIcon, PrinterIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import acoesDoPedido from "../../../examples/button/acoes-do-pedido.example.tsx?raw";
import cores from "../../../examples/button/cores.example.tsx?raw";
import desabilitado from "../../../examples/button/desabilitado-com-motivo.example.tsx?raw";
import excluirFatura from "../../../examples/button/excluir-fatura.example.tsx?raw";
import favoritar from "../../../examples/button/favoritar.example.tsx?raw";
import gerarEtiqueta from "../../../examples/button/gerar-etiqueta.example.tsx?raw";
import link from "../../../examples/button/link.example.tsx?raw";
import pedido from "../../../examples/button/pedido.ts?raw";
import rodapeCelular from "../../../examples/button/rodape-celular.example.tsx?raw";
import salvar from "../../../examples/button/salvar.example.tsx?raw";
import soIcone from "../../../examples/button/so-icone.example.tsx?raw";
import tamanhos from "../../../examples/button/tamanhos.example.tsx?raw";
import variantes from "../../../examples/button/variantes.example.tsx?raw";

export default defineComponentDoc({
  name: "Button",
  slug: "button",
  category: "contencao",
  summary:
    "Dispara uma ação ou leva a outra página. Diz por que está desabilitado, mostra o carregando e confirma antes de destruir.",
  thumbnail: (
    <div className="flex gap-2.5">
      <Button variant="flat" prependIcon={<CheckIcon aria-hidden />}>
        Aprovar pedido
      </Button>
      <Button variant="outlined" color="neutral" prependIcon={<PrinterIcon aria-hidden />}>
        Imprimir
      </Button>
    </div>
  ),
  thumbnailScale: 0.75,
  usage: {
    component: Button,
    children: "Aprovar pedido",
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["flat", "tonal", "outlined", "text", "plain"],
        initial: "flat",
      },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "success", "destructive"],
        initial: "primary",
      },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg", "xl"] },
      {
        prop: "prependIcon",
        kind: "switch",
        initial: true,
        on: { value: <CheckIcon aria-hidden />, code: "<CheckIcon aria-hidden />" },
      },
      { prop: "loading", kind: "switch" },
      {
        prop: "disabled",
        kind: "switch",
        label: "disabled (motivo)",
        on: { value: "Selecione ao menos um item.", code: '"Selecione ao menos um item."' },
      },
    ],
  },
  api: ["Button"],
  anatomy: {
    parts: buttonParts,
    labels: {
      prependIcon: "Ícone do início",
      appendIcon: "Ícone do fim",
      spinner: "Indicador do carregando",
      success: "Camada do sucesso (✓ e rótulo)",
      feedbackContent: "Conteúdo que remonta a cada disparo (só com `feedback`)",
      feedbackEffect: "Camada de efeito do disparo (só com `feedback`)",
    },
    render: (classNames) => (
      <Button
        variant="flat"
        color="primary"
        prependIcon={<CheckIcon aria-hidden />}
        appendIcon={<ChevronDownIcon aria-hidden />}
        classNames={classNames}
      >
        Aprovar pedido
      </Button>
    ),
  },
  guide: {
    props: [
      {
        title: "Variante",
        text: 'Cinco estilos; o padrão é <ApiDefault of="Button.variant" />. Um `flat` com `color="primary"` por área, para a ação principal; `text` e `plain` para as discretas.',
        example: exampleRef("button-variantes", { "variantes.tsx": variantes }),
      },
      {
        title: "Cor",
        text: 'A cor diz o papel: `primary` para a ação principal, `success` para concluir e `destructive` para apagar ou recusar, sempre com ícone e texto. O padrão é <ApiDefault of="Button.color" />; `color` aceita também uma cor CSS (`color="#0F766E"`).',
        example: exampleRef("button-cores", { "cores.tsx": cores }),
      },
      {
        title: "Tamanho",
        text: "`sm` serve a listas densas e barras de filtro; `md` é o padrão e segue a densidade; `lg` é a ação de uma tela vazia; `xl` é a chamada principal de uma página de apresentação ou de entrada (56px no toque, 48px a partir de `sm`). `size` aceita valor por breakpoint, resolvido por CSS.",
        example: exampleRef("button-tamanhos", { "tamanhos.tsx": tamanhos }),
      },
      {
        title: "Carregando e sucesso",
        text: 'Clique para salvar: `loading` bloqueia novos cliques sem tirar o foco nem mudar a largura, e `success` mostra o ✓ com "Salvo" (ou o `successLabel`), anuncia ao leitor de tela e volta sozinho. Comece com `success={false}`, e não `undefined`, para a largura não saltar.',
        example: exampleRef("button-salvar", { "salvar.tsx": salvar }),
      },
      {
        title: "Desabilitado com motivo",
        text: "Passe o motivo como texto em `disabled`: o botão continua focável, mostra a dica no mouse, no foco e no toque, e o motivo vira a descrição acessível. `slotProps.tooltip` ajusta a dica (`side`, `align`, classes).",
        example: exampleRef("button-desabilitado-com-motivo", {
          "desabilitado-com-motivo.tsx": desabilitado,
        }),
      },
      {
        title: "Só ícone",
        text: '`size="icon"` exige `aria-label` no tipo: sem ele, não compila. O ícone vai com `aria-hidden`.',
        example: exampleRef("button-so-icone", { "so-icone.tsx": soIcone }),
      },
      {
        title: "Retorno ao ativar",
        text: 'Toque no coração: `feedback` vibra o aparelho (`haptic`, um nome como `"tap"` ou a série crua `[30, 40, 30]`) e anima o conteúdo (`animation: "pop"`). Na alternância, dispara só ao marcar (`on: "activate"`, o padrão ali); fora dela, a cada clique (`"press"`). Montar já marcado nunca dispara. A animação do app entra pelo `data-feedback` da raiz (`odd` e `even`, alternados a cada disparo), pela parte `feedbackContent` (remonta a cada disparo: `classNames={{ feedbackContent: "data-feedback:animate-…" }}`) ou pelo `slots.feedbackEffect`, uma camada sobre o botão que monta de novo a cada disparo e recebe `reducedMotion` e `done()`. Com movimento reduzido, o `pop` não anima e a vibração segue.',
        example: exampleRef("button-favoritar", { "favoritar.tsx": favoritar }),
      },
      {
        title: "Link",
        text: 'Com `href`, o botão vira o link do app (o `linkRenderer` do `KitProvider`), com o papel de link. Em `target="_blank"`, ganha `rel="noopener noreferrer"`.',
        example: exampleRef("button-link", { "link.tsx": link }),
      },
    ],
    events: [
      {
        title: "onSuccessEnd",
        text: "Chamado quando o sucesso some, depois de mostrar o ✓. Aqui, desliga o `success` e mostra o próximo passo: imprimir a etiqueta recém-gerada.",
        example: exampleRef("button-gerar-etiqueta", { "gerar-etiqueta.tsx": gerarEtiqueta }),
      },
    ],
    examples: [
      {
        title: "Ações do pedido",
        text: 'A principal ao lado das secundárias e a destrutiva no menu, com confirmação. Com o cartão abaixo de 768px (`md`, medido nele por `breakpointsOf="container"`), a `Stack` põe as ações embaixo do resumo. No celular (tela abaixo de 768px), o Imprimir fica só com o ícone (`size={{ mobile: "icon" }}`): o `mobile` é o aparelho e segue a tela mesmo dentro do cartão.',
        example: exampleRef(
          "button-acoes-do-pedido",
          { "acoes-do-pedido.tsx": acoesDoPedido, "pedido.ts": pedido },
          "wide",
        ),
      },
      {
        title: "Excluir fatura com confirmação",
        text: "Quando não dá para desfazer, o clique pergunta com `confirm()`, que diz o que se perde e repete o verbo no botão de confirmar.",
        example: exampleRef("button-excluir-fatura", { "excluir-fatura.tsx": excluirFatura }),
      },
      {
        title: "Rodapé no celular",
        text: "Com `block={{ mobile: true }}`, abaixo de 768px (`md`) cada botão ocupa a linha toda e a ação principal fica por cima; acima, ficam à direita, lado a lado. No celular, `md` tem 44px de altura (alvo de toque).",
        example: exampleRef("button-rodape-celular", { "rodape-celular.tsx": rodapeCelular }),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Leva ao botão, mesmo desabilitado com motivo." },
      {
        keys: ["Enter", "Espaço"],
        action: "Dispara a ação. Desabilitado ou carregando, não dispara.",
      },
    ],
    notes: [
      "O botão só de ícone exige `aria-label`, que vira o nome acessível. No só-ícone por breakpoint, ele contém o texto do rótulo visível (Imprimir → `Imprimir pedido`), para quem comanda pela voz o que vê (WCAG 2.5.3).",
      "O motivo do desabilitado é a descrição acessível; o leitor de tela o lê junto com o nome.",
      'O carregando marca `aria-busy`, e o sucesso é anunciado ("Salvo") numa região viva.',
      "Os ícones de `prependIcon` e `appendIcon` são decorativos e ficam fora do nome.",
    ],
  },
  related: ["ButtonToggle", "ActionBar", "ActionMenu"],
  whenToUse:
    'Use para disparar uma ação ou ir a outra página com cara de ação.\n\n- Para navegar dentro de um texto, prefira `variant="plain"` ou um link.\n- Para escolher entre opções que ficam marcadas, use o **ButtonToggle**.\n- Para várias ações de uma linha ou cartão, use o **ActionMenu**.\n- Para o grupo de ações de uma página ou de uma seleção, use a **ActionBar**.',
});
