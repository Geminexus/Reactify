import { Rating, ratingParts, type RatingProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import avaliacoesDeClientes from "../../../examples/rating/avaliacoes-de-clientes.example.tsx?raw";
import avaliarEntrega from "../../../examples/rating/avaliar-entrega.example.tsx?raw";
import controlado from "../../../examples/rating/controlado.example.tsx?raw";
import formulario from "../../../examples/rating/formulario.example.tsx?raw";
import mediaDoProduto from "../../../examples/rating/media-do-produto.example.tsx?raw";
import soLeitura from "../../../examples/rating/so-leitura.example.tsx?raw";
import tamanhoECor from "../../../examples/rating/tamanho-e-cor.example.tsx?raw";

// O Uso começa com 4 estrelas; no modo `readonly`, mostra a média 4,5.
function NotaDaEntrega({
  readonly,
  ...props
}: Pick<RatingProps, "readonly" | "disabled" | "size" | "color">) {
  return readonly ? (
    <Rating {...props} readonly value={4.5} label="Nota da entrega" />
  ) : (
    <Rating {...props} defaultValue={4} label="Nota da entrega" />
  );
}

export default defineComponentDoc({
  name: "Rating",
  slug: "rating",
  category: "selecao",
  summary:
    "Nota em estrelas: a pessoa escolhe, com mouse, toque ou teclado, ou a peça só mostra a nota, com fração.",
  thumbnail: (
    <div className="flex flex-col items-center gap-2">
      <Rating readonly size="lg" value={4.5} />
      <span className="text-meta text-muted-foreground">4,5 de 5, em 320 avaliações</span>
    </div>
  ),
  usage: {
    component: NotaDaEntrega,
    codeProps: { label: '"Nota da entrega"', defaultValue: "4" },
    controls: [
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"], initial: "md" },
      {
        prop: "color",
        kind: "color",
        options: ["warning", "primary", "success", "danger", "neutral"],
        initial: "warning",
      },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["Rating"],
  anatomy: {
    parts: ratingParts,
    labels: {
      root: "Raiz (o grupo)",
      item: "Estrela (a opção)",
      icon: "Ícone",
      fill: "Parte cheia",
    },
    render: (classNames) => (
      <Rating size="lg" defaultValue={3} label="Nota" classNames={classNames} />
    ),
  },
  guide: {
    props: [
      {
        title: "Escolher e limpar",
        text: 'Sem `readonly`, a pessoa escolhe a nota: `value` com `onValueChange` controla, e `defaultValue` (padrão <ApiDefault of="Rating.defaultValue" />, nenhuma) dá a nota de início sem controlar. Clicar de novo na estrela da nota limpa, e o `onValueChange` recebe `0`.',
        example: exampleRef("rating-controlado", { "controlado.tsx": controlado }),
      },
      {
        title: "Só leitura, com fração",
        text: "Com `readonly`, a peça só mostra: a média de um produto, a nota de um depoimento. O `value` aceita fração, e a estrela enche na proporção. Para o leitor de tela é uma imagem com o texto da nota, formatado pelo `locale` do `KitProvider`.",
        example: exampleRef("rating-so-leitura", { "so-leitura.tsx": soLeitura }),
      },
      {
        title: "Tamanho, cor e escala",
        text: '`size` é <ApiValues of="Rating.size" /> (padrão <ApiDefault of="Rating.size" />). `color` aceita um tom do kit ou uma cor CSS (padrão <ApiDefault of="Rating.color" />, o âmbar das estrelas). `max` é a quantidade de estrelas (padrão <ApiDefault of="Rating.max" />).',
        example: exampleRef("rating-tamanho-e-cor", { "tamanho-e-cor.tsx": tamanhoECor }),
      },
      {
        title: "Formulário nativo e desabilitado",
        text: "Com `name`, a nota vai num campo oculto e segue no envio do formulário. `disabled` mantém a nota à vista e não aceita escolha.",
        example: exampleRef("rating-formulario", { "formulario.tsx": formulario }),
      },
    ],
    examples: [
      {
        title: "Avaliar uma entrega",
        text: "A nota grande, a legenda que acompanha a escolha e um comentário opcional. O botão só libera com uma nota, e diz o motivo enquanto está desabilitado.",
        example: exampleRef("rating-avaliar-entrega", { "avaliar-entrega.tsx": avaliarEntrega }),
      },
      {
        title: "Média de um produto",
        text: "A média em número grande, as estrelas com a fração e a contagem de avaliações embaixo; as barras mostram quantas avaliações cada nota recebeu.",
        example: exampleRef("rating-media-do-produto", { "media-do-produto.tsx": mediaDoProduto }),
      },
      {
        title: "Avaliações de clientes",
        text: 'Em lista, a nota de cada avaliação fica pequena (`size="sm"`) entre o nome e o texto.',
        example: exampleRef("rating-avaliacoes-de-clientes", {
          "avaliacoes-de-clientes.tsx": avaliacoesDeClientes,
        }),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action: "Entra no grupo, na estrela da nota (ou na primeira, sem nota), e sai dele.",
      },
      { keys: ["→", "↑"], action: "Aumenta a nota em uma estrela." },
      { keys: ["←", "↓"], action: "Diminui a nota em uma estrela; da primeira, limpa." },
      { keys: ["Home", "End"], action: "Vai à menor e à maior nota." },
      {
        keys: ["Enter", "Espaço"],
        action: "Escolhe a estrela em foco; na estrela da nota, limpa.",
      },
    ],
    notes: [
      "Interativo, é um grupo de opções (`radiogroup`), com uma parada de Tab; cada estrela é uma opção com o nome da contagem (“4 estrelas”).",
      "O `label` é o nome do grupo (“Avalie a entrega”). Sem ele, o grupo usa um nome genérico das `messages`: passe sempre que houver mais de uma nota na tela.",
      'Com `readonly`, a peça é uma imagem (`role="img"`) com o texto da nota (“4,5 de 5”), precedido do `label` quando há; não recebe foco.',
      "A cor não é o único sinal: a estrela cheia e a vazia diferem pelo preenchimento. Quando a nota decide algo, mostre também o número.",
    ],
  },
  related: ["SliderField", "RadioField", "Testimonial"],
  whenToUse:
    "Use para uma nota numa escala curta: avaliar uma entrega, um atendimento, um produto; ou para mostrar a média das avaliações.\n\n- Para uma escala longa ou contínua (0 a 100), use o **SliderField**.\n- Para escolher entre opções com nome (Ruim, Regular, Boa), use o **RadioField**.\n- Para gostei ou não gostei, use dois botões ou o **ButtonToggle**.",
});
