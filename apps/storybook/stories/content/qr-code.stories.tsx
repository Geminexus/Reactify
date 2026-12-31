import { StoreIcon } from "lucide-react";
import { expect } from "storybook/test";

import { QrCode } from "@geminexus/reactify/components/content/qr-code/qr-code";
import preview from "../../.storybook/preview";

const order = "https://loja.example.com/pedidos/1042";

const meta = preview.meta({
  title: "Conteúdo/QrCode",
  component: QrCode,
  args: { value: order, size: 160, level: "M", margin: 4 },
  argTypes: {
    value: { control: "text", description: "O que o código guarda: um endereço, um id, um texto." },
    size: {
      control: "number",
      description: 'O lado em pixels, com a margem; `"full"` ocupa a largura do contêiner.',
      table: { defaultValue: { summary: "160" } },
    },
    level: {
      control: "inline-radio",
      options: ["L", "M", "Q", "H"],
      description: "A correção de erro: mais correção, código mais denso.",
      table: { defaultValue: { summary: '"M"' } },
    },
    margin: {
      control: "number",
      description: "A zona de silêncio em volta, em módulos.",
      table: { defaultValue: { summary: "4" } },
    },
    color: { control: "color", description: "A cor dos módulos. Padrão: preto." },
    background: { control: "color", description: "A cor do fundo. Padrão: branco." },
    label: { control: "text", description: "O nome para o leitor de tela." },
    icon: { control: false, description: "Uma marca no centro; sobe o nível para `Q`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "O código QR de um texto ou endereço, em SVG, preto sobre branco nos dois temas.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Código QR" })).toBeVisible();
  },
});

export const Variantes = meta.story({
  name: "Níveis, tamanhos e marca",
  parameters: {
    docs: {
      description: {
        story:
          "Os quatro níveis do mesmo valor (o código fica mais denso), três tamanhos e a marca no centro.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-4">
        {(["L", "M", "Q", "H"] as const).map((level) => (
          <figure key={level} className="m-0 flex flex-col items-center gap-1">
            <QrCode value={order} level={level} size={128} label={`Código QR, nível ${level}`} />
            <figcaption className="text-meta text-muted-foreground">{level}</figcaption>
          </figure>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <QrCode value={order} size={96} label="Código QR de 96 pixels" />
        <QrCode value={order} size={160} label="Código QR de 160 pixels" />
        <QrCode
          value={order}
          size={200}
          label="Código QR com a marca da loja"
          icon={<StoreIcon aria-hidden />}
        />
      </div>
    </div>
  ),
});

export const SemCodigo = meta.story({
  name: "Sem código",
  parameters: {
    docs: {
      description: {
        story: "O valor vazio e o valor que não cabe mostram o aviso, não um quadro em branco.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-4">
      <QrCode value="" />
      <QrCode value={"Fatura 318; ".repeat(120)} level="H" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Sem conteúdo para o código" })).toBeVisible();
    await expect(
      canvas.getByRole("img", { name: "Conteúdo longo demais para um código QR" }),
    ).toBeVisible();
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no desenho e na marca, e as cores da loja." } },
  },
  args: {
    size: 200,
    color: "#102a5c",
    background: "#f4f8ff",
    icon: <StoreIcon aria-hidden />,
    className: "rounded-lg",
    classNames: {
      code: "p-1",
      icon: "rounded-full text-primary-outline",
    },
  },
});
