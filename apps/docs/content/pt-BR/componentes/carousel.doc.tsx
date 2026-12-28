import { Carousel, carouselParts, type CarouselProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import boasVindas from "../../../examples/carousel/boas-vindas.example.tsx?raw";
import contador from "../../../examples/carousel/contador.example.tsx?raw";
import depoimentos from "../../../examples/carousel/depoimentos.example.tsx?raw";
import fotos from "../../../examples/carousel/fotos.example.tsx?raw";
import maisVendidos from "../../../examples/carousel/mais-vendidos.example.tsx?raw";
import miniaturas from "../../../examples/carousel/miniaturas.example.tsx?raw";
import productCard from "../../../examples/carousel/product-card.tsx?raw";
import { backpackPhotos } from "../../../examples/carousel/slides";
import slidesFonte from "../../../examples/carousel/slides.ts?raw";
import vitrine from "../../../examples/carousel/vitrine.example.tsx?raw";

const photos = backpackPhotos.map((photo) => (
  <img
    key={photo.id}
    src={photo.src}
    alt={photo.alt}
    className="aspect-video w-full rounded-xl object-cover"
  />
));

// O Uso desenha a galeria de fotos na largura do quadro.
function GaleriaDoUso(props: Omit<CarouselProps, "children">) {
  return (
    <div className="w-full max-w-lg">
      <Carousel label="Fotos da mochila de lona" {...props}>
        {photos}
      </Carousel>
    </div>
  );
}

export default defineComponentDoc({
  name: "Carousel",
  slug: "carousel",
  category: "dados",
  summary:
    "Carrossel de slides com gesto, setas, pontos ou contador, laço, vários por vez e troca automática com pausa.",
  thumbnail: (
    <div className="w-80">
      <Carousel label="Fotos da mochila de lona" arrows="overlay">
        {photos.slice(0, 3)}
      </Carousel>
    </div>
  ),
  thumbnailScale: 0.7,
  usage: {
    component: GaleriaDoUso,
    children: "{photos.map((photo) => (\n  <Image key={photo.id} {...photo} />\n))}",
    controls: [
      { prop: "arrows", kind: "segment", options: ["overlay", "below", "none"] },
      { prop: "indicators", kind: "segment", options: ["dots", "counter", "none"] },
      { prop: "loop", kind: "switch" },
      { prop: "autoplay", kind: "switch" },
    ],
  },
  api: ["Carousel"],
  anatomy: {
    parts: carouselParts,
    labels: {
      root: "Raiz (o grupo do carrossel)",
      viewport: "Caixa que rola",
      list: "Linha de slides",
      slide: "Slide",
      arrow: "Seta",
      indicators: "Grupo de pontos",
      indicator: "Ponto",
      counter: "Contador (no lugar dos pontos)",
      playButton: "Pausar e retomar",
    },
    render: (classNames) => (
      <Carousel
        label="Fotos da mochila de lona"
        arrows="overlay"
        autoplay
        classNames={classNames}
        className="w-full max-w-md"
      >
        {photos}
      </Carousel>
    ),
  },
  guide: {
    props: [
      {
        title: "Um slide por vez",
        text: "Cada filho direto é um slide, e todos saem da mesma altura. O gesto (dedo, trackpad ou arraste do mouse) troca de slide, as setas ficam por cima das pontas e os pontos dizem onde a pessoa está. `label` dá o nome que o leitor de tela anuncia. Abaixo do breakpoint de celular as setas somem: o gesto e os pontos bastam.",
        example: exampleRef(
          "carousel-fotos",
          { "fotos.tsx": fotos, "slides.ts": slidesFonte },
          "wide",
        ),
      },
      {
        title: "Vários por vez, por breakpoint",
        text: '`slidesPerView` diz quantos slides aparecem, por breakpoint; com fração (`1.15`), a ponta do próximo espia e convida ao gesto. Cada seta anda uma página inteira (`step`, padrão <ApiDefault of="Carousel.step" />; com `"slide"`, um por vez), e a última página para no último slide, sem buraco. `arrows="below"` põe as setas na linha de baixo, sem cobrir o cartão; `gap` é o espaço entre os slides (padrão <ApiDefault of="Carousel.gap" />).',
        example: exampleRef(
          "carousel-mais-vendidos",
          {
            "mais-vendidos.tsx": maisVendidos,
            "product-card.tsx": productCard,
            "slides.ts": slidesFonte,
          },
          "wide",
        ),
      },
      {
        title: "Contador e laço",
        text: '`indicators` é <ApiValues of="Carousel.indicators" />. O contador serve a galerias longas; os pontos viram contador sozinhos acima de 8 páginas. Com `loop`, a seta de avançar na última página volta à primeira; sem ele, a seta da ponta fica desabilitada.',
        example: exampleRef(
          "carousel-contador",
          { "contador.tsx": contador, "slides.ts": slidesFonte },
          "wide",
        ),
      },
      {
        title: "Troca automática",
        text: "`autoplay` troca de página sozinho: `true` a cada 5 s, ou o intervalo em ms. O ponto ativo enche no tempo do intervalo. A troca para enquanto o mouse ou o foco do teclado estão em cima, fora da tela e durante o arraste, e um botão de pausar aparece ao lado dos pontos. No movimento reduzido ela não começa sozinha.",
        example: exampleRef("carousel-depoimentos", { "depoimentos.tsx": depoimentos }, "wide"),
      },
      {
        title: "Slide no centro",
        text: '`align="center"` para o slide no meio; com `slidesPerView` em fração, os vizinhos espiam dos dois lados, e o primeiro e o último slide também param no meio (sobra espaço na ponta). `classNames.slide` aceita função do estado: aqui, o slide fora da vista fica um pouco menor.',
        example: exampleRef(
          "carousel-vitrine",
          { "vitrine.tsx": vitrine, "slides.ts": slidesFonte },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Miniaturas (controlado)",
        text: "`value` e `onValueChange` deixam o slide à vista com o app: as miniaturas o trocam e acompanham o gesto. O índice é o do primeiro slide à vista, a partir de 0.",
        example: exampleRef(
          "carousel-miniaturas",
          { "miniaturas.tsx": miniaturas, "slides.ts": slidesFonte },
          "wide",
        ),
      },
      {
        title: "O slide comanda o carrossel",
        text: "`useCarousel()` dá ao conteúdo de um slide o `next`, o `previous`, o `goTo` e o estado (`canNext`, `page`, `pageCount`), sem estado no app: aqui, os botões de cada etapa das boas-vindas.",
        example: exampleRef("carousel-boas-vindas", { "boas-vindas.tsx": boasVindas }, "wide"),
      },
    ],
  },
  a11y: {
    notes: [
      'A raiz é um grupo com o papel "carrossel" (`aria-roledescription`) e o nome dado em `label`; cada slide é um grupo "slide" com a posição ("2 de 5").',
      "As setas e os pontos são botões com nome. Os pontos formam uma parada de Tab só: as setas do teclado, Home e End andam entre eles, e o do slide à vista leva `aria-current`.",
      'A troca pedida pela pessoa (seta ou ponto) é anunciada ao leitor de tela ("Slide 2 de 5"); a automática não interrompe a leitura.',
      "A troca automática para com o mouse em cima, com o foco do teclado dentro do carrossel e pelo botão de pausar, que vem antes dos slides na ordem do Tab. No movimento reduzido (`prefers-reduced-motion`) ela começa pausada.",
      "Sem setas e sem pontos, o teclado não troca de slide: o kit avisa em dev. Deixe as setas em algum breakpoint ou use os pontos.",
      "A área de toque de cada ponto tem 44 px de altura no celular, mesmo com o ponto de 8 px.",
    ],
  },
  related: ["ScrollRow", "Marquee", "Image", "Testimonial"],
  whenToUse:
    "Use para mostrar um item por vez de um conjunto pequeno e do mesmo tipo: fotos de um produto, destaques da loja, depoimentos, etapas de boas-vindas.\n\n- Para uma fileira livre de muitos itens (chips, capas, cartões que não formam páginas), use a **ScrollRow**.\n- Para logos e selos que andam sozinhos, o **Marquee**.\n- Conteúdo que a pessoa precisa comparar lado a lado vai numa **Grid**, não num carrossel: o que está no slide 4 quase ninguém vê.\n- Troca automática só para conteúdo que pode ser perdido; nunca para o que a pessoa precisa ler ou clicar com calma.",
});
