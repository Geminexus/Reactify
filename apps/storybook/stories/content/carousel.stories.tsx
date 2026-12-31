import { expect, fn, userEvent, waitFor } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Carousel, useCarousel } from "@geminexus/reactify/components/content/carousel/carousel";
import { Image } from "@geminexus/reactify/components/content/image/image";
import { Testimonial } from "@geminexus/reactify/components/marketing/testimonial/testimonial";
import preview from "../../.storybook/preview";
// A mesma fonte dos exemplos do site (uma só, sem cópia).
import { backpackPhotos, bestSellers, highlights } from "../../../docs/examples/carousel/slides";

const photoSlides = backpackPhotos.map((photo) => (
  <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />
));

const productSlides = bestSellers.map((product) => (
  <Card
    key={product.id}
    title={product.name}
    subtitle={product.stock === 0 ? "Esgotado" : `${product.stock} em estoque`}
    classNames={{ actions: "mt-auto" }}
    actions={
      <Button size="sm" variant="outlined" color="neutral">
        Ver produto
      </Button>
    }
  >
    <span className="text-meta text-muted-foreground">{product.category}</span>
  </Card>
));

const testimonials = [
  {
    quote:
      "Fechamos o mês dois dias antes. A conciliação das faturas, que tomava uma tarde, agora é um clique.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
  },
  {
    quote: "Treinei a equipe nova em uma manhã.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
  },
];

const activeSlide = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('[data-slot="carousel-slide"]')).findIndex((slide) =>
    slide.hasAttribute("data-active"),
  );

const meta = preview.meta({
  title: "Conteúdo/Carousel",
  component: Carousel,
  args: {
    children: photoSlides,
    label: "Fotos da mochila de lona",
    slidesPerView: 1,
    step: "page",
    gap: "md",
    align: "start",
    loop: false,
    autoplay: false,
    arrows: "overlay",
    indicators: "dots",
    onValueChange: fn(),
  },
  argTypes: {
    children: { control: false, description: "Os slides: cada filho direto é um slide." },
    label: { control: "text", description: "Nome acessível do carrossel." },
    value: { control: false, description: "O primeiro slide à vista, a partir de 0 (controlado)." },
    defaultValue: {
      control: { type: "number", min: 0 },
      description: "O primeiro slide à vista no início.",
      table: { defaultValue: { summary: "0" } },
    },
    onValueChange: { description: "Chamado com o primeiro slide à vista quando ele muda." },
    slidesPerView: {
      control: { type: "number", min: 1, step: 0.05 },
      description:
        "Quantos slides aparecem por vez; com fração, o próximo espia. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "1" } },
    },
    step: {
      control: "inline-radio",
      options: ["page", "slide"],
      description: "Quanto cada seta anda: a página à vista ou um slide.",
      table: { defaultValue: { summary: "page" } },
    },
    gap: {
      control: "inline-radio",
      options: ["none", "xs", "sm", "md", "lg", "xl"],
      description: "Espaço entre os slides. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "md" } },
    },
    align: {
      control: "inline-radio",
      options: ["start", "center"],
      description: "Onde o slide para: no início ou no centro.",
      table: { defaultValue: { summary: "start" } },
    },
    loop: {
      control: "boolean",
      description: "Na última página, avançar volta à primeira.",
      table: { defaultValue: { summary: "false" } },
    },
    autoplay: {
      control: "boolean",
      description: "Troca de página sozinho: `true` a cada 5 s, ou o intervalo em ms.",
      table: { defaultValue: { summary: "false" } },
    },
    arrows: {
      control: "inline-radio",
      options: ["overlay", "below", "none"],
      description:
        "As setas: por cima das pontas, na linha de baixo ou sem setas. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: '{ mobile: "none" }' } },
    },
    indicators: {
      control: "inline-radio",
      options: ["dots", "counter", "none"],
      description: "Pontos, contador ou nada. Acima de 8 páginas, os pontos viram contador.",
      table: { defaultValue: { summary: "dots" } },
    },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description:
        "O sentido em que os slides andam; na vertical, a altura vem de `--carousel-height`.",
      table: { defaultValue: { summary: "horizontal" } },
    },
    transition: {
      control: "inline-radio",
      options: ["slide", "fade"],
      description: "Como um slide dá lugar ao outro: deslizando ou por opacidade.",
      table: { defaultValue: { summary: "slide" } },
    },
    thumbnails: {
      control: false,
      description: "A faixa de miniaturas, uma por slide; texto é o endereço da imagem.",
    },
    thumbnailsPosition: {
      control: "inline-radio",
      options: ["bottom", "start", "end"],
      description: "Onde fica a faixa de miniaturas. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "bottom" } },
    },
    classNames: { control: false, description: "Classes por parte (`carouselParts`)." },
    slotProps: { control: false, description: "Props das setas e do botão de pausar." },
    slots: { control: false, description: "Troca o desenho das setas e dos indicadores." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Carrossel de slides com gesto, setas, pontos ou contador, laço, vários por vez e troca automática com pausa.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
});

export const Playground = meta.story({
  play: async ({ canvas, canvasElement, args }) => {
    const next = canvas.getByRole("button", { name: "Próximo slide" });
    const previous = canvas.getByRole("button", { name: "Slide anterior" });
    // Na primeira página, sem laço, não há para onde voltar.
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(next);
    await expect(args.onValueChange).toHaveBeenCalledWith(1);
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(1));
    // O ponto do slide à vista é o atual.
    const dots = canvasElement.querySelectorAll('[data-slot="carousel-indicator"]');
    await expect(dots).toHaveLength(backpackPhotos.length);
    await expect(dots[1]).toHaveAttribute("aria-current", "true");
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "As setas por cima e na linha de baixo, os pontos e o contador, e o botão de pausar da troca automática.",
      },
    },
  },
  decorators: [(Story) => <Story />],
  render: () => (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-10">
      <div className="flex flex-col gap-3">
        <code className="font-mono text-meta text-muted-foreground">
          arrows="overlay" · indicators="dots"
        </code>
        <Carousel label="Fotos, setas por cima" arrows="overlay">
          {photoSlides}
        </Carousel>
      </div>
      <div className="flex flex-col gap-3">
        <code className="font-mono text-meta text-muted-foreground">
          arrows="below" · indicators="counter" · loop
        </code>
        <Carousel label="Fotos, setas embaixo" arrows="below" indicators="counter" loop>
          {photoSlides}
        </Carousel>
      </div>
      <div className="flex flex-col gap-3">
        <code className="font-mono text-meta text-muted-foreground">autoplay · arrows="below"</code>
        <Carousel label="Fotos, troca automática" arrows="below" autoplay>
          {photoSlides}
        </Carousel>
      </div>
      <div className="flex flex-col gap-3">
        <code className="font-mono text-meta text-muted-foreground">
          arrows="none" · indicators="none" (só o gesto; o kit avisa em dev)
        </code>
        <Carousel label="Fotos, só o gesto" arrows="none" indicators="none">
          {photoSlides}
        </Carousel>
      </div>
    </div>
  ),
});

export const VariosPorVez = meta.story({
  name: "Vários por vez",
  parameters: {
    docs: {
      description: {
        story:
          "`slidesPerView` por breakpoint: 1,15 abaixo de `sm` (a ponta do próximo espia), 2 de `sm` a `lg` e 3 de `lg` para cima. Cada seta anda uma página; a última para no último cartão.",
      },
    },
  },
  decorators: [(Story) => <Story />],
  args: {
    label: "Mais vendidos da semana",
    children: productSlides,
    slidesPerView: { base: 1.15, sm: 2, lg: 3 },
    arrows: "below",
  },
  play: async ({ canvas, canvasElement }) => {
    // Sete cartões, a página de trás para frente: a última alinha o último cartão.
    const dots = canvasElement.querySelectorAll('[data-slot="carousel-indicator"]');
    await userEvent.click(dots[dots.length - 1]);
    await waitFor(() =>
      expect(
        canvasElement.querySelector('[data-slot="carousel-slide"]:last-child'),
      ).toHaveAttribute("data-active"),
    );
    await expect(canvas.getByRole("button", { name: "Próximo slide" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
});

export const TrocaAutomatica = meta.story({
  name: "Troca automática",
  parameters: {
    docs: {
      description: {
        story:
          "A cada 2 s (aqui, para o teste), com laço. O ponto ativo enche no tempo do intervalo; o botão pausa e retoma.",
      },
    },
  },
  args: {
    label: "Depoimentos de clientes",
    autoplay: 2000,
    loop: true,
    arrows: "none",
    children: testimonials.map((testimonial) => (
      <Testimonial key={testimonial.name} {...testimonial} variant="tonal" />
    )),
  },
  play: async ({ canvas, canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="carousel"]');
    // No movimento reduzido a troca começa pausada: o botão diz o que fará.
    const toggle = canvas.getByRole("button", { name: /a troca automática$/ });
    const wasPlaying = root?.hasAttribute("data-playing") ?? false;
    await expect(toggle).toHaveAccessibleName(
      wasPlaying ? "Pausar a troca automática" : "Retomar a troca automática",
    );
    await userEvent.click(toggle);
    await expect(toggle).toHaveAccessibleName(
      wasPlaying ? "Retomar a troca automática" : "Pausar a troca automática",
    );
    await expect(root?.hasAttribute("data-playing")).toBe(!wasPlaying);
  },
});

export const SlideNoCentro = meta.story({
  name: "Slide no centro",
  parameters: {
    docs: {
      description: {
        story:
          'Com `align="center"` e `slidesPerView` em fração, os vizinhos espiam dos dois lados; a função em `classNames.slide` diminui o que está fora da vista.',
      },
    },
  },
  decorators: [(Story) => <Story />],
  args: {
    label: "Destaques da loja",
    align: "center",
    slidesPerView: { base: 1.1, md: 1.35 },
    loop: true,
    classNames: {
      slide: ({ active }) =>
        active
          ? "transition-transform duration-(--duration-base)"
          : "scale-95 transition-transform duration-(--duration-base)",
    },
    children: highlights.map((highlight) => (
      <Card
        key={highlight.id}
        media={<Image src={highlight.src} alt="" aspect="video" />}
        title={highlight.title}
        subtitle={highlight.text}
      />
    )),
  },
});

function WelcomeStep({ title, text }: { title: string; text: string }) {
  const { next, canNext } = useCarousel();
  return (
    <Card title={title} subtitle={text}>
      <Button className="self-start" onClick={next} disabled={!canNext && "Esta é a última etapa"}>
        Continuar
      </Button>
    </Card>
  );
}

export const ConteudoQueComanda = meta.story({
  name: "Conteúdo que comanda",
  parameters: {
    docs: {
      description: {
        story:
          "O botão de cada slide avança o carrossel pelo `useCarousel()`, sem estado no app. Na última etapa, o botão fica desabilitado com o motivo.",
      },
    },
  },
  args: {
    label: "Primeiros passos",
    arrows: "none",
    children: [
      <WelcomeStep key="loja" title="Cadastre a sua loja" text="Nome, endereço e horário." />,
      <WelcomeStep key="produtos" title="Importe os produtos" text="Suba a planilha do estoque." />,
      <WelcomeStep
        key="pedidos"
        title="Receba os pedidos"
        text="Cada pedido chega com um aviso."
      />,
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getAllByRole("button", { name: "Continuar" })[0]);
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(1));
  },
});

export const UmSlide = meta.story({
  name: "Um slide só",
  parameters: {
    docs: {
      description: {
        story: "Com tudo à vista, não há setas, pontos nem troca automática: só o conteúdo.",
      },
    },
  },
  args: { children: photoSlides.slice(0, 1), autoplay: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
    await expect(canvasElement.querySelector('[data-slot="carousel"]')).toHaveAttribute(
      "data-single",
    );
  },
});

export const MuitasFotos = meta.story({
  name: "Muitas fotos",
  parameters: {
    docs: {
      description: {
        story: "Acima de 8 páginas, os pontos viram o contador sozinhos.",
      },
    },
  },
  args: {
    label: "Galeria da coleção",
    loop: true,
    children: Array.from({ length: 12 }, (_, position) => {
      const photo = backpackPhotos[position % backpackPhotos.length];
      return <Image key={position} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />;
    }),
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-slot="carousel-counter"]')).toHaveTextContent(
      "1 / 12",
    );
  },
});

export const Celular = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo do breakpoint de celular, as setas somem por padrão: o gesto e os pontos (com 44 px de altura de toque) trocam de slide.",
      },
    },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { arrows: undefined },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nos pontos e no slide, e `slotProps` nas setas: pontos na cor do texto, slide com contorno e setas preenchidas.",
      },
    },
  },
  args: {
    loop: true,
    classNames: {
      slide: "rounded-xl ring-1 ring-border",
      indicators: "justify-start",
      indicator: ({ active }) => (active ? "[&>span]:bg-foreground" : undefined),
    },
    slotProps: { arrow: { variant: "flat", color: "primary" } },
  },
});

export const Miniaturas = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`thumbnails` põe uma miniatura por slide embaixo: clicar leva ao slide, a do slide à vista fica marcada e as setas do teclado andam entre elas (uma parada de Tab). No lugar dos pontos.",
      },
    },
  },
  args: {
    loop: true,
    thumbnails: backpackPhotos.map((photo) => photo.src),
  },
  // O crítico: a miniatura troca o slide, e o teclado anda entre elas.
  play: async ({ canvas, canvasElement }) => {
    const strip = canvas.getByRole("group", { name: "Escolher slide" });
    const thumbnails = Array.from(
      strip.querySelectorAll<HTMLElement>('[data-slot="carousel-thumbnail"]'),
    );
    await expect(thumbnails).toHaveLength(backpackPhotos.length);
    await expect(canvasElement.querySelector('[data-slot="carousel-indicators"]')).toBeNull();

    await userEvent.click(thumbnails[2]);
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(2));
    await expect(thumbnails[2]).toHaveAttribute("aria-current", "true");
    await expect(thumbnails[2]).toHaveAttribute("tabindex", "0");
    await expect(thumbnails[0]).toHaveAttribute("tabindex", "-1");

    thumbnails[2].focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(3));
    await expect(thumbnails[3]).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(0));
  },
});

export const MiniaturasAoLado = meta.story({
  name: "Miniaturas ao lado",
  parameters: {
    docs: {
      description: {
        story:
          '`thumbnailsPosition="end"` põe a faixa ao lado, na altura dos slides; com muitas fotos, ela rola sozinha para mostrar a do slide à vista. Por breakpoint, `{ base: "bottom", md: "end" }` a deixa embaixo no contêiner estreito.',
      },
    },
  },
  args: {
    label: "Galeria da coleção",
    thumbnailsPosition: "end",
    children: Array.from({ length: 9 }, (_, position) => {
      const photo = backpackPhotos[position % backpackPhotos.length];
      return <Image key={position} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />;
    }),
    thumbnails: Array.from(
      { length: 9 },
      (_, position) => backpackPhotos[position % backpackPhotos.length].src,
    ),
  },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="carousel"]');
    await expect(root).toHaveAttribute("data-thumbnails", "end");
    // As setas da faixa em pé são a de cima e a de baixo.
    const thumbnails = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-slot="carousel-thumbnail"]'),
    );
    thumbnails[0].focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(1));
  },
});

export const Vertical = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          '`orientation="vertical"`: os slides andam de cima para baixo, com os pontos em coluna ao lado. As setas ficam no topo e no pé dos slides ou, com `arrows="below"`, na coluna dos pontos. A altura vem de `--carousel-height`.',
      },
    },
  },
  args: {
    label: "Novidades da semana",
    orientation: "vertical",
    // O conteúdo é texto: as setas vão para a coluna ao lado, sem cobrir o cartão.
    arrows: "below",
    className: "[--carousel-height:calc(var(--spacing)*72)]",
    children: testimonials.map((testimonial) => (
      <Testimonial key={testimonial.name} {...testimonial} />
    )),
  },
  // O crítico: a seta de baixo avança e a tecla de baixo anda entre os pontos.
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector('[data-slot="carousel"]')).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Próximo slide" }));
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(1));
    const dots = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-slot="carousel-indicator"]'),
    );
    dots[1].focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(2));
    await expect(dots[2]).toHaveFocus();
  },
});

export const Opacidade = meta.story({
  name: "Troca por opacidade",
  parameters: {
    docs: {
      description: {
        story:
          '`transition="fade"`: os slides ficam no mesmo lugar e trocam por opacidade. O slide fora de vista fica inerte. Com a troca automática, o contador ganha o fio do progresso.',
      },
    },
  },
  args: {
    label: "Destaques da loja",
    transition: "fade",
    loop: true,
    autoplay: 8000,
    indicators: "counter",
    children: highlights.map((highlight) => (
      <article
        key={highlight.id}
        className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
      >
        <img src={highlight.src} alt="" className="aspect-video w-full object-cover" />
        <div className="flex flex-col gap-1 p-4">
          <h3 className="text-title">{highlight.title}</h3>
          <p className="text-body text-muted-foreground">{highlight.text}</p>
        </div>
      </article>
    )),
  },
  // O crítico: a seta troca o slide e só o da vez segue alcançável.
  play: async ({ canvas, canvasElement }) => {
    const slides = Array.from(canvasElement.querySelectorAll('[data-slot="carousel-slide"]'));
    await expect(slides[0]).not.toHaveAttribute("inert");
    await expect(slides[1]).toHaveAttribute("inert");
    await userEvent.click(canvas.getByRole("button", { name: "Próximo slide" }));
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(1));
    await expect(slides[0]).toHaveAttribute("inert");
    await expect(slides[1]).not.toHaveAttribute("inert");
  },
});
