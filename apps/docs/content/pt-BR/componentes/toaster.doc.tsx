import { toastParts, type ToastPosition } from "@geminexus/reactify";
import { ToastCard } from "@geminexus/reactify/components/feedback/toast/toast";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import aoFechar from "../../../examples/toaster/ao-fechar.example.tsx?raw";
import arquivarComDesfazer from "../../../examples/toaster/arquivar-com-desfazer.example.tsx?raw";
import duracao from "../../../examples/toaster/duracao.example.tsx?raw";
import envioDeNota from "../../../examples/toaster/envio-de-nota.example.tsx?raw";
import etapas from "../../../examples/toaster/etapas.ts?raw";
import pedidos from "../../../examples/toaster/pedidos.ts?raw";
import promessa from "../../../examples/toaster/promessa.example.tsx?raw";
import tons from "../../../examples/toaster/tons.example.tsx?raw";

const noop = () => {};

// Onde o cartão fica na tela de mentira, por `position`.
const corner: Record<ToastPosition, string> = {
  "top-left": "items-start justify-start",
  "top-center": "items-start justify-center",
  "top-right": "items-start justify-end",
  "bottom-left": "items-end justify-start",
  "bottom-center": "items-end justify-center",
  "bottom-right": "items-end justify-end",
};

// O Uso não monta um segundo host (o provider da página já monta o dele):
// desenha o cartão parado no canto escolhido de uma tela de mentira.
function ToasterNoCanto({ position }: { position: ToastPosition }) {
  return (
    <div
      inert
      className={`flex h-56 w-72 max-w-full rounded-lg border border-border bg-background p-3 ${corner[position]}`}
    >
      <div className="w-56 max-w-full">
        <ToastCard
          tone="neutral"
          title="Pedido #4821 arquivado"
          action={{ label: "Desfazer", onSelect: noop }}
          onDismiss={noop}
        />
      </div>
    </div>
  );
}

export default defineComponentDoc({
  name: "Toaster",
  slug: "toaster",
  category: "feedback",
  summary:
    "O host dos avisos passageiros: o `KitProvider` já o monta, e o app chama `toast()` de qualquer lugar.",
  thumbnail: (
    <div className="flex w-80 flex-col gap-2">
      <ToastCard
        tone="neutral"
        title="Pedido #4821 arquivado"
        action={{ label: "Desfazer", onSelect: noop }}
        onDismiss={noop}
      />
      <ToastCard tone="success" title="Fatura #1093 emitida" onDismiss={noop} />
    </div>
  ),
  thumbnailScale: 0.7,
  usage: {
    component: ToasterNoCanto,
    controls: [
      {
        prop: "position",
        kind: "segment",
        options: [
          "top-left",
          "top-center",
          "top-right",
          "bottom-left",
          "bottom-center",
          "bottom-right",
        ],
      },
    ],
  },
  api: ["Toaster"],
  anatomy: {
    parts: toastParts,
    labels: {
      icon: "Ícone do tom",
      title: "Título",
      description: "Descrição",
      action: "Ação",
      close: "Dispensar (X)",
    },
    render: (classNames) => (
      <div className="w-80">
        <ToastCard
          tone="success"
          title="Fatura #1093 emitida"
          description="Enviada ao cliente por e-mail."
          action={{ label: "Ver fatura", onSelect: noop }}
          classNames={classNames}
          onDismiss={noop}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Tons",
        text: "`toast()` é o aviso neutro, sem ícone; `toast.success`, `toast.info`, `toast.warning` e `toast.error` trazem o ícone do tom. O segundo argumento leva a `description`, abaixo do título.",
        example: exampleRef("toaster-tons", { "tons.tsx": tons }),
      },
      {
        title: "Ação desfazível",
        text: "`action` é uma `ActionConfig`: clicar roda o `onSelect` e dispensa o toast. Com ação, o toast fica ao menos 8 s, para dar tempo de ler e clicar. Arquive um pedido e desfaça.",
        example: exampleRef("toaster-arquivar-com-desfazer", {
          "arquivar-com-desfazer.tsx": arquivarComDesfazer,
          "pedidos.ts": pedidos,
        }),
      },
      {
        title: "Promessa",
        text: "`toast.promise` acompanha uma promessa num toast só: carregando, depois sucesso ou erro, que podem ler o resultado. Devolve a mesma promessa, e a falha fica com o app (`.catch`).",
        example: exampleRef("toaster-promessa", { "promessa.tsx": promessa }),
      },
      {
        title: "Duração e dispensável",
        text: "O toast fica 4 s (o `duration` do `Toaster`); o `duration` da chamada vence, e `Infinity` fica até dispensar. `dismissible: false` tira o X e o gesto de arrastar.",
        example: exampleRef("toaster-duracao", { "duracao.tsx": duracao }),
      },
    ],
    events: [
      {
        title: "onClose",
        text: 'Chamado uma vez, quando o toast sai, com o motivo: `"action"`, `"dismiss"` ou `"timeout"`. Aqui, o cancelamento só vale quando o toast sai sem o Desfazer.',
        example: exampleRef("toaster-ao-fechar", { "ao-fechar.tsx": aoFechar }),
      },
    ],
    examples: [
      {
        title: "Envio de nota com progresso",
        text: "`toast.loading` fica na tela até um toast de mesmo `id` o trocar: cada etapa troca a descrição, com o **Progress**, e o `toast.success` de mesmo `id` fecha a série.",
        example: exampleRef("toaster-envio-de-nota", {
          "envio-de-nota.tsx": envioDeNota,
          "etapas.ts": etapas,
        }),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Chega à ação e ao X do toast." },
      { keys: ["Enter", "Espaço"], action: "Na ação, roda e dispensa; no X, dispensa." },
    ],
    notes: [
      "Cada tom tem ícone e texto (o neutro, só texto): a cor nunca é a única pista.",
      "O X fica visível, além do gesto de arrastar para o lado; `dismissible: false` tira os dois.",
      "No `toast.custom`, o conteúdo é anunciado inteiro; com `title` (texto), só o título é anunciado e o conteúdo segue alcançável pelo Tab.",
      "Abaixo de 600px, o toast ocupa a largura da tela (menos a margem), e só vale o lado de cima ou de baixo de `position`.",
      '`position` aceita um valor por breakpoint (`{ base: "bottom-center", md: "top-right" }`). O `offset` conta a partir da borda livre: o kit soma a app bar, a `BottomNav` e a área segura, então o toast nunca fica sob elas.',
    ],
  },
  // O Uso desenha um cartão parado; o código que o app escreve é o `toast()`
  // (o `KitProvider` já monta o host, e um `<Toaster />` a mais só avisa).
  agent: {
    usage: false,
    extras: [
      {
        name: "toast",
        text: "Aviso passageiro de qualquer ponto do app: `toast()`, `toast.success`, `toast.error` e `toast.promise`, sem montar nada (o `KitProvider` já monta o host). `toast.custom(({ id, close }) => <MeuCartao />, opções)` desenha o cartão inteiro do app e mantém o motor do kit (posição, tempo, pilha, arrasto, anúncio, `onClose`; o mesmo `id` substitui); `title` em texto é o que o leitor de tela anuncia.",
        usage:
          'toast.success("Pedido #4821 salvo", { description: "O cliente recebe o e-mail em instantes." })',
      },
    ],
  },
  related: ["Alert", "Progress"],
  whenToUse:
    'Use para confirmar o que acabou de acontecer ("Pedido salvo") ou avisar uma falha que não bloqueia a tela.\n\n- O `KitProvider` da raiz já monta o host: mude o canto por `toaster={{ position: "top-center" }}` nele. Monte um `<Toaster />` só com `toaster={false}` no provider, ou fora dele.\n- Para um aviso que precisa continuar visível, use o **Alert**.\n- Para uma decisão que exige resposta, use o `confirm()`.',
});
