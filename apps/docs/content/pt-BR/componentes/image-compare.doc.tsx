import { ImageCompare, imageCompareParts, type ImageCompareProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import conteudo from "../../../examples/image-compare/conteudo.example.tsx?raw";
import controlada from "../../../examples/image-compare/controlada.example.tsx?raw";
import { productPhoto, stockPlan } from "../../../examples/image-compare/photos";
import photosSource from "../../../examples/image-compare/photos.ts?raw";
import tratamento from "../../../examples/image-compare/tratamento.example.tsx?raw";
import vertical from "../../../examples/image-compare/vertical.example.tsx?raw";

// A comparação do quadro de Uso: as fotos são fixas, os controles mudam o resto.
function ComparacaoDoUso(props: Omit<ImageCompareProps, "before" | "after">) {
  return (
    <ImageCompare
      {...props}
      before={productPhoto.before}
      after={productPhoto.after}
      className="w-full max-w-md"
    />
  );
}

export default defineComponentDoc({
  name: "ImageCompare",
  slug: "image-compare",
  category: "dados",
  summary:
    "A comparação antes e depois: duas imagens sobrepostas e uma divisa que a pessoa arrasta, toca ou move pelo teclado para revelar uma ou outra.",
  thumbnail: (
    <ImageCompare
      before={{ ...stockPlan.before, alt: "" }}
      after={{ ...stockPlan.after, alt: "" }}
      aspect="photo"
      rounded="lg"
      beforeLabel={null}
      afterLabel={null}
      className="w-64"
    />
  ),
  usage: {
    component: ComparacaoDoUso,
    codeProps: { before: "{foto.antes}", after: "{foto.depois}" },
    controls: [
      {
        prop: "orientation",
        kind: "segment",
        options: ["horizontal", "vertical"],
        initial: "horizontal",
      },
      {
        prop: "aspect",
        kind: "segment",
        options: ["video", "photo", "square"],
        initial: "video",
      },
      { prop: "rounded", kind: "segment", options: ["none", "lg", "xl"], initial: "xl" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["ImageCompare"],
  anatomy: {
    parts: imageCompareParts,
    labels: {
      root: "Raiz (a caixa)",
      before: "Lado de antes",
      after: "Lado de depois",
      divider: "Fio da divisa",
      handle: "Alça",
      label: "Rótulo de cada lado",
    },
    render: (classNames) => (
      <ImageCompare
        before={productPhoto.before}
        after={productPhoto.after}
        aspect="video"
        rounded="lg"
        classNames={classNames}
        className="w-80"
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Antes e depois",
        text: "`before` e `after` são os dois lados: cada um é uma imagem (`{ src, alt }`, desenhada pela `Image` do kit, com a reserva e a entrada dela) ou um nó. O antes fica no início e o depois no fim. A divisa segue o ponteiro na alça ou em qualquer ponto da caixa; no celular, o dedo que desliza de lado move a divisa e o que desliza para cima ou para baixo continua rolando a página. `aspect` reserva a caixa antes de as imagens chegarem (`square`, `photo`, `portrait` ou `video`, como na `Image`, também por breakpoint); no `auto`, ela segue o lado de depois.",
        example: exampleRef("image-compare-tratamento", {
          "tratamento.tsx": tratamento,
          "photos.ts": photosSource,
        }),
      },
      {
        title: "Na vertical, com rótulos próprios",
        text: '`orientation="vertical"` põe o antes em cima e o depois embaixo, e a divisa anda na vertical (aí é o dedo de lado que rola a página). `beforeLabel` e `afterLabel` trocam o “Antes” e o “Depois” do idioma; `null` tira o rótulo. Cada rótulo some quando a divisa passa por cima dele. `defaultValue` é a posição inicial, de 0 a 100: quanto do lado de antes está à vista.',
        example: exampleRef("image-compare-vertical", {
          "vertical.tsx": vertical,
          "photos.ts": photosSource,
        }),
      },
      {
        title: "Posição controlada",
        text: "`value` com `onValueChange` deixa a posição com o app: um botão leva a divisa a uma ponta, um texto mostra o quanto está à vista. Quando a posição muda de fora (ou por clique e teclado), a divisa desliza na duração rápida; arrastada, segue o ponteiro sem atraso.",
        example: exampleRef("image-compare-controlada", {
          "controlada.tsx": controlada,
          "photos.ts": photosSource,
        }),
      },
    ],
    examples: [
      {
        title: "Qualquer conteúdo",
        text: "Os lados aceitam nó: duas versões de uma etiqueta, de um gráfico, de um trecho de tela. Com nó, o `aspect` dá o tamanho da caixa e cada lado a preenche. Sem imagem não há `alt`: o `label` da alça diz o que está sendo comparado.",
        example: exampleRef("image-compare-conteudo", { "conteudo.tsx": conteudo }),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Uma parada: a alça." },
      {
        keys: ["←", "→"],
        action:
          "Levam a divisa de 1 em 1 (na vertical, ↑ e ↓). Da direita para a esquerda, os lados se invertem junto com a tela.",
      },
      { keys: ["Shift", "←", "→"], action: "Com Shift, de 10 em 10." },
      { keys: ["PageUp", "PageDown"], action: "De 10 em 10." },
      { keys: ["Home", "End"], action: "Só o depois à vista; só o antes à vista." },
    ],
    notes: [
      'A alça é um `role="slider"` com nome (o `label`, ou “Comparar antes e depois” do idioma) e a posição em palavras (“30% de antes, 70% de depois”).',
      "Cada imagem tem o próprio `alt`, obrigatório: quem não vê a tela compara pelos dois nomes. Diga neles o que muda de uma para a outra.",
      "A alça tem 44px de alvo de toque e contorno de foco; o fio leva um contorno fino para aparecer sobre foto clara e sobre foto escura.",
      "No movimento reduzido, a divisa troca de posição sem deslizar.",
      "`disabled` prende a divisa e tira a alça da ordem do Tab.",
    ],
  },
  related: ["Image", "Carousel", "Lightbox", "SliderField"],
  whenToUse:
    "Use para mostrar a mesma coisa em dois momentos, no mesmo enquadramento: a foto antes e depois do tratamento, a planta antes e depois da reforma, a tela antiga e a nova.\n\n- Para várias imagens em sequência, use o **Carousel**; para ampliar uma imagem, o `zoom` da **Image** (o **Lightbox**).\n- As duas imagens precisam ter a mesma proporção e o mesmo enquadramento: a peça as sobrepõe, não as alinha.\n- Para escolher um valor numa faixa, use o campo `slider` do formulário: aqui a divisa só revela, não é um valor do app.",
});
