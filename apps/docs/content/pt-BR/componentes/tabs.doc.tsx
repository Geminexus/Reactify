import { Tabs, tabsParts } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import configuracoes from "../../../examples/tabs/configuracoes.tsx?raw";
import contagemEDesabilitada from "../../../examples/tabs/contagem-e-desabilitada.example.tsx?raw";
import controlado from "../../../examples/tabs/controlado.example.tsx?raw";
import detalheDoPedido from "../../../examples/tabs/detalhe-do-pedido.example.tsx?raw";
import larguraToda from "../../../examples/tabs/largura-toda.example.tsx?raw";
import manterMontado from "../../../examples/tabs/manter-montado.example.tsx?raw";
import muitasAbas from "../../../examples/tabs/muitas-abas.example.tsx?raw";
import { orderTabs } from "../../../examples/tabs/pedido";
import pedido from "../../../examples/tabs/pedido.tsx?raw";
import porBreakpoint from "../../../examples/tabs/por-breakpoint.example.tsx?raw";
import selo from "../../../examples/tabs/selo.example.tsx?raw";
import variantes from "../../../examples/tabs/variantes.example.tsx?raw";

// O Uso desenha as seções do pedido; o código traz as props fixas e as dos controles.
function AbasDoUso(props: {
  variant?: "line" | "pill";
  grow?: boolean;
  align?: "start" | "center" | "end";
}) {
  return <Tabs {...props} label="Seções do pedido" tabs={orderTabs} className="w-full max-w-xl" />;
}

export default defineComponentDoc({
  name: "Tabs",
  slug: "tabs",
  category: "navegacao",
  summary:
    "Seções irmãs da mesma tela, uma de cada vez. Rola quando não cabe, guarda o que foi digitado no painel e segue a rota com `href`.",
  thumbnail: (
    <div className="w-56">
      <Tabs
        label="Seções do pedido"
        tabs={orderTabs.slice(0, 2).map(({ content, ...tab }) => tab)}
      />
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: AbasDoUso,
    codeProps: { label: '"Seções do pedido"', tabs: "orderTabs" },
    controls: [
      { prop: "variant", kind: "segment", options: ["line", "pill"], initial: "line" },
      { prop: "align", kind: "segment", options: ["start", "center", "end"], initial: "start" },
      { prop: "grow", kind: "switch" },
    ],
  },
  api: ["Tabs"],
  anatomy: {
    parts: tabsParts,
    labels: {
      listFrame: "Moldura da lista (com os botões de rolar)",
      list: "Lista de abas",
      tab: "Aba",
      count: "Contagem",
      panel: "Painel",
      indicator: "Indicador da aba ativa",
      scrollButton: "Botão de rolar (com estouro)",
    },
    render: (classNames) => (
      <div className="w-full max-w-[22rem]">
        <Tabs label="Seções do pedido" tabs={orderTabs} classNames={classNames} />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Variante",
        text: "`line` (o padrão) marca a ativa com um fio embaixo, para as seções de uma tela. `pill` preenche a ativa, para filtros de uma lista ou um conjunto curto de visões.",
        example: exampleRef(
          "tabs-variantes",
          { "variantes.tsx": variantes, "pedido.tsx": pedido },
          "wide",
        ),
      },
      {
        title: "Largura toda",
        text: "Com `grow`, as abas dividem a largura da lista; se estourar, cada uma volta ao tamanho do rótulo. Com `grow`, o `align` não tem efeito.",
        example: exampleRef("tabs-largura-toda", { "largura-toda.tsx": larguraToda }),
      },
      {
        title: "Muitas abas",
        text: "Quando as abas não cabem, em qualquer largura, a lista rola na horizontal: com o gesto e com os botões das pontas, cada um só enquanto há abas escondidas do lado dele. A aba ativa entra na vista rolando só a lista.",
        example: exampleRef("tabs-muitas-abas", { "muitas-abas.tsx": muitasAbas }),
      },
      {
        title: "Contagem e aba desabilitada",
        text: '`count` mostra o número ao lado do rótulo, em números tabulares, e entra no nome acessível ("Comentários, 3"). `disabled` aceita um texto, o motivo: a aba segue focável, mostra o motivo numa dica e é lida como "Indisponível: <motivo>", sem trocar no clique nem no Enter. Com `true`, fica fora do alcance.',
        example: exampleRef("tabs-contagem-e-desabilitada", {
          "contagem-e-desabilitada.tsx": contagemEDesabilitada,
        }),
      },
      {
        title: "O painel guarda o que foi digitado",
        text: 'Com `keepMounted="visited"` (o padrão), o painel já aberto fica montado e escondido: digite o nome, troque de aba e volte. O painel nunca aberto não monta; `true` monta todos e `false`, só o ativo.',
        example: exampleRef("tabs-manter-montado", { "manter-montado.tsx": manterMontado }),
      },
      {
        title: "Direção por breakpoint",
        text: 'Com `direction={{ base: "horizontal", lg: "vertical" }}`, a lista fica sobre o painel abaixo de 1024px (`lg`) e vai para a esquerda acima, com as setas de cima e de baixo. A vertical também volta à horizontal quando a raiz das Tabs mede menos de 768px (`md`). A troca é por JS, porque muda o `aria-orientation`: no servidor vale a `base`, e a lista muda na hidratação. Troque a largura na barra do quadro.',
        example: exampleRef(
          "tabs-por-breakpoint",
          { "por-breakpoint.tsx": porBreakpoint, "configuracoes.tsx": configuracoes },
          { layout: "app", height: "content" },
        ),
      },
    ],
    events: [
      {
        title: "onValueChange",
        text: "Recebe o `value` da aba escolhida. Com `value`, a tela guarda a aba e pode trocá-la de fora, como o botão Rastrear entrega:",
        example: exampleRef(
          "tabs-controlado",
          { "controlado.tsx": controlado, "pedido.tsx": pedido },
          "wide",
        ),
      },
    ],
    slots: [
      {
        title: "Conteúdo da aba",
        text: 'O slot `tab` recebe `{ tab, active }` e o conteúdo padrão (ícone, rótulo e contagem), para embrulhá-lo: aqui, um selo "Novo". O texto do selo entra no nome acessível. Com `label` em nó, passe o `textValue` (o nome). Para atributos de cada aba (`data-testid`, `onPointerEnter`), use `itemProps`: o kit vence no que ele põe, a classe soma e os eventos encadeiam.',
        example: exampleRef("tabs-selo", { "selo.tsx": selo, "pedido.tsx": pedido }, "wide"),
      },
    ],
    examples: [
      {
        title: "Detalhe do pedido com rota",
        text: "Cada aba com `href` vira o link do app (o `linkRenderer`) e segue sendo uma aba. Com o `currentPath` do `KitProvider`, fica ativa a aba cujo `href` casa a rota, a de `href` mais longo; `exact` faz o Resumo casar só o caminho igual. Aqui as abas vão no `tabs` da `Page`, sob o cabeçalho.",
        example: exampleRef(
          "tabs-detalhe-do-pedido",
          { "detalhe-do-pedido.tsx": detalheDoPedido },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Entra na lista pela aba ativa e sai para o painel." },
      {
        keys: ["←", "→"],
        action: "Na horizontal, passa de aba em aba e traz a aba para a vista.",
      },
      { keys: ["↑", "↓"], action: "Na vertical, passa de aba em aba." },
      { keys: ["Home", "End"], action: "Vai à primeira ou à última aba." },
    ],
    notes: [
      "A lista tem o papel `tablist` com o nome do `label`; cada aba é `tab`, com `aria-selected`, e o painel, `tabpanel`.",
      "Aba com `href` segue com o papel de aba; o link vem do `linkRenderer`.",
      'Os botões de rolar ficam fora da ordem do Tab e têm nome ("Abas anteriores", "Próximas abas").',
      "O ícone é decorativo; a contagem entra no nome da aba.",
    ],
  },
  related: ["Page", "Stepper", "ButtonToggle"],
  whenToUse:
    "Use para seções irmãs da mesma entidade, que a pessoa alterna sem perder o contexto.\n\n- Para etapas em sequência, use o **Stepper**.\n- Para destinos diferentes do app, use a navegação principal (**Drawer**).\n- Para trocar só a forma de ver os mesmos dados, use o **ButtonToggle**.",
});
