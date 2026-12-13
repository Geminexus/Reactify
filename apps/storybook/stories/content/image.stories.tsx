import { expect } from "storybook/test";
import { Image } from "@geminexus/reactify/components/content/image/image";
import { Card } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";
// A mesma fonte dos exemplos do site (uma só, sem cópia).
import { banner, brokenPhoto, products } from "../../../docs/examples/image/products";

const aspects = ["square", "photo", "portrait", "video"] as const;
const [caneca, mochila, luminaria] = products;

const meta = preview.meta({
  title: "Conteúdo/Image",
  component: Image,
  args: {
    src: caneca.photo,
    alt: caneca.name,
    aspect: "square",
    fit: "cover",
    rounded: "xl",
    className: "w-60",
  },
  argTypes: {
    src: { control: "text", description: "URL da imagem; sem ela, a reserva." },
    alt: {
      control: "text",
      description: 'Obrigatório. `""` quando a imagem é decorativa (o texto ao lado já diz).',
    },
    aspect: {
      control: "inline-radio",
      options: ["auto", ...aspects],
      description:
        "Proporção reservada antes de carregar: 1:1, 4:3, 3:4, 16:9 ou a da imagem. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "auto" } },
    },
    fit: {
      control: "inline-radio",
      options: ["cover", "contain"],
      description: "`cover` recorta para preencher; `contain` mostra inteira.",
      table: { defaultValue: { summary: "cover" } },
    },
    rounded: {
      control: "inline-radio",
      options: ["none", "md", "xl", "full"],
      description: "Raio; quem contém a imagem (o `Card`) já recorta.",
      table: { defaultValue: { summary: "none" } },
    },
    loading: {
      control: "inline-radio",
      options: ["lazy", "eager"],
      description: '`eager` (com `fetchPriority="high"`) na imagem do topo da página.',
      table: { defaultValue: { summary: "lazy" } },
    },
    srcSet: { control: false, description: "As versões da imagem, como no `<img>`." },
    sizes: { control: false, description: "A largura de exibição de cada versão do `srcSet`." },
    width: {
      control: false,
      description: "Largura da imagem; com `height`, a proporção do `auto`.",
    },
    height: {
      control: false,
      description: "Altura da imagem; com `width`, a proporção do `auto`.",
    },
    fallback: {
      control: false,
      description: "A reserva sem `src` ou com erro; em função, recebe o `renderDefault`.",
    },
    onLoad: { action: "load" },
    onError: { action: "error" },
    className: { control: "text", description: "Classes da raiz (a caixa)." },
    classNames: {
      control: false,
      description: "Classes por parte: `image` e `fallback` (`imageParts`).",
    },
    slotProps: { control: false, description: "Props do `<img>` em `image`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Imagem com a caixa reservada antes de carregar, entrada por opacidade e reserva no mesmo tamanho sem foto ou com erro.",
      },
    },
  },
});

export const Playground = meta.story();

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "As proporções, o `contain`, a reserva sem foto e com erro, o raio e a mídia de um `Card`.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-4">
        {aspects.map((aspect) => (
          <div key={aspect} className="flex w-36 flex-col gap-2">
            <Image src={mochila.photo} alt={mochila.name} aspect={aspect} rounded="lg" />
            <span className="text-meta text-muted-foreground">{aspect}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex w-36 flex-col gap-2">
          <Image src={banner} alt="Vitrine da loja" aspect="square" fit="contain" rounded="lg" />
          <span className="text-meta text-muted-foreground">contain</span>
        </div>
        <div className="flex w-36 flex-col gap-2">
          <Image alt={luminaria.name} aspect="square" rounded="lg" />
          <span className="text-meta text-muted-foreground">sem src</span>
        </div>
        <div className="flex w-36 flex-col gap-2">
          <Image src={brokenPhoto} alt={caneca.name} aspect="square" rounded="lg" />
          <span className="text-meta text-muted-foreground">com erro</span>
        </div>
        <div className="flex w-10 flex-col gap-2">
          <Image alt="" aspect="square" rounded="md" />
          <span className="text-meta text-muted-foreground">40px</span>
        </div>
        <div className="flex w-36 flex-col gap-2">
          <Image src={caneca.photo} alt={caneca.name} aspect="square" rounded="full" />
          <span className="text-meta text-muted-foreground">full</span>
        </div>
      </div>
      <div className="grid max-w-3xl grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4">
        <Card
          media={<Image src={banner} alt="" aspect="video" />}
          title="Coleção de outono"
          subtitle="32 produtos"
          href="#colecao"
        />
        <Card
          media={<Image src={brokenPhoto} alt="" aspect="video" />}
          title="Coleção de inverno"
          subtitle="A foto falhou: a reserva no mesmo tamanho"
          href="#inverno"
        />
      </div>
    </div>
  ),
});

export const Grade = meta.story({
  name: "Grade de produtos",
  parameters: {
    docs: {
      description: {
        story:
          "Quadrados por breakpoint: `square` no celular e `photo` a partir do `md`; o produto sem foto mostra a reserva.",
      },
    },
  },
  render: () => (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-4">
      {products.map((product) => (
        <li key={product.id} className="flex min-w-0 flex-col gap-2">
          {/* O nome está escrito embaixo: a imagem é decorativa. */}
          <Image src={product.photo} alt="" aspect={{ base: "square", md: "photo" }} rounded="lg" />
          <span className="text-ui line-clamp-2">{product.name}</span>
          <span className="text-meta text-muted-foreground tabular-nums">{product.price}</span>
        </li>
      ))}
    </ul>
  ),
});

export const ReservaPropria = meta.story({
  name: "Reserva própria",
  render: () => (
    <div className="flex gap-4">
      <div className="w-40" data-testid="padrao">
        <Image alt="Caneca 350 ml" aspect="square" rounded="md" />
      </div>
      <div className="w-40" data-testid="propria">
        <Image
          alt="Garrafa térmica"
          aspect="square"
          rounded="md"
          fallback={
            <svg viewBox="0 0 10 10" className="size-full" aria-hidden>
              <rect width="10" height="10" fill="#DCE7F3" />
              <circle cx="5" cy="5" r="3" fill="#3D6FA8" />
            </svg>
          }
        />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O tamanho e o respiro valem só no ícone padrão; a reserva própria (uma arte) ocupa a caixa inteira.",
      },
    },
  },
  play: async ({ canvas }) => {
    const box = (id: string) =>
      canvas.getByTestId(id).querySelector("[data-slot=image-fallback]") as HTMLElement;
    const own = box("propria");
    const art = own.querySelector("svg") as SVGElement;
    // A arte encosta nas bordas da caixa.
    await expect(Math.round(art.getBoundingClientRect().width)).toBe(
      Math.round(own.getBoundingClientRect().width),
    );
    // O ícone padrão segue pequeno (no máximo 2,5rem).
    const icon = box("padrao").querySelector("svg") as SVGElement;
    await expect(icon.getBoundingClientRect().width).toBeLessThanOrEqual(41);
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: { layout: "padded" },
  render: () => (
    <Card
      media={<Image src={banner} alt="" aspect="video" loading="eager" fetchPriority="high" />}
      title="Coleção de outono"
      subtitle="A imagem do topo carrega já (`eager`)."
    />
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` em `image` e `fallback`, e o `fallback` em função somando um texto ao ícone padrão.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      <Image
        src={caneca.photo}
        alt={caneca.name}
        aspect="square"
        rounded="xl"
        className="w-40"
        classNames={{ image: "saturate-150" }}
      />
      <Image
        alt={luminaria.name}
        aspect="square"
        rounded="xl"
        className="w-40"
        classNames={{ fallback: "bg-accent text-accent-foreground" }}
        fallback={(_, renderDefault) => (
          <span className="flex flex-col items-center gap-1 text-center">
            {renderDefault()}
            <span className="text-caption">Sem foto</span>
          </span>
        )}
      />
    </div>
  ),
});
