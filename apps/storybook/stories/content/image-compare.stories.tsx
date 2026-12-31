import { expect, fn, userEvent } from "storybook/test";

import { ImageCompare } from "@geminexus/reactify/components/content/image-compare/image-compare";
import preview from "../../.storybook/preview";
// A mesma fonte dos exemplos do site (uma só, sem cópia).
import { productPhoto, stockPlan } from "../../../docs/examples/image-compare/photos";

const meta = preview.meta({
  title: "Conteúdo/ImageCompare",
  component: ImageCompare,
  args: {
    before: productPhoto.before,
    after: productPhoto.after,
    orientation: "horizontal",
    aspect: "video",
    rounded: "xl",
    disabled: false,
    className: "w-full max-w-xl",
    onValueChange: fn(),
  },
  argTypes: {
    before: { control: false, description: "O lado de antes: `{ src, alt }` ou um nó." },
    after: { control: false, description: "O lado de depois: `{ src, alt }` ou um nó." },
    value: { control: false, description: "A posição da divisa, de 0 a 100 (controlado)." },
    defaultValue: {
      control: { type: "range", min: 0, max: 100, step: 1 },
      description: "A posição inicial da divisa.",
      table: { defaultValue: { summary: "50" } },
    },
    onValueChange: { description: "A divisa mudou de posição." },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description: "O sentido em que a divisa anda.",
      table: { defaultValue: { summary: "horizontal" } },
    },
    aspect: {
      control: "inline-radio",
      options: ["auto", "square", "photo", "portrait", "video"],
      description: "A proporção da caixa; `auto` segue o lado de depois.",
      table: { defaultValue: { summary: "auto" } },
    },
    rounded: {
      control: "inline-radio",
      options: ["none", "md", "lg", "xl"],
      description: "O raio da caixa.",
      table: { defaultValue: { summary: "none" } },
    },
    beforeLabel: { control: "text", description: "O rótulo do lado de antes; `null` tira." },
    afterLabel: { control: "text", description: "O rótulo do lado de depois; `null` tira." },
    label: { control: "text", description: "O nome da alça para o leitor de tela." },
    disabled: { control: "boolean", description: "Prende a divisa onde está." },
    classNames: { control: "object", description: "Classes por parte." },
    slotProps: { control: false, description: "Props das duas imagens (`image`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A comparação antes e depois: dois conteúdos sobrepostos e uma divisa que segue o ponteiro, o toque e o teclado.",
      },
    },
  },
});

export const Playground = meta.story({});

export const Vertical = meta.story({
  parameters: {
    docs: {
      description: { story: "O antes em cima e o depois embaixo, com rótulos próprios." },
    },
  },
  args: {
    before: stockPlan.before,
    after: stockPlan.after,
    orientation: "vertical",
    defaultValue: 35,
    aspect: "photo",
    beforeLabel: "Em março",
    afterLabel: "Em dezembro",
    className: "w-full max-w-md",
  },
});

export const PeloTeclado = meta.story({
  name: "Pelo teclado",
  parameters: {
    docs: {
      description: {
        story: "A alça é um slider: setas de 1 em 1, Shift de 10 em 10, Home e End nas pontas.",
      },
    },
  },
  // O crítico: a divisa anda pelo teclado e diz a posição em palavras.
  play: async ({ canvas, args }) => {
    const slider = canvas.getByRole("slider", { name: "Comparar antes e depois" });
    await userEvent.tab();
    await expect(slider).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(slider).toHaveAttribute("aria-valuenow", "52");
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    await expect(slider).toHaveAttribute("aria-valuetext", "42% de antes, 58% de depois");
    await userEvent.keyboard("{End}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(100);
  },
});

export const DireitaParaEsquerda = meta.story({
  name: "Da direita para a esquerda",
  parameters: {
    docs: {
      description: {
        story: "Em RTL o antes fica à direita, e a seta leva a divisa: a esquerda aumenta.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div dir="rtl" className="w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const slider = canvas.getByRole("slider", { name: "Comparar antes e depois" });
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(slider).toHaveAttribute("aria-valuenow", "51");
  },
});

export const Presa = meta.story({
  parameters: {
    docs: { description: { story: "`disabled` prende a divisa e tira a alça do Tab." } },
  },
  args: { disabled: true, defaultValue: 70 },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Em 390 a caixa toma a largura; o dedo de lado move a divisa e o de cima para baixo rola a página.",
      },
    },
  },
  args: { aspect: "photo", className: "w-full" },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no fio, na alça e nos rótulos." } },
  },
  args: {
    classNames: {
      divider: "bg-primary ring-0",
      handle: "text-primary-outline",
      label: "bg-primary text-primary-foreground",
    },
  },
});
