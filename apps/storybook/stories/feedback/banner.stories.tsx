import { MegaphoneIcon } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Banner } from "@geminexus/reactify/components/feedback/banner/banner";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Banner",
  component: Banner,
  args: {
    children: "Frete grátis em pedidos acima de R$ 200 até domingo.",
    color: "primary",
    variant: "flat",
    align: "center",
    closable: false,
    sticky: false,
    onOpenChange: fn(),
  },
  argTypes: {
    children: { control: "text", description: "O texto do anúncio, com links se preciso." },
    color: {
      control: "select",
      options: ["primary", "neutral", "info", "progress", "success", "warning", "danger"],
      description: "Cor da faixa: um tom do kit ou uma cor CSS livre.",
      table: { defaultValue: { summary: "primary" } },
    },
    variant: {
      control: "inline-radio",
      options: ["flat", "tonal"],
      description: "Superfície da faixa, sem tinta de hover.",
      table: { defaultValue: { summary: "flat" } },
    },
    align: {
      control: "inline-radio",
      options: ["center", "start"],
      description: "Alinhamento do conteúdo.",
      table: { defaultValue: { summary: "center" } },
    },
    prependIcon: { control: false, description: "Ícone antes do texto (decorativo)." },
    action: { control: false, description: "A ação da faixa (`ActionConfig` sem `id`)." },
    sticky: {
      control: "boolean",
      description: "Prende a faixa no topo e soma a área segura do aparelho.",
      table: { defaultValue: { summary: "false" } },
    },
    urgent: {
      control: "boolean",
      description: 'Anuncia na hora (`role="alert"`). Padrão: `true` com `color="danger"`.',
    },
    closable: {
      control: "boolean",
      description: "Mostra o X, que fecha a faixa.",
      table: { defaultValue: { summary: "false" } },
    },
    open: { control: "boolean", description: "Faixa visível (controlado)." },
    defaultOpen: { control: false, description: "Estado inicial do modo não controlado." },
    onOpenChange: { description: "Chamado quando o X pede fechar." },
    storageKey: {
      control: "text",
      description: "Lembra no `localStorage` que a pessoa fechou a faixa.",
    },
    dismissLabel: { control: "text", description: "Nome acessível do X." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `content`, `icon`, `text`, `action` e `close` (`bannerParts`).",
    },
    slots: { control: false, description: "Troca o X inteiro (`close`), com `renderDefault`." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Faixa de anúncio de borda a borda: a novidade no topo da página ou o aviso de sistema no topo do app.",
      },
    },
  },
});

export const Playground = meta.story({});

export const Variantes = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-2">
      {(["flat", "tonal"] as const).flatMap((variant) =>
        (["primary", "neutral", "info", "progress", "success", "warning", "danger"] as const).map(
          (color) => (
            <Banner
              {...args}
              key={`${variant}-${color}`}
              variant={variant}
              color={color}
              urgent={false}
              closable
              prependIcon={<MegaphoneIcon aria-hidden />}
              action={{ label: "Ver detalhes", onSelect: () => {} }}
            >
              {variant} · {color}: manutenção marcada para sábado, às 22h.
            </Banner>
          ),
        ),
      )}
    </div>
  ),
});

export const Dispensavel = meta.story({
  name: "Dispensável",
  args: { closable: true, children: "Lançamos o painel de entregas." },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Dispensar aviso" }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    // A faixa recolhe na duração rápida antes de sair da árvore.
    await waitFor(() => expect(canvas.queryByRole("status")).not.toBeInTheDocument());
  },
});

export const TextoLongoNoCelular = meta.story({
  name: "Texto longo no celular",
  args: {
    color: "warning",
    variant: "tonal",
    align: "start",
    closable: true,
    prependIcon: <MegaphoneIcon aria-hidden />,
    action: { label: "Atualizar cartão", onSelect: () => {} },
    children:
      "O cartão final 4242 vence neste mês. Atualize a forma de pagamento até o dia 28 para a assinatura da loja não ser suspensa.",
  },
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  args: {
    closable: true,
    prependIcon: <MegaphoneIcon aria-hidden />,
    classNames: { content: "max-w-3xl", text: "font-semibold", icon: "opacity-80" },
  },
  parameters: {
    docs: {
      description: {
        story: "`classNames` limita a largura da linha de dentro e ajusta o texto e o ícone.",
      },
    },
  },
});
