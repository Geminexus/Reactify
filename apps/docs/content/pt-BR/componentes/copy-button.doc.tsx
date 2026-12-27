import { CopyButton, type CopyButtonProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import avisarAoCopiar from "../../../examples/copy-button/avisar-ao-copiar.example.tsx?raw";
import chaveDeApi from "../../../examples/copy-button/chave-de-api.example.tsx?raw";
import comRotulo from "../../../examples/copy-button/com-rotulo.example.tsx?raw";
import estilos from "../../../examples/copy-button/estilos.example.tsx?raw";
import linkDePagamento from "../../../examples/copy-button/link-de-pagamento.example.tsx?raw";
import rastreio from "../../../examples/copy-button/rastreio.example.tsx?raw";
import valorNaHora from "../../../examples/copy-button/valor-na-hora.example.tsx?raw";

const trackingCode = "BR482715930PT";

// O Uso desenha o código de rastreio ao lado do botão que o copia.
function CodigoDeRastreio(props: Omit<CopyButtonProps, "value">) {
  return (
    <div className="flex items-center gap-2 text-ui">
      <span className="text-muted-foreground">Rastreio</span>
      <code className="font-mono font-medium">{trackingCode}</code>
      <CopyButton {...props} value={trackingCode} aria-label="Copiar código de rastreio" />
    </div>
  );
}

export default defineComponentDoc({
  name: "CopyButton",
  slug: "copy-button",
  category: "contencao",
  summary:
    "Botão que copia um texto e confirma ali mesmo: o ícone vira ✓ por um instante e o leitor de tela ouve a confirmação. Só ícone, ou com rótulo.",
  thumbnail: (
    <div className="flex w-64 items-center gap-2 rounded-lg border border-border bg-card py-2 ps-3 pe-2 text-ui">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-meta text-muted-foreground">Código de rastreio</span>
        <code className="font-mono font-medium">{trackingCode}</code>
      </div>
      <CopyButton value={trackingCode} aria-label="Copiar código de rastreio" />
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: CodigoDeRastreio,
    codeProps: {
      value: "order.trackingCode",
      "aria-label": '"Copiar código de rastreio"',
    },
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["text", "outlined", "tonal", "flat"],
        initial: "text",
        initialIsDefault: true,
      },
      {
        prop: "color",
        kind: "color",
        options: ["neutral", "primary", "success"],
        initial: "neutral",
      },
      {
        prop: "disabled",
        kind: "switch",
        label: "disabled (motivo)",
        on: {
          value: "O código sai quando a transportadora coletar o pedido.",
          code: '"O código sai quando a transportadora coletar o pedido."',
        },
      },
    ],
  },
  api: ["CopyButton"],
  guide: {
    props: [
      {
        title: "Só ícone, com o nome do que copia",
        text: "Sem `children`, o botão é só o ícone, e o `aria-label` é o nome dele. Numa lista, diga o que cada um copia: vários botões “Copiar” iguais não ajudam quem navega pelo leitor de tela.",
        example: exampleRef("copy-button-rastreio", { "rastreio.tsx": rastreio }),
      },
      {
        title: "Com rótulo",
        text: 'Com `children`, o botão ganha o rótulo ao lado do ícone, e `size` (<ApiValues of="CopyButton.size" />, padrão <ApiDefault of="CopyButton.size" />) passa a valer. Ao copiar, o rótulo dá lugar ao ✓ e à confirmação, sem mudar a largura do botão.',
        example: exampleRef("copy-button-com-rotulo", { "com-rotulo.tsx": comRotulo }),
      },
      {
        title: "Estilo do Button",
        text: "A peça é um `Button`: aceita `variant`, `color`, `rounded`, `disabled` (com o motivo) e as outras props de estilo dele. Sem `variant`, o botão é `text`, discreto ao lado do valor.",
        example: exampleRef("copy-button-estilos", { "estilos.tsx": estilos }),
      },
      {
        title: "Valor lido na hora",
        text: "`value` aceita uma função, chamada no clique: serve ao texto que muda com a tela (o link com os filtros, o conteúdo de um campo) sem guardar outro estado.",
        example: exampleRef("copy-button-valor-na-hora", { "valor-na-hora.tsx": valorNaHora }),
      },
    ],
    events: [
      {
        title: "onCopy e onError",
        text: "`onCopy` roda depois de copiar, com o texto; `onError`, quando a área de transferência recusa (sem permissão, página sem HTTPS). O ✓ já confirma: use o `onCopy` quando há algo a mais para dizer ou registrar. `timeout` muda quanto o ✓ fica à vista.",
        example: exampleRef("copy-button-avisar-ao-copiar", {
          "avisar-ao-copiar.tsx": avisarAoCopiar,
        }),
      },
    ],
    examples: [
      {
        title: "Link de pagamento num cartão",
        text: "A ação principal do cartão é copiar: o botão vai nas `actions`, com rótulo e no estilo `flat`.",
        example: exampleRef("copy-button-link-de-pagamento", {
          "link-de-pagamento.tsx": linkDePagamento,
        }),
      },
      {
        title: "Chave de API num campo só leitura",
        text: "O valor fica num `TextField` com `readonly`, que a pessoa também pode selecionar, e o botão entra no fim do campo, pelo slot `appendInner`.",
        example: exampleRef("copy-button-chave-de-api", { "chave-de-api.tsx": chaveDeApi }),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Enter", "Espaço"], action: "Copia o texto." }],
    notes: [
      "É um botão de verdade. Só ícone, o nome vem do `aria-label` (sem ele, o texto de `messages.copy`); com rótulo, do próprio rótulo.",
      "A confirmação é anunciada ao leitor de tela pelo próprio botão, sem tirar o foco dele; a falha também é anunciada.",
      "O ✓ não é o único sinal: o anúncio acompanha a troca do ícone.",
      "A área de transferência só existe em contexto seguro (HTTPS ou localhost). Fora dele, a cópia falha, o `onError` é chamado e o console avisa em desenvolvimento.",
    ],
  },
  agent: {
    usage: '<CopyButton value={order.trackingCode} aria-label="Copiar código de rastreio" />',
  },
  related: ["Button", "CodeBlock", "TruncatedText"],
  whenToUse:
    "Use ao lado de um valor que a pessoa leva para outro lugar: código de rastreio, link de pagamento, chave de API, cupom, chave Pix.\n\n- Para copiar a partir de outra peça (um item de menu, uma linha da tabela), use o `useCopy`, que dá `copy` e `copied`.\n- Para um bloco de código, o **CodeBlock** já traz o botão de copiar.\n- Não use para valores que a pessoa só lê: o botão a mais vira ruído.",
});
