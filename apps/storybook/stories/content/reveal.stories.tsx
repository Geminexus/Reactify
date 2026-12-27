import { Card } from "@geminexus/reactify/components/content/card/card";
import { Reveal } from "@geminexus/reactify/components/content/reveal/reveal";
import preview from "../../.storybook/preview";

const features = [
  { title: "Pedidos", text: "Do carrinho à entrega, com o status de cada etapa." },
  { title: "Clientes", text: "Histórico de compras e contatos num só lugar." },
  { title: "Estoque", text: "Saldo por depósito e aviso de reposição." },
  { title: "Faturas", text: "Emissão, vencimento e conciliação." },
  { title: "Entregas", text: "Rotas do dia e prova de entrega." },
  { title: "Relatórios", text: "Receita, margem e giro por período." },
];

const meta = preview.meta({
  title: "Conteúdo/Reveal",
  component: Reveal,
  args: { effect: "rise", stagger: true, once: true, delay: 0, threshold: 0.15, children: null },
  argTypes: {
    effect: {
      control: "inline-radio",
      options: ["rise", "fade", "scale", "blur"],
      description: "Como o conteúdo chega.",
      table: { defaultValue: { summary: "rise" } },
    },
    stagger: {
      control: "boolean",
      description: "Os filhos diretos entram em sequência (ou o intervalo em ms).",
      table: { defaultValue: { summary: "false" } },
    },
    delay: {
      control: "number",
      description: "Espera antes de entrar, em ms.",
      table: { defaultValue: { summary: "0" } },
    },
    once: {
      control: "boolean",
      description: "Anima só na primeira vez à vista.",
      table: { defaultValue: { summary: "true" } },
    },
    threshold: {
      control: { type: "number", min: 0, max: 1, step: 0.05 },
      description: "Fração do bloco à vista para entrar.",
      table: { defaultValue: { summary: "0.15" } },
    },
    onReveal: { action: "onReveal" },
    children: { control: false, description: "O conteúdo que entra." },
  },
  parameters: {
    docs: {
      description: {
        component: "Conteúdo que entra com movimento quando a rolagem chega nele.",
      },
    },
  },
  render: (args) => (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <p className="text-body text-muted-foreground">
        Role para baixo: a grade entra em cascata quando chega à tela.
      </p>
      <div className="h-[90vh] rounded-lg border border-dashed border-border" />
      <Reveal {...args} className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
        {features.map((feature) => (
          <Card key={feature.title} title={feature.title} variant="outlined">
            {feature.text}
          </Card>
        ))}
      </Reveal>
      <div className="h-[40vh]" />
    </div>
  ),
});

export const Playground = meta.story({});

export const JaAVista = meta.story({
  name: "Já à vista",
  parameters: {
    docs: {
      description: {
        story: "O que está na tela ao carregar não anima nem pisca: fica como veio do servidor.",
      },
    },
  },
  render: (args) => (
    <Reveal
      {...args}
      className="grid w-full max-w-3xl grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4"
    >
      {features.slice(0, 3).map((feature) => (
        <Card key={feature.title} title={feature.title} variant="outlined">
          {feature.text}
        </Card>
      ))}
    </Reveal>
  ),
});
