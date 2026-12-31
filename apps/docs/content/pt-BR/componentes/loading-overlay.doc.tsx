import { LoadingOverlay, loadingOverlayParts, type LoadingOverlayProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import indicador from "../../../examples/loading-overlay/indicador.example.tsx?raw";
import salvar from "../../../examples/loading-overlay/salvar.example.tsx?raw";
import veu from "../../../examples/loading-overlay/veu.example.tsx?raw";

// O conteúdo coberto, nos quadros desta página.
function Pedido() {
  return (
    <div className="flex flex-col gap-1 p-4 text-body">
      <span className="text-ui">Pedido 1042</span>
      <span className="text-muted-foreground">3 itens, R$ 248,90</span>
      <span className="text-muted-foreground">Entrega prevista para sexta-feira</span>
    </div>
  );
}

// O véu do quadro de Uso: sempre à vista, os controles mudam o resto.
function VeuDoPedido(props: LoadingOverlayProps) {
  return (
    <LoadingOverlay
      {...props}
      loading
      delay={0}
      label="Salvando o pedido"
      className="w-64 rounded-lg border border-border"
    >
      <Pedido />
    </LoadingOverlay>
  );
}

export default defineComponentDoc({
  name: "LoadingOverlay",
  slug: "loading-overlay",
  category: "feedback",
  summary:
    "O véu de carregamento sobre um trecho da tela: cobre o conteúdo com o indicador enquanto a operação corre, sem tirar nada do lugar.",
  thumbnail: (
    <LoadingOverlay loading delay={0} className="w-56 rounded-lg border border-border">
      <Pedido />
    </LoadingOverlay>
  ),
  usage: {
    component: VeuDoPedido,
    children: "<OrderSummary />",
    codeProps: { loading: "{saving}", label: '"Salvando o pedido"' },
    controls: [{ prop: "backdrop", kind: "segment", options: ["scrim", "blur", "opaque"] }],
  },
  api: ["LoadingOverlay"],
  anatomy: {
    parts: loadingOverlayParts,
    labels: {
      root: "Raiz",
      content: "Conteúdo coberto",
      overlay: "Véu",
      indicator: "Indicador com o texto",
      label: "Texto",
    },
    render: (classNames) => (
      <LoadingOverlay
        loading
        delay={0}
        label="Salvando o pedido"
        classNames={classNames}
        className="w-64 rounded-lg border border-border"
      >
        <Pedido />
      </LoadingOverlay>
    ),
  },
  guide: {
    props: [
      {
        title: "Cobrir enquanto salva",
        text: 'Envolva o trecho e ligue `loading`. O conteúdo fica no lugar, inerte (sem foco nem clique) desde o primeiro instante, e o véu aparece depois do `delay` (padrão <ApiDefault of="LoadingOverlay.delay" /> ms): a operação que termina antes disso não pisca a tela. `label` diz o que está em andamento, sob o indicador e para o leitor de tela. O véu segue o raio da raiz: passe o do conteúdo no `className`.',
        example: exampleRef("loading-overlay-salvar", { "salvar.tsx": salvar }),
      },
      {
        title: "O véu",
        text: '`backdrop` é <ApiValues of="LoadingOverlay.backdrop" />: `scrim` deixa o conteúdo visível por baixo, `blur` o desfoca e `opaque` o cobre por inteiro, para quando o que está embaixo vai mudar e não deve ser lido. `fullscreen` prende o véu à janela, para a operação que trava o app todo: nesse caso, envolva o app inteiro, para tudo ficar inerte.',
        example: exampleRef("loading-overlay-veu", { "veu.tsx": veu }),
      },
    ],
    examples: [
      {
        title: "Com andamento medido",
        text: "`indicator` troca o giro por outro desenho. Quando dá para medir o quanto falta, o `Progress` em anel mostra o valor.",
        example: exampleRef("loading-overlay-indicador", { "indicador.tsx": indicador }),
      },
    ],
  },
  a11y: {
    notes: [
      "Enquanto `loading`, a raiz tem `aria-busy` e o conteúdo fica `inert`: sai da ordem do Tab e do leitor de tela, e um segundo clique não repete o envio.",
      "O leitor de tela ouve o `label` (ou o “Carregando” do idioma) uma vez, quando o véu aparece, pela região viva do kit.",
      "O véu entra em 220ms e sai em 150ms; no movimento reduzido, troca direto e o indicador fica parado.",
      "O foco que estava dentro do conteúdo se perde quando ele fica inerte: ao terminar, devolva o foco a quem disparou a operação, se a tela seguir a mesma.",
    ],
  },
  related: ["Spinner", "Skeleton", "QueryState", "Progress"],
  whenToUse:
    "Use quando um trecho que já está na tela fica à espera de uma operação: salvar um formulário, recalcular um painel, importar um arquivo.\n\n- Na primeira carga, quando ainda não há conteúdo, use o **Skeleton** ou o **QueryState**.\n- Num botão que espera, use o `loading` do **Button**; o véu é para quando o resto do trecho também não pode ser mexido.\n- Na recarga de uma tabela com dado na tela, a **DataTable** já tem a barra de recarga e mantém as linhas à vista.",
});
