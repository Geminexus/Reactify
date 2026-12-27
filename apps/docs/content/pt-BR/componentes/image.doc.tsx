import { Image, type ImageProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import ampliar from "../../../examples/image/ampliar.example.tsx?raw";
import { banner, products } from "../../../examples/image/products";
import productsSource from "../../../examples/image/products.ts?raw";
import proporcoes from "../../../examples/image/proporcoes.example.tsx?raw";
import reserva from "../../../examples/image/reserva.example.tsx?raw";
import vitrine from "../../../examples/image/vitrine.example.tsx?raw";

const [caneca, mochila] = products;

// O preview com o `alt` e a largura do código (`className="w-48"`): sem ela,
// a caixa toma a coluna inteira.
function ImagemDoUso(props: ImageProps) {
  return <Image {...props} alt="Caneca de cerâmica 350 ml" className="w-48" />;
}

export default defineComponentDoc({
  name: "Image",
  slug: "image",
  category: "dados",
  summary:
    "Imagem com a caixa reservada antes de carregar, entrada suave e uma reserva no mesmo tamanho quando não há foto ou ela falha.",
  thumbnail: (
    <div className="grid w-72 grid-cols-3 gap-3">
      <Image src={banner} alt="" aspect="video" rounded="lg" className="col-span-3" />
      <Image src={caneca.photo} alt="" aspect="square" rounded="lg" />
      <Image src={mochila.photo} alt="" aspect="square" rounded="lg" />
      <Image alt="" aspect="square" rounded="lg" />
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: ImagemDoUso,
    codeProps: { src: "produto.foto", alt: '"Caneca de cerâmica 350 ml"', className: '"w-48"' },
    controls: [
      {
        prop: "src",
        kind: "switch",
        label: "src (foto)",
        initial: true,
        on: { value: caneca.photo, code: "produto.foto" },
      },
      {
        prop: "aspect",
        kind: "segment",
        options: ["auto", "square", "photo", "portrait", "video"],
        initial: "square",
      },
      { prop: "fit", kind: "segment", options: ["cover", "contain"], initial: "cover" },
      { prop: "rounded", kind: "segment", options: ["none", "md", "xl", "full"], initial: "xl" },
    ],
  },
  api: ["Image"],
  guide: {
    props: [
      {
        title: "Proporção",
        text: 'O padrão é <ApiDefault of="Image.aspect" />: a caixa segue a imagem, ou a proporção de `width` e `height` quando os dois vêm. `square`, `photo` (4:3), `portrait` (3:4) e `video` (16:9) reservam a caixa antes da imagem chegar, sobre o fundo neutro. Sem `aspect` nem `width` e `height`, não há o que reservar: a caixa só aparece com a imagem. `width` e `height` dão só a proporção; a largura vem do `className` ou do pai. Aceita valor por breakpoint.',
        example: exampleRef("image-proporcoes", {
          "proporcoes.tsx": proporcoes,
          "products.ts": productsSource,
        }),
      },
      {
        title: "Reserva",
        text: "Sem `src` ou com erro, a placa neutra com o ícone `image` do provider toma a caixa, no mesmo tamanho, e é lida pelo `alt`. `fallback` troca a placa; em função, recebe o `renderDefault` para somar um texto ao ícone. `fallbackColor` pinta a placa inteira numa cor (a capa de um álbum sem foto).",
        example: exampleRef("image-reserva", {
          "reserva.tsx": reserva,
          "products.ts": productsSource,
        }),
      },
      {
        title: "Ampliar",
        text: "Com `zoom`, clicar na imagem (ou Enter nela) a abre em tela cheia, no [Lightbox](/componentes/lightbox), que só é baixado na primeira abertura. `zoomSrc` aponta a versão em alta e `caption` é a legenda. Várias imagens com `zoom` dentro de um `LightboxGroup` viram uma galeria só. A imagem que falhou não amplia.",
        example: exampleRef("image-ampliar", {
          "ampliar.tsx": ampliar,
          "products.ts": productsSource,
        }),
      },
    ],
    examples: [
      {
        title: "Vitrine",
        text: 'A capa de um `Card` e a grade de produtos. A imagem do topo passa `loading="eager"` e `fetchPriority="high"`; as outras carregam preguiçosas. Com o nome escrito ao lado, `alt=""`.',
        example: exampleRef("image-vitrine", {
          "vitrine.tsx": vitrine,
          "products.ts": productsSource,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      '`alt` é obrigatório: o texto da imagem, ou `""` quando o texto ao lado já diz.',
      "Com erro ou sem `src`, a reserva é uma imagem com o nome do `alt`; o conteúdo dela fica fora da leitura.",
      "A entrada por opacidade some com o movimento reduzido.",
      "Com `zoom`, um botão cobre a imagem e se chama “Ampliar: ” mais o `alt`; é ele que recebe o foco, o Enter e o toque.",
      "A raiz leva `ref` e as props nativas, e expõe `data-loading` enquanto a imagem carrega no cliente (o HTML do servidor não esconde a imagem) e `data-error` com a reserva à vista.",
    ],
  },
  related: ["Card", "Avatar", "Lightbox"],
  whenToUse:
    "Use para a foto de um produto, a capa de um cartão ou a imagem de um conteúdo, quando a caixa precisa existir antes da imagem chegar.\n\n- Para a foto de uma pessoa ou o logo de uma marca, use o **Avatar**.\n- Para um ícone, use o ícone direto, sem caixa nem reserva.",
});
