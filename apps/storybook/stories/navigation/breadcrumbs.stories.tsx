import { FileTextIcon, HomeIcon, PackageIcon, TruckIcon } from "lucide-react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

import { Breadcrumbs } from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import preview from "../../.storybook/preview";

const catalogTrail = [
  { label: "Catálogo", href: "#catalogo" },
  { label: "Eletrônicos", href: "#catalogo/eletronicos" },
  { label: "Áudio", href: "#catalogo/eletronicos/audio" },
  { label: "Fones de ouvido", href: "#catalogo/eletronicos/audio/fones" },
  { label: "Sem fio", href: "#catalogo/eletronicos/audio/fones/sem-fio" },
  { label: "Intra-auriculares", href: "#catalogo/eletronicos/audio/fones/sem-fio/intra" },
  { label: "Fone X200 preto" },
];

const longTrail = [
  { label: "Início", href: "#inicio" },
  { label: "Projetos", href: "#projetos" },
  { label: "Reforma e ampliação da loja do centro histórico", href: "#projetos/12" },
  { label: "Documentos", href: "#projetos/12/documentos" },
  { label: "Contratos com fornecedores", href: "#projetos/12/documentos/contratos" },
  { label: "Contrato de fornecimento de mobiliário sob medida com cláusula de reajuste anual" },
];

const meta = preview.meta({
  title: "Navegação/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: [
      { label: "Clientes", href: "#clientes" },
      { label: "Mercado Central", href: "#clientes/1" },
      { label: "Pedido PED-1042" },
    ],
  },
  argTypes: {
    items: {
      control: "object",
      description: "Itens com `label`, `href` pronto e `icon` opcional; o último é a página atual.",
    },
    maxItems: {
      control: { type: "number", min: 2 },
      description:
        "Máximo de níveis à vista (mínimo 2). Passando disso, o meio vira o botão `…` com um menu de links.",
    },
    className: { control: false, description: "Classes da raiz (o `nav`)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `list`, `item`, `link`, `current`, `separator`, `icon` e `ellipsis` (`breadcrumbsParts`). Ver a story Customizado.",
    },
    slots: {
      control: false,
      description:
        "`separator`: nó ou função `({ index }, renderDefault)`. Ver a story Separador próprio.",
    },
  },
  parameters: {
    // A trilha fica no topo da página, na largura do conteúdo: o quadro
    // centralizado encolheria até o texto inteiro da página atual.
    layout: "padded",
    docs: {
      description: {
        component: `Trilha até a página atual, a partir de links prontos.

**Responsividade**
- A trilha quebra linha quando não cabe; nenhum item some.
- Cada item com link corta em 192px, com reticências; a página atual não tem teto e só corta quando não cabe na linha. A linha é a largura do contêiner: num pai que encolhe até o conteúdo (flex sem largura definida), dê largura à trilha (\`w-full\`). O nome inteiro abre num tooltip no mouse e no foco.
- Abaixo de 640px de tela (\`sm\`), 6px entre item e separador; a partir de 640px, 8px.

**Quando usar**
- Hierarquia de dois ou mais níveis (cliente, pedido; projeto, documento).

**Quando não usar**
- Em página de primeiro nível: não há para onde voltar.`,
      },
    },
  },
});

export const Playground = meta.story();

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    items: [
      { label: "Fornecedores", href: "#fornecedores" },
      {
        label: "Distribuidora de notas fiscais eletrônicas de fornecedores internacionais",
        href: "#a",
      },
      { label: "Fatura de segunda-feira com revisão manual das divergências encontradas" },
    ],
  },
});

export const TrilhaLonga = meta.story({
  name: "Trilha longa",
  parameters: {
    docs: {
      description: {
        story:
          "Seis níveis com nomes longos: cada link corta com reticências, a trilha quebra linha em vez de rolar e a página atual ocupa a própria linha, cortando só quando não cabe nela.",
      },
    },
  },
  args: { items: longTrail },
});

export const TrilhaComNivelSemLink = meta.story({
  name: "Trilha com nível sem link",
  parameters: {
    docs: {
      description: {
        story:
          "Um nível do meio sem `href` (uma seção sem página própria) vira texto no tom dos links em repouso, sem hover nem cursor de link: não é link nem página atual. Só o último nível leva `aria-current`. No celular, o último nível curto quebra para a própria linha inteiro, sem corte.",
      },
    },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    items: [
      { label: "Estoque", href: "#estoque" },
      { label: "Depósito Norte" },
      { label: "Prateleira B-12", href: "#prateleira" },
      { label: "Caixa 0458" },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: "Depósito Norte" })).toBeNull();
    await expect(canvas.getByText("Caixa 0458")).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Depósito Norte")).not.toHaveAttribute("aria-current");
    // O último nível, curto, cabe inteiro na linha: nada cortado.
    const current = canvas.getByText("Caixa 0458");
    await expect(current.scrollWidth).toBeLessThanOrEqual(current.clientWidth);
  },
});

export const ComIcones = meta.story({
  name: "Com ícones",
  parameters: {
    docs: {
      description: {
        story:
          "`icon` em cada nível, antes do rótulo. O ícone fica dentro do link, junto do rótulo (um alvo de clique só), e é decorativo: o nome acessível segue o `label`.",
      },
    },
  },
  args: {
    items: [
      { label: "Início", href: "#inicio", icon: <HomeIcon /> },
      { label: "Estoque", href: "#estoque", icon: <PackageIcon /> },
      { label: "Entregas", href: "#estoque/entregas", icon: <TruckIcon /> },
      { label: "Entrega ENT-3107", icon: <FileTextIcon /> },
    ],
  },
});

export const TrilhaLongaRecolhida = meta.story({
  name: "Trilha longa recolhida",
  parameters: {
    docs: {
      description: {
        story:
          "Catálogo de produtos com sete níveis e `maxItems={4}`: ficam o primeiro nível, o botão `…` e os três últimos. O botão abre um menu de links com os níveis do meio, e o Esc devolve o foco a ele.",
      },
    },
  },
  args: { maxItems: 4, items: catalogTrail },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Eletrônicos")).not.toBeInTheDocument();
    // O botão `…` tem ao menos 24px de lado (alvo mínimo).
    const box = canvas
      .getByRole("button", { name: "Mostrar 3 níveis ocultos" })
      .getBoundingClientRect();
    await expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar 3 níveis ocultos" }));
    const menu = within(await screen.findByRole("menu"));
    await expect(menu.getAllByRole("menuitem")).toHaveLength(3);
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Mostrar 3 níveis ocultos" })).toHaveFocus(),
    );
  },
});

export const SeparadorProprio = meta.story({
  name: "Separador próprio",
  parameters: {
    docs: {
      description: {
        story:
          "O slot `separator` troca o separador; aqui, uma barra. Em função, recebe `{ index }` (0 no primeiro) e o padrão. Para trocar o ícone em todo o kit, use `icons.separator` no `KitProvider`.",
      },
    },
  },
  args: { slots: { separator: <span aria-hidden>/</span> } },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`list`, `item`, `link`, `current`, `separator`, `icon` e `ellipsis`, em `breadcrumbsParts`), somadas às do kit: aqui os links ganham sublinhado, a página atual vira negrito, o separador fica mais apagado, os ícones ganham cor e o botão `…` ganha realce. A raiz (o `nav`) segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Breadcrumbs`); no conflito, vence a da instância. O espaço entre itens muda em 640px (`sm`): para vencê-lo, use a mesma variante (`sm:gap-4`). O contraste das classes trocadas é de quem as passa.",
      },
    },
  },
  args: {
    maxItems: 4,
    items: catalogTrail.map((item, index) =>
      index === 0 ? { ...item, icon: <HomeIcon /> } : item,
    ),
    className: "rounded-md border border-border px-3 py-2",
    classNames: {
      list: "sm:gap-4",
      link: "underline underline-offset-4",
      current: "font-semibold",
      separator: "opacity-50",
      icon: "text-primary",
      ellipsis: "rounded-full bg-muted px-1",
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { items: longTrail },
});
