import { Button, Image, Lightbox, type LightboxProps } from "@geminexus/reactify";
import { ImagesIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import abrirPorBotao from "../../../examples/lightbox/abrir-por-botao.example.tsx?raw";
import { backpackPhotos } from "../../../examples/lightbox/fotos";
import fotos from "../../../examples/lightbox/fotos.ts?raw";
import galeriaDeProduto from "../../../examples/lightbox/galeria-de-produto.example.tsx?raw";
import umaImagem from "../../../examples/lightbox/uma-imagem.example.tsx?raw";

// O Uso abre a galeria por um botão: a peça só aparece aberta, em tela cheia.
function GaleriaDoUso(props: Pick<LightboxProps, "loop">) {
  return (
    <Lightbox
      {...props}
      label="Fotos da mochila de lona"
      items={backpackPhotos}
      trigger={
        <Button variant="outlined" prependIcon={<ImagesIcon aria-hidden />}>
          Ver as fotos
        </Button>
      }
    />
  );
}

export default defineComponentDoc({
  name: "Lightbox",
  slug: "lightbox",
  category: "contencao",
  summary:
    "A imagem em tela cheia sobre o fundo escuro: uma foto ampliada, ou a galeria com setas, gesto, contador e legenda.",
  thumbnail: (
    <div className="grid w-72 grid-cols-2 gap-2">
      {backpackPhotos.map((photo) => (
        <Image key={photo.id} src={photo.thumb} alt="" aspect="photo" rounded="lg" />
      ))}
    </div>
  ),
  thumbnailScale: 0.7,
  usage: {
    component: GaleriaDoUso,
    codeProps: {
      label: '"Fotos da mochila de lona"',
      items: "photos",
      trigger: "<Button>Ver as fotos</Button>",
    },
    controls: [{ prop: "loop", kind: "switch" }],
  },
  api: ["Lightbox", "LightboxGroup"],
  guide: {
    props: [
      {
        title: "Uma imagem só",
        text: "Para ampliar uma foto, basta o `zoom` na `Image`: clicar (ou Enter nela) abre a imagem em tela cheia, sem estado no app. `zoomSrc` é a versão em alta que a galeria abre (a página carrega só a miniatura) e `caption`, a legenda. Com uma imagem, não há setas nem contador.",
        example: exampleRef("lightbox-uma-imagem", {
          "uma-imagem.tsx": umaImagem,
          "fotos.ts": fotos,
        }),
      },
      {
        title: "Abrir por botão e lembrar a posição",
        text: "`trigger` é o elemento que abre a galeria; o foco volta a ele ao fechar. `index` e `onIndexChange` deixam a foto à vista com o app (também há `defaultIndex`), e `open` com `onOpenChange` controla a abertura. Com `loop`, a seta da última foto volta à primeira.",
        example: exampleRef("lightbox-abrir-por-botao", {
          "abrir-por-botao.tsx": abrirPorBotao,
          "fotos.ts": fotos,
        }),
      },
    ],
    examples: [
      {
        title: "Galeria de fotos do produto",
        text: "O `LightboxGroup` liga todas as `Image` com `zoom` de dentro numa galeria só, na ordem em que aparecem na página, e não desenha nada em volta: o layout das miniaturas é seu (aqui, uma `Grid`). Clique numa foto: a galeria abre nela, e as setas, o gesto de arrastar e ← → passam pelas outras.",
        example: exampleRef("lightbox-galeria-de-produto", {
          "galeria-de-produto.tsx": galeriaDeProduto,
          "fotos.ts": fotos,
        }),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["←", "→"],
        action: "Foto anterior e próxima, com o foco em qualquer ponto da galeria.",
      },
      { keys: ["Home", "End"], action: "Primeira e última foto." },
      { keys: ["Esc"], action: "Fecha a galeria e devolve o foco a quem a abriu." },
      { keys: ["Enter"], action: "Na `Image` com `zoom`, abre a imagem ampliada." },
    ],
    notes: [
      "A galeria é um diálogo com nome (`label`, ou “Imagem ampliada”): o foco fica preso nela e volta à miniatura ou ao botão ao fechar.",
      "A posição (“2 de 4”) é anunciada ao leitor de tela a cada troca; cada foto é lida pelo `alt`, e a legenda fica sob ela.",
      "O botão que cobre a `Image` com `zoom` se chama “Ampliar: ” mais o `alt`.",
      "Fecha no X, no Esc e no clique fora da imagem. A entrada e a troca seguem o movimento reduzido.",
    ],
  },
  related: ["Image", "Carousel", "Dialog"],
  whenToUse:
    "Use quando a pessoa precisa ver a imagem maior do que a página comporta: fotos de produto, comprovantes, anexos.\n\n- Para passar fotos sem sair da página, use o **Carousel**.\n- Para conteúdo que não é imagem (um formulário, um detalhe), use o **Dialog**.",
});
