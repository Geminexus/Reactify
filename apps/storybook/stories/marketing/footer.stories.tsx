import { CameraIcon, PlayIcon, RssIcon, StoreIcon } from "lucide-react";
import { expect, within } from "storybook/test";

import { Footer } from "@geminexus/reactify/components/marketing/footer/footer";
import preview from "../../.storybook/preview";

const brand = (
  <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
    <StoreIcon aria-hidden className="size-5 text-primary-outline" />
    Balcão
  </span>
);

const columns = [
  {
    title: "Produto",
    links: [
      { label: "Pedidos", href: "/recursos/pedidos" },
      { label: "Estoque", href: "/recursos/estoque" },
      { label: "Preços", href: "/precos" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "/sobre" },
      { label: "Trabalhe com a gente", href: "/vagas" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Status do serviço", href: "https://status.example.com" },
    ],
  },
];

const social = [
  { label: "Fotos da Balcão no Instagram", href: "https://instagram.com", icon: <CameraIcon /> },
  { label: "Canal da Balcão no YouTube", href: "https://youtube.com", icon: <PlayIcon /> },
  { label: "Blog da Balcão", href: "https://blog.example.com", icon: <RssIcon /> },
];

const meta = preview.meta({
  title: "Apresentação/Footer",
  component: Footer,
  args: {
    brand,
    brandHref: "/",
    description: "Pedidos, estoque e faturas da sua loja num só lugar.",
    columns,
    social,
    copyright: "© 2026 Balcão Sistemas. Todos os direitos reservados.",
    legal: [
      { label: "Termos", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
    ],
    layout: "columns",
    tone: "plain",
    width: "contained",
    headingLevel: 2,
  },
  argTypes: {
    brand: { control: false, description: "A marca (logo e nome)." },
    brandHref: { control: "text", description: "Destino da marca: com ele, a marca vira link." },
    description: { control: "text", description: "A frase da marca." },
    columns: { control: "object", description: "As colunas de links (`title` e `links`)." },
    social: { control: false, description: "As redes sociais: ícone, `href` e o `label` falado." },
    children: { control: false, description: "Conteúdo próprio junto da marca (a newsletter)." },
    copyright: { control: "text", description: "A linha de direitos, na faixa de baixo." },
    legal: { control: "object", description: "Os links legais da faixa de baixo, ou um nó." },
    actions: { control: false, description: "Controles no fim da faixa de baixo." },
    layout: {
      control: "inline-radio",
      options: ["columns", "simple"],
      description: "Marca e colunas lado a lado, ou tudo centrado numa coluna.",
      table: { defaultValue: { summary: "columns" } },
    },
    tone: {
      control: "inline-radio",
      options: ["plain", "muted", "inverse"],
      description: "O fundo, como na `Section`.",
      table: { defaultValue: { summary: "plain" } },
    },
    width: {
      control: "inline-radio",
      options: ["full", "contained", "narrow"],
      description: "A largura do conteúdo (a do `Container`).",
      table: { defaultValue: { summary: "contained" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [1, 2, 3, 4, 5, 6],
      description: "O nível do título de cada coluna.",
      table: { defaultValue: { summary: "2" } },
    },
    classNames: { control: false, description: "Classes por parte (`footerParts`)." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "O rodapé do site: a marca, as colunas de links, as redes sociais e a faixa de baixo com os direitos.",
      },
    },
  },
});

export const Playground = meta.story({
  // O crítico: no navegador, o nome do link de fora sai sem vírgula solta.
  play: async ({ canvasElement }) => {
    const outside = within(canvasElement).getByRole("link", {
      name: "Status do serviço (abre em nova aba)",
    });
    expect(outside).toHaveAttribute("target", "_blank");
  },
});

export const Simples = meta.story({
  name: "Simples, no tema escuro",
  parameters: {
    docs: {
      description: {
        story:
          '`layout="simple"` centra tudo numa coluna; `tone="inverse"` põe o rodapé no tema escuro.',
      },
    },
  },
  args: { layout: "simple", tone: "inverse", description: undefined },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` põe o título das colunas no papel de rótulo e os links no texto forte.",
      },
    },
  },
  args: {
    classNames: {
      columnTitle: "text-label text-muted-foreground",
      link: "text-foreground",
    },
  },
});
