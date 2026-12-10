import { expect, fn, within } from "storybook/test";
import { CircleCheckIcon, TagIcon, TruckIcon } from "lucide-react";

import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import { Chip, type ChipVariant } from "@geminexus/reactify/components/content/chip/chip";
import preview from "../../.storybook/preview";

// `plain` fica de fora: só vale em chip clicável.
const variants: Exclude<ChipVariant, "plain">[] = ["flat", "tonal", "outlined", "text", "stamp"];

const longLabel = "Conciliação dos contratos de manutenção predial de março";

const meta = preview.meta({
  title: "Conteúdo/Chip",
  component: Chip,
  args: {
    children: "Ativo",
    variant: "tonal",
    color: "neutral",
    density: "default",
    closable: false,
    onClose: fn(),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: variants,
      description: "Estilo da superfície.",
      table: { defaultValue: { summary: "tonal" } },
    },
    color: {
      control: "select",
      options: kitTones,
      description: "Papel: um tom do kit ou uma cor livre (`#3366ff`).",
      table: { defaultValue: { summary: "neutral" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura e espaçamento.",
      table: { defaultValue: { summary: "default" } },
    },
    size: {
      control: "inline-radio",
      options: ["md", "lg"],
      description:
        "Alvo do chip: `md` segue a densidade; `lg` tem a altura do Button `lg`, com o texto no meio.",
      table: { defaultValue: { summary: "md" } },
    },
    prependIcon: { control: false, description: "Ícone antes do rótulo (decorativo)." },
    appendIcon: { control: false, description: "Ícone depois do rótulo (decorativo)." },
    closable: {
      control: "boolean",
      description: "Mostra o botão de fechar, que chama `onClose`.",
      table: { defaultValue: { summary: "false" } },
    },
    onClose: { control: false, description: "Chamado no clique do botão de fechar." },
    closeLabel: {
      control: "text",
      description: 'Nome acessível do fechar. Padrão: `chipClose` das mensagens ("Remover").',
    },
    selected: {
      control: false,
      description:
        "Só no chip com `onClick`: marcado, com `aria-pressed`, o ✓ e a superfície `tonal`.",
    },
    disabled: {
      control: false,
      description: "Só no chip clicável: o botão fica `disabled`; o link vira texto sem destino.",
    },
    children: { control: "text", description: "O rótulo." },
    className: { control: false, description: "Classes do chip (a raiz)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `prependIcon`, `appendIcon`, `label` e `close` (`chipParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Rótulo curto num tom: atributo, filtro aplicado, etiqueta ou carimbo de estado.",
      },
    },
  },
});

export const Playground = meta.story();

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: { story: "Cada `variant` em cada tom do kit, mais uma cor livre." },
    },
    // A cor livre (`#7c3aed`) é do consumidor e não passa 4.5:1 nos dois temas;
    // o contraste dela é de quem a passa. Os tons do kit têm o contraste
    // coberto pelo `contrast.test.ts` e pelas outras stories do Chip.
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: (args) => (
    <div className="flex flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-meta text-muted-foreground">{variant}</span>
          {[...kitTones, "#7c3aed" as const].map((color) => (
            <Chip key={color} {...args} variant={variant} color={color}>
              {color}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  ),
});

export const Densidades = meta.story({
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {(["compact", "default", "comfortable"] as const).map((density) => (
        <Chip key={density} {...args} density={density} prependIcon={<TagIcon />} closable>
          {density}
        </Chip>
      ))}
    </div>
  ),
});

export const Tamanhos = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "O `lg` tem a altura do Button `lg` (51 px no celular, 40 px de `sm:` em diante) e o texto no meio, também no carimbo e com o fechar.",
      },
    },
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Chip {...args} size="md" prependIcon={<TagIcon />}>
          Médio
        </Chip>
        <Chip {...args} size="lg" prependIcon={<TagIcon />}>
          Grande
        </Chip>
        <Chip {...args} size="lg" closable>
          Grande com fechar
        </Chip>
        <Chip {...args} variant="stamp" color="success" size="lg">
          Pago
        </Chip>
      </div>
      <div className="w-56 border border-dashed border-border p-2">
        <Chip {...args} size="lg" prependIcon={<TagIcon />}>
          Conciliação dos contratos de manutenção predial de março
        </Chip>
      </div>
    </div>
  ),
});

export const TextoLongo = meta.story({
  name: "Texto longo",
  parameters: {
    docs: {
      description: {
        story:
          "O rótulo quebra e a pílula vira cantos de cartão; o quadro tracejado é a largura disponível.",
      },
    },
  },
  render: (args) => (
    <div className="flex w-80 flex-col items-start gap-2 border border-dashed border-border p-2">
      <Chip {...args}>Curto</Chip>
      <Chip {...args} prependIcon={<TagIcon />} closable>
        {longLabel}
      </Chip>
      <Chip {...args} variant="outlined" color="progress">
        {longLabel}
      </Chip>
    </div>
  ),
});

export const Carregando = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`loading` gira o `prependIcon` ou, sem ele, o ícone `loading` do `KitProvider`.",
      },
    },
  },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Chip {...args} variant="stamp" color="progress" density="compact" loading>
        Processando
      </Chip>
      <Chip
        {...args}
        variant="stamp"
        color="progress"
        density="compact"
        loading
        prependIcon={<TruckIcon />}
      >
        Em separação
      </Chip>
    </div>
  ),
});

export const Selecionado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`selected` no chip com `onClick`: `aria-pressed`, o ✓ e a superfície `tonal`.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Chip variant="outlined" color="primary" selected onClick={fn()}>
        Frete grátis
      </Chip>
      <Chip variant="outlined" selected={false} onClick={fn()}>
        Retirada na loja
      </Chip>
      <Chip variant="outlined" color="success" selected onClick={fn()}>
        Em estoque
      </Chip>
    </div>
  ),
});

export const Desabilitado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "O botão fica `disabled` e o link vira texto com `aria-disabled`.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Chip variant="outlined" disabled onClick={fn()}>
        Estornado
      </Chip>
      <Chip variant="tonal" color="primary" disabled href="/faturas" prependIcon={<TagIcon />}>
        Faturas
      </Chip>
    </div>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      <Chip {...args} closable>
        Ambiente: produção
      </Chip>
      <Chip {...args} color="info" prependIcon={<TagIcon />} closable>
        {longLabel}
      </Chip>
      <Chip {...args} variant="outlined">
        Frete expresso
      </Chip>
    </div>
  ),
});

export const ClicavelNoCelular = meta.story({
  name: "Clicável no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Em 390, o chip solto que clica (botão ou link) leva a área de toque a 44px, sem mudar o desenho, como o do ChipGroup.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Chip onClick={fn()}>Frete expresso</Chip>
      <Chip href="/faturas" prependIcon={<TagIcon />}>
        Faturas
      </Chip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const element of [
      canvas.getByRole("button", { name: "Frete expresso" }),
      canvas.getByRole("link", { name: "Faturas" }),
    ]) {
      const area = getComputedStyle(element, "::after");
      await expect(Number.parseFloat(area.height)).toBeGreaterThanOrEqual(44);
      await expect(Number.parseFloat(area.width)).toBeGreaterThanOrEqual(44);
    }
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` em `prependIcon`, `label` e `close`, somadas às do kit.",
      },
    },
  },
  args: {
    closable: true,
    color: "info",
    prependIcon: <TruckIcon />,
    children: "Frete grátis",
    className: "shadow-sm",
    classNames: {
      prependIcon: "text-info",
      label: "font-semibold tracking-wide uppercase",
      close: "hover:not-data-disabled:bg-foreground/20",
    },
  },
});
