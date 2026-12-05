import { fn } from "storybook/test";
import { CircleCheckIcon, TagIcon, TruckIcon } from "lucide-react";

import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import { Chip, type ChipVariant } from "@geminexus/reactify/components/content/chip/chip";
import preview from "../../.storybook/preview";

// `plain` fica de fora: só vale em chip clicável (story `Clicável`).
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
        component: `Rótulo curto num tom: atributo, filtro aplicado, etiqueta. Superfície estática; só o fechar é interativo. Numa linha é pílula; sem espaço, o rótulo quebra e a pílula vira cantos de cartão, sem cortar o texto.

**Quando usar**
- Atributo de um recurso (modelo, ambiente, categoria).
- Filtro aplicado, com \`closable\` para removê-lo.

**Quando não usar**
- Para o estado de um pedido: use \`variant="stamp"\`.
- Para uma ação de verdade (enviar, salvar): use um \`Button\`; o chip clicável (\`onClick\` ou \`href\`) é para filtro e navegação leve.
- Para contagem: use o texto tabular ou a \`Metric\`.`,
      },
    },
  },
});

export const Playground = meta.story();

export const Matriz = meta.story({
  name: "Variantes e cores",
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

export const IconesEFechar = meta.story({
  name: "Ícones e fechar",
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      <Chip {...args} prependIcon={<TruckIcon />}>
        Frete expresso
      </Chip>
      <Chip {...args} color="success" appendIcon={<CircleCheckIcon />}>
        Publicado
      </Chip>
      <Chip {...args} variant="outlined" prependIcon={<TagIcon />} closable>
        Categoria: financeiro
      </Chip>
      <Chip {...args} variant="flat" color="primary" closable closeLabel="Remover filtro Modelo">
        Modelo: rápido
      </Chip>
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

export const TextoLongo = meta.story({
  name: "Texto longo",
  parameters: {
    docs: {
      description: {
        story:
          "Sem espaço, o rótulo quebra e a pílula vira cantos de cartão; o texto nunca é cortado. O quadro tracejado é a largura disponível.",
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

export const Carimbo = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          '`variant="stamp"`: tinta tonal, fio na cor do estado e letra menor em caixa alta, para o estado de um pedido. O ícone repete o estado sem depender da cor. O rótulo longo quebra em vez de cortar.',
      },
    },
  },
  render: (args) => (
    <div className="flex w-80 flex-col items-start gap-3">
      <Chip
        {...args}
        variant="stamp"
        color="success"
        density="compact"
        prependIcon={<CircleCheckIcon />}
      >
        Pago
      </Chip>
      <Chip {...args} variant="stamp" color="warning" density="compact" prependIcon={<TruckIcon />}>
        Pendente
      </Chip>
      <Chip {...args} variant="stamp" color="danger" density="compact" prependIcon={<TagIcon />}>
        Cancelado: pedido devolvido pelo cliente após a conferência do estoque
      </Chip>
    </div>
  ),
});

export const Carregando = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`loading` gira o `prependIcon`; sem ele, gira o ícone `loading` do `KitProvider`. Com movimento reduzido o ícone para (troca direta, sem giro).",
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

export const Clicavel = meta.story({
  name: "Clicável",
  parameters: {
    docs: {
      description: {
        story:
          "`onClick` desenha um botão; `href`, o link do `linkRenderer` (aqui um `<a>` de teste). Ganha tinta no hover e anel de foco. Não aceita `closable`. `plain` só existe aqui.",
      },
    },
  },
  render: () => (
    <KitProvider
      linkRenderer={(href, children, props) => (
        <a href={href} onClick={(event) => event.preventDefault()} {...props}>
          {children}
        </a>
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Chip variant="tonal" onClick={fn()}>
          Pedidos
        </Chip>
        <Chip variant="outlined" onClick={fn()}>
          Clientes
        </Chip>
        <Chip variant="plain" onClick={fn()}>
          Produtos
        </Chip>
        <Chip variant="tonal" color="primary" href="/faturas" prependIcon={<TagIcon />}>
          Faturas
        </Chip>
      </div>
    </KitProvider>
  ),
});

export const Selecionado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`selected` no chip com `onClick`: `aria-pressed`, o ✓ antes do rótulo e a superfície `tonal` no `color`. Para um grupo de filtros com o estado pronto, use o `ChipGroup`.",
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
        story:
          "`disabled` no clicável: o botão fica `disabled` e o link vira texto com `aria-disabled`, sem destino.",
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

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`prependIcon`, `appendIcon`, `label` e `close`, listadas em `chipParts`), somadas às do kit: aqui o rótulo vira caixa alta com espaçamento, o ícone ganha cor e o fechar escurece no hover. A raiz segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Chip`); no conflito, vence a da instância, e `classNames.close` vence o `className` dos padrões do `Button`.",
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
