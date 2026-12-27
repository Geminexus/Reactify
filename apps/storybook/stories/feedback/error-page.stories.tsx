import { expect, fn, userEvent, waitFor } from "storybook/test";

import { ErrorPage } from "@geminexus/reactify/components/feedback/error-page/error-page";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/ErrorPage",
  component: ErrorPage,
  args: { status: 404, code: false, fill: true, homeHref: "#inicio", onRetry: fn() },
  argTypes: {
    status: {
      control: "inline-radio",
      options: [404, 403, 401, 500, "offline", "network", "maintenance", "unknown"],
      description: "O status HTTP ou o tipo: decide título, descrição, ícone e ações.",
    },
    error: { control: false, description: "O erro capturado; o tipo e o detalhe saem dele." },
    title: { control: "text", description: "Título no lugar do padrão do tipo." },
    description: { control: "text", description: "Descrição no lugar do padrão do tipo." },
    code: {
      control: "boolean",
      description: "O número grande do status no lugar do ícone.",
      table: { defaultValue: { summary: "false" } },
    },
    icon: { control: false, description: "Ícone no lugar do padrão do tipo; `null` tira." },
    media: { control: false, description: "Ilustração no lugar do ícone e do número." },
    actions: { control: false, description: "As ações, no lugar das padrão." },
    homeHref: {
      control: "text",
      description: 'Para onde vai "Voltar ao início"; `false` tira.',
      table: { defaultValue: { summary: '"/"' } },
    },
    onRetry: { description: 'Liga o "Tentar de novo" onde tentar ajuda.' },
    fill: {
      control: "boolean",
      description: "Ocupa a altura visível e centra o conteúdo.",
      table: { defaultValue: { summary: "true" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [1, 2, 3],
      description: "O nível do título.",
      table: { defaultValue: { summary: "1" } },
    },
    children: { control: false, description: "Conteúdo extra abaixo das ações." },
    classNames: { control: false, description: "Classes por parte." },
    slots: { control: false, description: "Conteúdo das partes, com a falha já lida." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A tela inteira de um estado do app: 404, sem acesso, falha do servidor, sem conexão e manutenção.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Página não encontrada" }),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Voltar ao início" })).toBeVisible();
  },
});

export const FalhaComTentarDeNovo = meta.story({
  name: "Falha com tentar de novo",
  parameters: {
    docs: {
      description: {
        story: "O erro capturado dá o tipo e o detalhe; o `onRetry` assíncrono gira o botão.",
      },
    },
  },
  args: {
    status: undefined,
    code: true,
    error: Object.assign(new Error("Request failed with status code 503"), {
      status: 503,
      detail: "O serviço de faturas está fora do ar. Tente em alguns minutos.",
    }),
    onRetry: fn(() => new Promise((resolve) => setTimeout(resolve, 300))),
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("503")).toBeVisible();
    await expect(canvas.getByText(/O serviço de faturas está fora do ar/)).toBeVisible();
    const retry = canvas.getByRole("button", { name: "Tentar de novo" });
    await userEvent.click(retry);
    await waitFor(() => expect(retry).toHaveAttribute("aria-busy", "true"));
    await waitFor(() => expect(retry).not.toHaveAttribute("aria-busy"));
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
  },
});

export const Celular = meta.story({
  parameters: {
    docs: { description: { story: "Estreito, os botões empilham na largura toda." } },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { status: "maintenance" },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no número e no título, e ações próprias." } },
  },
  args: {
    status: 403,
    code: true,
    classNames: { code: "text-primary", title: "text-display" },
    actions: [
      { label: "Pedir acesso", onSelect: fn() },
      { label: "Voltar aos pedidos", href: "#pedidos" },
    ],
  },
});
