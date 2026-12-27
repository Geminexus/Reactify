import { CallToAction } from "@geminexus/reactify/components/marketing/call-to-action/call-to-action";
import preview from "../../.storybook/preview";

const actions = [
  { label: "Começar grátis", href: "/cadastro" },
  { label: "Falar com vendas", href: "/contato" },
];

const meta = preview.meta({
  title: "Apresentação/CallToAction",
  component: CallToAction,
  args: {
    eyebrow: "Comece hoje",
    title: "Pronto para fechar o mês mais cedo?",
    description: "Crie a conta em dois minutos e importe o catálogo da sua loja hoje.",
    actions,
    note: "14 dias grátis. Sem cartão de crédito.",
    layout: "centered",
    variant: "card",
    color: "neutral",
    backdrop: "none",
    width: "contained",
    headingLevel: 2,
  },
  argTypes: {
    eyebrow: { control: "text", description: "Rótulo acima do título." },
    title: { control: "text", description: "O convite, em uma frase." },
    description: { control: "text", description: "Uma frase que tira a última dúvida." },
    actions: {
      control: "object",
      description: "As ações (`ActionConfig`, a primeira em destaque) ou um nó com os seus botões.",
    },
    children: { control: false, description: "Conteúdo próprio: o campo de e-mail em linha." },
    note: { control: "text", description: "Texto pequeno no fim." },
    media: { control: false, description: "A imagem ou peça ao lado do texto, no `split`." },
    layout: {
      control: "inline-radio",
      options: ["centered", "split"],
      description: "Tudo no centro, ou texto de um lado e ações (ou mídia) do outro.",
      table: { defaultValue: { summary: "centered" } },
    },
    variant: {
      control: "inline-radio",
      options: ["card", "plain"],
      description: "Painel de cantos arredondados, ou a faixa de ponta a ponta.",
      table: { defaultValue: { summary: "card" } },
    },
    color: {
      control: "inline-radio",
      options: ["neutral", "primary", "inverse"],
      description: "A cor da superfície.",
      table: { defaultValue: { summary: "neutral" } },
    },
    backdrop: {
      control: "inline-radio",
      options: ["none", "grid", "dots", "glow"],
      description: "O desenho de fundo, o mesmo do `Hero`.",
      table: { defaultValue: { summary: "none" } },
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
      description: "O nível do título.",
      table: { defaultValue: { summary: "2" } },
    },
    classNames: { control: false, description: "Classes por parte (`callToActionParts`)." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A faixa de chamada no fim da página: o convite, uma frase e as ações, num painel destacado ou de ponta a ponta.",
      },
    },
  },
});

export const Playground = meta.story({});

const colors = ["neutral", "primary", "inverse"] as const;

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story: "As três cores no painel (`card`) e a faixa dividida de ponta a ponta (`plain`).",
      },
    },
  },
  render: (args) => (
    <div className="flex flex-col">
      {colors.map((color) => (
        <CallToAction
          key={color}
          {...args}
          color={color}
          headingLevel={3}
          title={`Cor ${color}: pronto para começar?`}
        />
      ))}
      <CallToAction
        {...args}
        variant="plain"
        color="inverse"
        layout="split"
        backdrop="dots"
        headingLevel={3}
        eyebrow={undefined}
        note={undefined}
        title="Fale com quem já usa"
      />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` troca o raio do painel e o peso do título, sem mexer no resto.",
      },
    },
  },
  args: {
    classNames: {
      panel: "rounded-lg border border-border",
      title: "font-normal",
    },
  },
});
