import { Alert, alertParts, Button, type AlertProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import acoes from "../../../examples/alert/acoes.example.tsx?raw";
import cores from "../../../examples/alert/cores.example.tsx?raw";
import densidadeEFaixa from "../../../examples/alert/densidade-e-faixa.example.tsx?raw";
import dispensavel from "../../../examples/alert/dispensavel.example.tsx?raw";
import fatura from "../../../examples/alert/fatura.ts?raw";
import faturaRecusada from "../../../examples/alert/fatura-recusada.example.tsx?raw";
import icones from "../../../examples/alert/icones.example.tsx?raw";
import tonsEVariantes from "../../../examples/alert/tons-e-variantes.example.tsx?raw";

// O Uso desenha o aviso com o título fixo; os controles mudam o resto.
function PedidoEmSeparacao(props: Omit<AlertProps, "title">) {
  return (
    <div className="w-full max-w-md">
      <Alert {...props} title="Pedido em separação" />
    </div>
  );
}

export default defineComponentDoc({
  name: "Alert",
  slug: "alert",
  category: "feedback",
  summary:
    "Aviso fixo na página, com ícone e texto em cada tom: o que aconteceu, o próximo passo e, se preciso, as ações.",
  thumbnail: (
    <div className="flex w-96 flex-col gap-2">
      <Alert tone="warning" title="Estoque baixo">
        Restam 3 unidades da cadeira ergonômica.
      </Alert>
      <Alert tone="success" title="Fatura paga" />
    </div>
  ),
  thumbnailScale: 0.6,
  usage: {
    component: PedidoEmSeparacao,
    children: "O pedido #4821 sai do estoque amanhã às 9h.",
    codeProps: { title: '"Pedido em separação"' },
    controls: [
      {
        prop: "tone",
        kind: "segment",
        options: ["info", "success", "warning", "danger"],
      },
      { prop: "variant", kind: "segment", options: ["tonal", "outlined", "flat"] },
      { prop: "density", kind: "segment", options: ["compact", "default", "comfortable"] },
      {
        prop: "border",
        kind: "switch",
        label: 'border="start"',
        on: { value: "start" },
      },
      { prop: "closable", kind: "switch" },
    ],
  },
  api: ["Alert"],
  anatomy: {
    parts: alertParts,
    labels: {
      icon: "Ícone do tom",
      title: "Título",
      content: "Detalhe",
      actions: "Ações",
      close: "Dispensar (X)",
    },
    render: (classNames) => (
      <Alert
        tone="danger"
        title="Pagamento recusado"
        closable
        classNames={classNames}
        actions={
          <Button size="sm" variant="outlined" color="currentColor">
            Trocar cartão
          </Button>
        }
      >
        O banco recusou o cartão final 4242.
      </Alert>
    ),
  },
  guide: {
    props: [
      {
        title: "Tom e variante",
        text: "O `tone` escolhe o ícone, a cor e o anúncio; o padrão é `info`. A `variant` é a superfície: `tonal` (padrão), `outlined` ou `flat`. Troque a variante acima dos quatro tons.",
        example: exampleRef("alert-tons-e-variantes", {
          "tons-e-variantes.tsx": tonsEVariantes,
        }),
      },
      {
        title: "Cor",
        text: '`color` troca só a cor: outro tom do kit (`primary`, `neutral`, `progress`) ou uma cor CSS (`color="#0F766E"`). O ícone e o anúncio continuam os do `tone`; com cor livre, o contraste fica com quem passa a cor.',
        example: exampleRef("alert-cores", { "cores.tsx": cores }),
      },
      {
        title: "Ícone",
        text: "`icon` troca o ícone do tom por qualquer `ReactNode`; `icon={false}` o tira. Sem ícone, o texto precisa dizer o tom sozinho. Para o app inteiro, `slots.icon` (no `KitDefaults`, chave `Alert`) recebe o `tone` e o `renderDefault`; `slots.title` e `slots.close` trocam o título e o X da mesma forma.",
        example: exampleRef("alert-icones", { "icones.tsx": icones }),
      },
      {
        title: "Ações",
        text: 'Botões em `actions` ficam abaixo do texto; com `color="currentColor"`, herdam a cor do aviso em qualquer variante. Em função, `actions` recebe `close`, e a ação fecha o aviso sem estado no app:',
        example: exampleRef("alert-acoes", { "acoes.tsx": acoes }),
      },
      {
        title: "Dispensável",
        text: "Com `closable`, aparece o X e arrastar para o lado (além de 80px) também fecha. O aviso some sozinho; o `onExited`, no fim da saída, é a hora de tirá-lo da lista. Feche os três e mostre de novo.",
        example: exampleRef("alert-dispensavel", { "dispensavel.tsx": dispensavel }),
      },
      {
        title: "Densidade e faixa lateral",
        text: '`density="compact"` tira respiro para uma lista de avisos, e `border="start"` põe a faixa de 4px na cor sólida do tom. `density` aceita valor por breakpoint (`{ mobile: "compact" }`).',
        example: exampleRef("alert-densidade-e-faixa", {
          "densidade-e-faixa.tsx": densidadeEFaixa,
        }),
      },
    ],
    examples: [
      {
        title: "Fatura com pagamento recusado",
        text: "O aviso de erro no topo do detalhe, com a ação que resolve, e um aviso informativo dispensável logo abaixo.",
        example: exampleRef(
          "alert-fatura-recusada",
          { "fatura-recusada.tsx": faturaRecusada, "fatura.ts": fatura },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa pelas ações e pelo X, na ordem." },
      { keys: ["Enter", "Espaço"], action: "No X, fecha o aviso; o foco vai ao próximo elemento." },
    ],
    notes: [
      '`danger` e `warning` são anunciados na hora (`role="alert"`); `info` e `success`, com calma (`role="status"`).',
      "Todo tom tem ícone e texto: a cor nunca é a única pista.",
      "O nome do X sai das mensagens do kit (“Dispensar aviso”) ou de `dismissLabel`.",
      "Ao fechar, o foco que estava dentro do aviso vai ao próximo elemento focável, e não cai no `body`.",
    ],
  },
  related: ["QueryState", "Toaster"],
  whenToUse:
    "Use para algo que continua valendo enquanto a pessoa está na tela: um bloqueio, um prazo, um pagamento recusado.\n\n- Para confirmar uma ação que acabou de acontecer, use o `toast()`.\n- Para o erro de uma busca de dados, deixe o **QueryState** mostrar.",
});
