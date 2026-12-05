import { useEffect, useState } from "react";
import { expect, within } from "storybook/test";

import { Progress } from "@geminexus/reactify/components/feedback/progress/progress";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Progress",
  component: Progress,
  args: { label: "Importando pedidos", value: 40, showValue: true, type: "linear" },
  argTypes: {
    label: {
      control: "text",
      description:
        "O que está andando; é o nome acessível. Sem ele, o nome é “Carregando” e o rótulo fica oculto.",
    },
    value: {
      control: { type: "range", min: 0, max: 100 },
      description: "De 0 a `max`; ausente é indeterminado.",
    },
    max: {
      control: "number",
      description: "Valor que fecha a tarefa.",
      table: { defaultValue: { summary: "100" } },
    },
    formatValue: {
      control: false,
      description: 'Texto do valor, mostrado e anunciado: `(3, 18) => "3 de 18 arquivos"`.',
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description:
        "`sm`, `md` ou `lg`, ou um número em px. No anel é o diâmetro (32, 56, 80); na barra, a altura do trilho (4, 6, 10).",
      table: { defaultValue: { summary: "md" } },
    },
    type: {
      control: "inline-radio",
      options: ["linear", "circular"],
      description: "`linear` (barra, padrão) ou `circular` (anel).",
    },
    showValue: {
      control: "boolean",
      description: "Mostra a porcentagem: ao lado do rótulo ou no centro do anel.",
    },
    hideLabel: {
      control: "boolean",
      description: "Rótulo só para leitor de tela, quando o lugar já diz o que carrega.",
    },
    color: {
      control: "text",
      description: "Tom do kit ou cor CSS livre. Padrão `progress` (azul de andamento).",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte, somadas às do kit: `label`, `track`, `indicator` e `value` (`progressParts`). A raiz fica no `className`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Progresso de uma tarefa longa: barra (\`linear\`) ou anel (\`circular\`), com valor conhecido ou indeterminado.

**Quando usar**
- Importação, envio de arquivo ou geração de relatório com porcentagem conhecida.
- Sem saber quanto falta, omita \`value\`: a barra mostra um traço que percorre a trilha e o anel, um arco que gira.
- O anel cabe onde não há largura (ao lado de um título, dentro de um item de lista).

**Quando não usar**
- Carregar uma tela: use \`Skeleton\`.
- Ação curta de botão: use \`Button loading\`.

**Comportamento**
- A cor padrão é o azul de andamento (\`progress\`), nunca o azul saturado da marca; \`color\` aceita outro tom ou uma cor livre.
- A mudança de valor anima com a duração base; com movimento reduzido, troca direto. O indeterminado fica parado, cheio e esmaecido.
- O leitor de tela ouve o rótulo e o valor (\`aria-valuenow\`); sem valor, nenhum número.
- Não muda de layout por tamanho de tela: a barra ocupa a largura do contêiner e o anel tem o diâmetro de \`size\` (56px no padrão) em qualquer tela. \`--progress-size\` segue valendo como sobrescrita do diâmetro por \`className\`.
- Sem \`label\`, o nome é “Carregando” e o rótulo fica oculto. Com \`max\` diferente de 100, o valor mostrado é a porcentagem de \`value/max\`, ou o texto de \`formatValue\`.
- Anel abaixo de 56px não mostra o valor: a porcentagem não cabe.`,
      },
    },
  },
});

export const Playground = meta.story({
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
});

export const Linear = meta.story({
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Importando pedidos" value={40} />
      <Progress label="Exportando faturas de março" value={100} />
      <Progress label="Conferindo estoque" value={8} showValue={false} />
      <Progress label="Gerando relatório de vendas" />
    </div>
  ),
});

export const Circular = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <Progress type="circular" label="Sincronizando clientes" value={40} />
      <Progress type="circular" label="Backup concluído" value={100} />
      <Progress type="circular" label="Calculando frete" />
      <Progress type="circular" label="Enviando catálogo" value={65} hideLabel />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "O último esconde o rótulo: o leitor de tela ainda ouve “Enviando catálogo”.",
      },
    },
  },
});

export const Tamanhos = meta.story({
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex items-center gap-6" data-testid="rings">
        <Progress type="circular" size="sm" label="Pequeno" value={40} />
        <Progress type="circular" size="md" label="Médio" value={40} />
        <Progress type="circular" size="lg" label="Grande" value={40} />
        <Progress type="circular" size={44} label="44px" value={40} showValue={false} />
      </div>
      <div className="flex flex-col gap-4" data-testid="bars">
        <Progress size="sm" label="Pequeno" value={40} />
        <Progress size="md" label="Médio" value={40} />
        <Progress size="lg" label="Grande" value={40} />
        <Progress size={14} label="14px" value={40} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // A altura do trilho vem do tamanho: 4, 6 e 10px, e o número em px.
    const tracks = within(canvasElement.querySelector<HTMLElement>("[data-testid=bars]")!)
      .getAllByRole("progressbar")
      .map(
        (bar) => bar.querySelector("[data-slot=progress-track]")!.getBoundingClientRect().height,
      );
    expect(tracks).toEqual([4, 6, 10, 14]);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Anel de 32, 56 e 80px e trilho de 4, 6 e 10px; um número vale em px. O traço do anel cresce junto com o diâmetro. O anel abaixo de 56px não mostra o valor.",
      },
    },
  },
});

export const Maximo = meta.story({
  name: "Máximo e texto do valor",
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress
        label="Enviando arquivos"
        value={3}
        max={18}
        formatValue={(value, max) => `${value} de ${max} arquivos`}
      />
      <Progress label="Conferindo itens do pedido" value={9} max={18} />
      <Progress value={65} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`formatValue` troca o texto mostrado e anunciado. Sem ele, `max` diferente de 100 mostra a porcentagem. O último não tem `label`: o nome é “Carregando” e o rótulo fica oculto.",
      },
    },
  },
});

export const Cores = meta.story({
  render: () => (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {kitTones.map((tone) => (
        <Progress key={tone} label={`Tom ${tone}`} value={60} color={tone} />
      ))}
      <Progress label="Cor livre #2f6f5e" value={60} color="#2f6f5e" />
      <Progress label="Cor livre no anel" value={60} color="#2f6f5e" type="circular" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Todos os tons do kit e uma cor livre. Use a cor para o significado (sucesso, aviso), não para enfeitar: o padrão serve para quase tudo.",
      },
    },
  },
});

// Valor que sobe sozinho, para ver o preenchimento animar entre os passos.
function useClimbingValue(): number {
  const [value, setValue] = useState(10);
  useEffect(() => {
    const id = window.setInterval(() => setValue((v) => (v >= 100 ? 10 : v + 15)), 1200);
    return () => window.clearInterval(id);
  }, []);
  return Math.min(100, value);
}

function Animated() {
  const value = useClimbingValue();
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Processando pagamentos" value={value} />
      <Progress type="circular" label="Processando pagamentos" value={value} />
    </div>
  );
}

export const Animado = meta.story({
  render: () => <Animated />,
  parameters: {
    docs: {
      description: {
        story:
          "O valor muda a cada 1,2s e o preenchimento anda com a duração base. Com movimento reduzido, salta direto.",
      },
    },
  },
});

const uploads = [
  { name: "contrato-fornecedor-2026.pdf", value: 82 },
  { name: "fotos-do-produto-lote-14-com-nome-de-arquivo-bem-longo.zip", value: 37 },
  { name: "planilha-de-precos.xlsx", value: undefined },
];

export const EmContexto = meta.story({
  name: "Em contexto",
  render: () => (
    <Card title="Anexos do pedido 1042" className="w-full max-w-md">
      <ul className="flex flex-col gap-3">
        {uploads.map((file) => (
          <li key={file.name} className="flex items-center gap-3">
            <Progress
              type="circular"
              label={`Enviando ${file.name}`}
              value={file.value}
              size={40}
              showValue={false}
              hideLabel
              className="shrink-0"
            />
            <span className="min-w-0 text-ui break-all">{file.name}</span>
          </li>
        ))}
      </ul>
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Anel de 40px (`size={40}`) sem porcentagem ao lado de cada arquivo, nome longo quebrando; o terceiro ainda não sabe o tamanho e fica indeterminado.",
      },
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  render: Linear.input.render,
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`label`, `track`, `indicator` e `value`, listadas em `progressParts`), somadas às do kit: o rótulo em negrito, a porcentagem em destaque, o trilho mais grosso e o traço arredondado. No anel, `track` e `indicator` são os dois círculos. A raiz segue no `className`. As mesmas chaves valem nos padrões (chave `Progress`); no conflito, vence a da instância.",
      },
    },
  },
  args: {
    label: "Importando clientes",
    value: 65,
    className: "max-w-sm",
    classNames: {
      label: "font-semibold",
      value: "font-semibold text-foreground",
      track: "h-3",
      indicator: "rounded-full",
    },
  },
});
