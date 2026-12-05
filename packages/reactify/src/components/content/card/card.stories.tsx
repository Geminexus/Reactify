import { ImageOffIcon, PackageOpenIcon, ReceiptTextIcon, TruckIcon } from "lucide-react";
import { expect } from "storybook/test";

import { Button } from "../../actions/button/button";
import { cn } from "../../../lib/utils";
import { Card, type CardVariant } from "./card";
import {
  ProductCard,
  ProductGrid,
  productHref,
  productImage,
  products,
} from "./product-card.fixtures";
import preview from "../../../../../../apps/docs/.storybook/preview";

const variants: CardVariant[] = ["outlined", "flat", "tonal", "plain"];

const summary = (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
    <dt className="text-muted-foreground">Depósito</dt>
    <dd>Centro de distribuição Sul</dd>
    <dt className="text-muted-foreground">Em estoque</dt>
    <dd className="tabular-nums">1.248 unidades</dd>
    <dt className="text-muted-foreground">Valor</dt>
    <dd className="tabular-nums">R$ 86.420,00</dd>
  </dl>
);

const actions = (
  <>
    <Button variant="text">Ver movimentações</Button>
    <Button variant="flat" color="primary">
      Repor estoque
    </Button>
  </>
);

/**
 * Mídia encostada no padding do cartão: segue a regra do raio aninhado, o raio
 * do quadro menos o padding da densidade, com o `xs` como piso.
 */
const insetRadiusClass =
  "rounded-[max(var(--radius-xs),calc(var(--radius-xl)-var(--density-block-padding)))]";

const meta = preview.meta({
  title: "Conteúdo/Card",
  component: Card,
  args: {
    variant: "outlined",
    density: "default",
    loading: false,
    title: "Estoque de canecas",
    subtitle: "Atualizado há 2 horas",
    children: summary,
    actions,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: variants,
      description:
        "Superfície: `outlined` é a folha com fio; `flat`, a folha sem fio; `tonal`, o papel batido; `plain`, sem superfície, fio nem padding.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Espaçamento interno (escala de bloco).",
      table: { defaultValue: { summary: "default" } },
    },
    title: { control: "text", description: "Título do cartão." },
    subtitle: { control: "text", description: "Linha de apoio sob o título." },
    actions: { control: false, description: "Ações no rodapé, alinhadas ao fim." },
    children: { control: false, description: "Conteúdo." },
    headingLevel: {
      control: "inline-radio",
      options: [undefined, 2, 3, 4],
      description:
        "Nível do heading do título. Com ele, a raiz vira `<section>` (region nomeada pelo título).",
    },
    headerActions: { control: false, description: "Ações alinhadas ao título, no cabeçalho." },
    media: {
      control: false,
      description:
        "Mídia de ponta a ponta acima do cabeçalho; o kit leva até a borda em qualquer densidade e repete o raio do quadro no topo.",
    },
    href: {
      control: "text",
      description:
        "Destino do cartão inteiro: o link fica no título e se estica sobre o cartão. As ações ficam acima dele. Exige `title`.",
    },
    loading: {
      control: "boolean",
      description: "Barra indeterminada no topo e `aria-busy` na raiz.",
      table: { defaultValue: { summary: "false" } },
    },
    prependIcon: {
      control: false,
      description: "Ícone à frente do título, numa caixa tonal (`ReactNode`).",
    },
    className: { control: false, description: "Classes da raiz (sombra, margem, fio)." },
    classNames: {
      control: "object",
      description:
        "Classes por parte: `media`, `header`, `prependIcon`, `title`, `subtitle`, `headerActions`, `actions` e `loader` (`cardParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Superfície de quadro, com áreas de título, conteúdo e ações.

**Responsividade**
- O cartão não muda de layout por tela: ocupa a largura do contêiner, e as ações do rodapé quebram linha quando não cabem. Quem monta a grade decide as colunas (na story "Grade de produtos": uma coluna abaixo de 640px, duas a partir de 640px e três a partir de 1024px).

**Quando usar**
- Resumo de um recurso, grupo de campos, bloco de detalhe ao lado do conteúdo.
- Vitrine de itens com imagem (produtos, imóveis, cursos), em grade.

- Cartão que leva a outra página (\`href\`), com ações próprias que não navegam.

**Quando não usar**
- Para dividir uma página em blocos sem quadro: use \`variant="plain"\` com \`headingLevel\`; o separador por fio é do contexto (\`className\`).
- Para item de lista clicável: use a \`List\`.
- Cartão dentro de cartão: separe por fio ou espaço.`,
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
});

export const Variantes = meta.story({
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-4">
      {variants.map((variant) => (
        <Card key={variant} {...args} variant={variant} title={variant} />
      ))}
    </div>
  ),
});

export const Densidades = meta.story({
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      {(["compact", "default", "comfortable"] as const).map((density) => (
        <Card key={density} {...args} density={density} title={density} />
      ))}
    </div>
  ),
});

export const ComImagem = meta.story({
  name: "Com imagem",
  parameters: {
    docs: {
      description: {
        story:
          "A mídia entra como conteúdo, depois do título. Encostada no padding, ela usa o raio do quadro menos o padding da densidade (`--density-block-padding`), com o raio `xs` como piso: `rounded-[max(var(--radius-xs),calc(var(--radius-xl)-var(--density-block-padding)))]`. A imagem é um `<img>` com `alt`, em `aspect-video` e `object-cover`.",
      },
    },
  },
  args: {
    title: "Luminária de mesa articulada",
    subtitle: "Iluminação · SKU LUM-0042",
    children: (
      <div className="flex flex-col gap-3">
        <img
          src={productImage("luminaria")}
          alt="Luminária de mesa com cúpula amarela"
          className={cn("aspect-video w-full object-cover", insetRadiusClass)}
        />
        <p className="text-ui text-pretty">
          Braço de alumínio com duas articulações e cúpula giratória. Lâmpada LED inclusa.
        </p>
        <span className="text-title">R$ 189,00</span>
      </div>
    ),
    actions: (
      <>
        <Button variant="text">Ver detalhes</Button>
        <Button variant="flat" color="primary">
          Adicionar ao pedido
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
});

export const TextoLongo = meta.story({
  name: "Texto longo",
  parameters: {
    docs: {
      description: {
        story:
          "Título e linha de apoio longos quebram linha (palavra sem espaço quebra em qualquer ponto); o texto do conteúdo segue a medida de leitura.",
      },
    },
  },
  args: {
    title:
      "Inventário trimestral do centro de distribuição Sul com conferência de lotes vencidos e avariados",
    subtitle:
      "Responsável: equipe de logística reversa · prazo de entrega do relatório em 15 de dezembro · código INV-2026-Q4-SUL-CONFERENCIA-COMPLETA",
    children: (
      <p className="max-w-[70ch] text-ui text-pretty">
        A contagem cobre os 14 corredores do depósito, incluindo a área de quarentena. Os lotes com
        validade abaixo de 30 dias saem para a lista de promoção; os avariados seguem para a
        devolução ao fornecedor, com foto e número da nota fiscal de entrada. A divergência acima de
        2% em qualquer corredor pede uma segunda contagem, feita por outra pessoa da equipe.
      </p>
    ),
    actions: (
      <>
        <Button variant="text">Baixar planilha de contagem</Button>
        <Button variant="outlined" color="neutral">
          Atribuir corredores
        </Button>
        <Button variant="flat" color="primary">
          Iniciar inventário
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-md">
      <Card {...args} />
    </div>
  ),
});

export const Vazio = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Sem itens, o cartão explica o que falta e oferece a ação que resolve, em vez de ficar em branco.",
      },
    },
  },
  args: {
    title: "Entregas de hoje",
    subtitle: undefined,
    children: (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <PackageOpenIcon aria-hidden className="size-8 text-muted-foreground" />
        <span className="text-ui text-foreground">Nenhuma entrega agendada para hoje.</span>
        <span className="max-w-[40ch] text-meta text-muted-foreground">
          As entregas aparecem aqui quando um pedido é faturado com data para hoje.
        </span>
      </div>
    ),
    actions: (
      <Button variant="outlined" color="neutral">
        Agendar entrega
      </Button>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
});

export const GradeDeProdutos = meta.story({
  name: "Grade de produtos",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Muitos cartões em grade, cada um com a imagem de ponta a ponta no topo (`media`) e levando à página do produto (`href`): uma coluna abaixo de 640px, duas a partir de 640px (`sm`) e três a partir de 1024px (`lg`). O rodapé desce até a base (`classNames.actions`), e preço e ação ficam alinhados entre os cartões.",
      },
    },
  },
  render: (args) => <ProductGrid variant={args.variant} density={args.density} linked />,
});

export const MidiaNoTopo = meta.story({
  name: "Mídia no topo",
  parameters: {
    docs: {
      description: {
        story:
          "A `media` vai de ponta a ponta acima do cabeçalho: o kit põe a margem negativa da densidade e o raio do quadro no topo, sem `calc()` no app. A proporção fica com a imagem (`aspect-video object-cover`).",
      },
    },
  },
  render: (args) => (
    <div className="w-full max-w-80">
      <ProductCard product={products[0]} variant={args.variant} density={args.density} />
    </div>
  ),
});

export const MidiaCompacta = meta.story({
  name: "Mídia compacta",
  parameters: {
    docs: {
      description: {
        story:
          'Com `density="compact"`, a mídia acompanha o padding menor do cartão e continua de ponta a ponta, sem passar da borda.',
      },
    },
  },
  args: { density: "compact" },
  render: (args) => (
    <div className="w-full max-w-72">
      <ProductCard product={products[3]} variant={args.variant} density={args.density} />
    </div>
  ),
  play: async ({ canvas }) => {
    const image = await canvas.findByRole("img", { name: products[3].alt });
    const card = image.closest<HTMLElement>("[data-slot=card]");
    if (!card) throw new Error("A imagem não está dentro de um cartão.");
    // A mídia encosta na borda interna (dentro do fio de 1px), dos dois lados e no topo.
    const frame = card.getBoundingClientRect();
    const border = parseFloat(getComputedStyle(card).borderLeftWidth);
    const media = image.getBoundingClientRect();
    await expect(Math.round(media.left - frame.left)).toBe(border);
    await expect(Math.round(frame.right - media.right)).toBe(border);
    await expect(Math.round(media.top - frame.top)).toBe(border);
  },
});

export const Clicavel = meta.story({
  name: "Clicável",
  parameters: {
    docs: {
      description: {
        story:
          "Com `href`, o título vira o link e se estica sobre o cartão: o clique em qualquer ponto abre o produto, e o foco desenha o anel no cartão inteiro. O botão do rodapé fica acima do link e não navega.",
      },
    },
  },
  render: (args) => (
    <div className="w-full max-w-80">
      <ProductCard
        product={products[1]}
        variant={args.variant}
        density={args.density}
        href={productHref(products[1])}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: products[1].name });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    // O anel de foco fica no cartão inteiro, não só no título.
    const card = link.closest<HTMLElement>("[data-slot=card]");
    await expect(card && getComputedStyle(card).outlineStyle).toBe("solid");
    // O botão segue clicável por cima do link esticado.
    const add = canvas.getByRole("button", { name: "Adicionar" });
    const box = add.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    await expect(add.contains(hit)).toBe(true);
  },
});

export const Carregando = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Com `loading`, uma barra indeterminada corre no topo e a raiz ganha `aria-busy`; o número anterior segue à mostra até o novo chegar.",
      },
    },
  },
  args: {
    loading: true,
    title: "Entregas de hoje",
    subtitle: "Atualizado às 14:20",
    prependIcon: <TruckIcon aria-hidden />,
    children: (
      <div className="flex flex-col gap-1">
        <span className="text-display tabular-nums">42</span>
        <span className="text-meta text-muted-foreground">12 em rota, 3 com atraso</span>
      </div>
    ),
    actions: undefined,
  },
  render: (args) => (
    <div className="w-80 max-w-full">
      <Card {...args} />
    </div>
  ),
});

export const ComIcone = meta.story({
  name: "Com ícone",
  parameters: {
    docs: {
      description: {
        story:
          "O `prependIcon` fica à frente do título, numa caixa tonal; com `headerActions`, as ações seguem à direita a partir de 640px (`sm`).",
      },
    },
  },
  args: {
    title: "Faturas a vencer",
    subtitle: "Próximos 7 dias",
    prependIcon: <ReceiptTextIcon aria-hidden />,
    headerActions: (
      <Button variant="text" size="sm">
        Ver todas
      </Button>
    ),
    children: (
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
        <dt className="text-muted-foreground">Faturas</dt>
        <dd className="tabular-nums">18</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="tabular-nums">R$ 24.310,90</dd>
      </dl>
    ),
    actions: undefined,
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
});

export const SemImagem = meta.story({
  name: "Sem imagem",
  parameters: {
    docs: {
      description: {
        story:
          "Produto ainda sem imagem: um quadro neutro no lugar da mídia, com a mesma proporção, para a grade não pular. O quadro é decorativo (`aria-hidden`); o aviso vai em texto.",
      },
    },
  },
  args: {
    title: "Porta-copos de cortiça (4 un.)",
    subtitle: "Cozinha · SKU COZ-0310",
    children: (
      <div className="flex flex-col gap-3">
        <div
          aria-hidden
          className={cn(
            "flex aspect-video items-center justify-center bg-linear-to-br from-secondary to-muted text-muted-foreground",
            insetRadiusClass,
          )}
        >
          <ImageOffIcon className="size-10" />
        </div>
        <p className="text-meta text-muted-foreground">Imagem ainda não cadastrada.</p>
        <span className="text-title">R$ 29,90</span>
      </div>
    ),
    actions: (
      <Button variant="outlined" color="neutral">
        Enviar imagem
      </Button>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-80">
      <Card {...args} />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`header`, `title`, `subtitle`, `headerActions` e `actions`, listadas em `cardParts`), somadas às do kit: aqui o título vira tabular e limitado a duas linhas, as ações do cabeçalho ganham um fundo próprio, e o rodapé ganha um fio e quebra as ações em coluna abaixo de 640px (`sm`). A raiz segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Card`), e as classes de cada nível somam; no conflito, vence a da instância. O contraste das classes do consumidor é responsabilidade dele.",
      },
    },
  },
  args: {
    title:
      "Fatura 2026-11-0457 · Distribuidora Horizonte de Materiais de Construção e Acabamento Ltda.",
    subtitle: "Vence em 15 de dezembro · 3 parcelas · emitida por equipe de faturamento",
    headerActions: (
      <Button variant="outlined" color="neutral">
        Imprimir
      </Button>
    ),
    classNames: {
      title: "line-clamp-2 tabular-nums",
      headerActions: "rounded-md bg-secondary p-1",
      actions: "flex-col items-stretch border-t border-border pt-4 sm:flex-row sm:items-center",
    },
    children: (
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
        <dt className="text-muted-foreground">Itens</dt>
        <dd className="tabular-nums">42 produtos</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="tabular-nums">R$ 18.930,40</dd>
        <dt className="text-muted-foreground">Situação</dt>
        <dd>Aguardando pagamento</dd>
      </dl>
    ),
    actions: (
      <>
        <Button variant="text">Baixar PDF</Button>
        <Button variant="outlined" color="neutral">
          Enviar segunda via
        </Button>
        <Button variant="flat" color="primary">
          Registrar pagamento
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-md">
      <Card {...args} />
    </div>
  ),
});

export const PlanoComoSecao = meta.story({
  name: "Plano como seção",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          '`variant="plain"` com `headingLevel`: seção da página sem quadro, nomeada pelo heading (region). O fio entre as seções vem do `className` de quem as empilha. Abaixo de 640px (`sm`), o cabeçalho empilha, com as ações embaixo do título; a partir dele, as ações ficam à direita. Título e apoio longos quebram linha.',
      },
    },
  },
  render: () => (
    <div className="flex max-w-2xl flex-col gap-5">
      <Card
        variant="plain"
        headingLevel={2}
        title="Dados do produto"
        subtitle="Nome, código e categoria que aparecem no catálogo."
        headerActions={
          <Button variant="outlined" color="neutral">
            Editar
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ui">
          <dt className="text-muted-foreground">Nome</dt>
          <dd>Caneca de cerâmica 350 ml</dd>
          <dt className="text-muted-foreground">SKU</dt>
          <dd className="font-mono">CAN-350</dd>
        </dl>
      </Card>
      <Card
        variant="plain"
        headingLevel={2}
        title="Integração com os sistemas financeiros das filiais da região Centro-Oeste e conciliação dos extratos"
        subtitle="Atualizados a cada venda, com conferência diária pela equipe de faturamento das filiais."
        headerActions={
          <>
            <Button variant="text">Exportar histórico</Button>
            <Button variant="outlined" color="neutral">
              Repor estoque
            </Button>
          </>
        }
        className="border-t border-border pt-5"
      >
        <p className="text-body">R$ 39,90 · 214 unidades em 2 depósitos</p>
      </Card>
    </div>
  ),
});

export const SoConteudo = meta.story({
  name: "Só conteúdo",
  parameters: {
    docs: { description: { story: "Sem título nem ações, o cartão é só a superfície." } },
  },
  args: { title: undefined, subtitle: undefined, actions: undefined },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
});
