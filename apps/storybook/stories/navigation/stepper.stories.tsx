import { CreditCardIcon, PackageIcon, TruckIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

import {
  Stepper,
  type StepConfig,
  type StepperLayout,
} from "@geminexus/reactify/components/navigation/stepper/stepper";
import { CheckoutWizard, ValidatedCheckout } from "./stepper-examples";
import preview from "../../.storybook/preview";

const checkout = [
  { id: "cart", title: "Carrinho", description: "Confira itens e quantidades." },
  { id: "shipping", title: "Entrega", description: "Endereço e prazo do frete." },
  { id: "payment", title: "Pagamento", description: "Cartão, boleto ou Pix." },
  { id: "confirm", title: "Confirmação", description: "Revise e feche o pedido." },
] satisfies StepConfig[];

const customerSignup = [
  {
    id: "personal",
    title: "Dados pessoais",
    description:
      "Nome completo, CPF e data de nascimento, exatamente como aparecem no documento de identidade.",
  },
  {
    id: "address",
    title: "Endereço de cobrança",
    description:
      "Usado na nota fiscal e nas faturas mensais; pode ser diferente do endereço de entrega.",
  },
  {
    id: "contact",
    title: "Contato",
    description: "E-mail e telefone para avisos de pedido, cobrança e suporte.",
  },
  { id: "review", title: "Revisão" },
] satisfies StepConfig[];

const invoiceFlow = [
  { id: "draft", title: "Rascunho" },
  { id: "items", title: "Itens" },
  { id: "taxes", title: "Impostos" },
  { id: "discounts", title: "Descontos" },
  { id: "approval", title: "Aprovação" },
  { id: "issue", title: "Emissão" },
  { id: "send", title: "Envio" },
  { id: "paid", title: "Pagamento" },
] satisfies StepConfig[];

const meta = preview.meta({
  title: "Navegação/Stepper",
  component: Stepper,
  args: { steps: checkout, value: "payment", label: "Etapas do pedido", layout: "horizontal" },
  argTypes: {
    steps: {
      control: "object",
      description:
        "Etapas: `id`, `title`, `description?`, `icon?`, `error?`, `disabled?`, `optional?`, `content?`, `done?` (vence a posição), `clickable?` (vence o do Stepper) e `panel?` (liga o assistente; nó ou função com os controles).",
    },
    value: {
      control: "inline-radio",
      options: checkout.map((step) => step.id),
      description:
        "`id` da etapa em andamento (controlado); as anteriores contam como concluídas, salvo `done`.",
    },
    defaultValue: {
      control: false,
      description: "Etapa inicial no modo não controlado.",
      table: { defaultValue: { summary: "a primeira etapa habilitada" } },
    },
    onValueChange: {
      control: false,
      description: "Pedido de troca de etapa (clique, Continuar, Voltar, `goTo`).",
    },
    layout: {
      control: "inline-radio",
      options: ["horizontal", "compact", "vertical"] satisfies StepperLayout[],
      description:
        '`horizontal` com seta; `compact` com fio no topo; `vertical` em coluna (no assistente, ao lado do painel quando o contêiner passa de 768px). Aceita valor por breakpoint (`{ mobile: "vertical" }`), trocado na hidratação.',
      table: { defaultValue: { summary: "horizontal" } },
    },
    clickable: {
      control: "inline-radio",
      options: [false, true, "visited"],
      description:
        "Etapas viram botão: `true` todas, `visited` só as concluídas e a atual. O clique troca a etapa.",
      table: { defaultValue: { summary: "false" } },
    },
    canAdvance: {
      control: false,
      description:
        "Validação antes do Continuar e do Concluir: recebe o `id` da atual; `false` segura. Em `Promise`, o botão carrega.",
    },
    onFinish: {
      control: false,
      description: "Concluir na última etapa; em `Promise`, o botão carrega até assentar.",
    },
    // Só valem no assistente (com `panel`), que o Playground não tem: sem
    // controle, para o painel não mostrar um ajuste que não faz nada.
    actions: {
      control: false,
      description: "Só no assistente. Linha de ações; `false` deixa o painel em função conduzir.",
      table: { defaultValue: { summary: "true" } },
    },
    backLabel: {
      control: false,
      description: "Só no assistente. Rótulo do Voltar.",
      table: { defaultValue: { summary: "Voltar" } },
    },
    nextLabel: {
      control: false,
      description: "Só no assistente. Rótulo do Continuar.",
      table: { defaultValue: { summary: "Continuar" } },
    },
    finishLabel: {
      control: false,
      description: "Só no assistente. Rótulo do Concluir, na última etapa.",
      table: { defaultValue: { summary: "Concluir" } },
    },
    keepMounted: {
      control: false,
      description:
        "Só no assistente. Painéis que ficam montados (escondidos) ao trocar de etapa: `visited` os já abertos, `true` todos, `false` só o atual.",
      table: { defaultValue: { summary: "visited" } },
    },
    slots: {
      control: false,
      description:
        "Conteúdo por parte: `indicator` (dentro da bolinha) e `content` (o bloco de texto), com `{ index, status, step }`. Ver a story Customizado.",
    },
    label: {
      control: "text",
      description: "Nome acessível da lista.",
      table: { defaultValue: { summary: "Etapas" } },
    },
    className: {
      control: "text",
      description:
        "Classes da raiz (margem, padding, largura); a rolagem fica num contêiner interno.",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte: `step`, `indicator`, `label`, `description`, `connector`, `panel` e `actions` (`stepperParts`). Ver a story Customizado.",
    },
  },
  parameters: {
    // Ocupa a largura toda, como numa página: os fios crescem com o espaço.
    layout: "padded",
    docs: {
      description: {
        component: `Mostra em que etapa de um fluxo a pessoa está e, com \`panel\` nas etapas, conduz o fluxo como assistente.

**Quando usar**
- Fluxo com ordem fixa (checkout, cadastro em etapas, emissão de fatura).
- Assistente: cada etapa tem um painel, e a linha de ações (Voltar, Continuar e, na última, Concluir) leva de uma à outra sem estado no app.

**Quando não usar**
- Para seções que se alternam livremente: use \`Tabs\`.

**Layouts**
- \`horizontal\` (padrão): com bolinha, título, descrição opcional e seta entre as etapas.
- \`compact\`: etapas lado a lado com um fio no topo, para espaço apertado (o \`FormDialog\` com \`steps\` usa esta).
- \`vertical\`: coluna, com a linha de ligação entre as bolinhas; boa para descrições longas e barras laterais.

**Assistente**
- \`panel\` em alguma etapa liga o modo: o painel da etapa atual é uma região com o nome da etapa, e o foco vai a ele quando a pessoa troca de etapa pelas ações (nunca ao abrir nem no clique do cabeçalho). O painel já aberto fica montado e escondido (\`keepMounted\`, padrão \`"visited"\`): o digitado volta com o Voltar.
- Continuar pula as etapas \`disabled\`; \`canAdvance\` segura a etapa, e em \`Promise\` o botão carrega sem aceitar outro clique. \`onFinish\` em \`Promise\` faz o mesmo no Concluir.
- \`panel\` em função recebe \`{ next, back, goTo, finish, isFirst, isLast }\`; com \`actions={false}\`, o painel conduz sozinho.
- \`done\` na etapa vence a posição: voltar a uma etapa anterior mantém o ✓ das que o app marcou.

**Clicável**
- Com \`clickable\`, cada etapa é um botão nativo (Tab e Enter) e o clique troca a etapa, para frente ou para trás (no controlado, pede por \`onValueChange\`). \`"visited"\` aceita só as concluídas e a atual; \`clickable\` na etapa vence. Sem ele, nenhuma etapa é botão.
- A barra de ligação, em tinta, enche ao avançar (duração base, curva de entrada) e esvazia ao voltar (duração rápida, curva de saída); com movimento reduzido a troca é direta.

**Responsividade**
- \`horizontal\`: abaixo de 768px (\`md\`) empilha como o \`vertical\`; a partir de 768px fica em linha, com o texto de cada etapa limitado a 240px e o conjunto fio e seta entre elas partindo de 64px (fio de 44px, vão de 4px e seta de 16px) e dividindo o aperto com os títulos. Em linha, se as etapas não cabem nem com os fios no mínimo (24px, fora a seta), a linha rola na horizontal: a etapa atual entra na vista ao abrir, a cada troca e quando a largura da linha muda (a rolagem feita à mão fica onde está), e a ponta com etapas escondidas esmaece.
- \`compact\`: abaixo de 768px vira lista em coluna sem o fio; a partir de 768px, lado a lado com o fio no topo (e rola na horizontal se não couber, do mesmo jeito).
- \`vertical\`: igual em todo tamanho; no assistente, as etapas ficam ao lado do painel quando o contêiner do Stepper passa de 768px (\`@kit-md\`) e empilham acima dele abaixo disso.
- Assistente: abaixo de 640px (\`sm\`, tela), Voltar e Continuar dividem a linha, com 44px de altura.`,
      },
    },
  },
});

export const Playground = meta.story({});

/** Fechar o pedido leva 1,2 s, como uma chamada ao servidor: o Concluir carrega até lá. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

export const Assistente = meta.story({
  render: () => <CheckoutWizard onFinish={placeOrder} />,
  // Sem estado no app: Continuar avança e leva o foco ao painel novo, Voltar
  // volta; na primeira etapa não há Voltar.
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Voltar" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));
    await expect(canvas.getByRole("region", { name: "Entrega" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Voltar" }));
    await expect(canvas.getByRole("region", { name: "Carrinho" })).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          "Cada etapa tem `panel`: o Stepper desenha o painel da etapa atual e a linha de ações. Na última etapa o Continuar vira Concluir (`finishLabel`), que carrega enquanto o `onFinish` em `Promise` roda.",
      },
    },
  },
});

export const AssistenteVertical = meta.story({
  name: "Assistente vertical",
  render: () => <CheckoutWizard layout="vertical" defaultValue="shipping" onFinish={placeOrder} />,
  globals: { viewport: { value: "desktop", isRotated: false } },
  // Com o contêiner largo, as etapas ficam à esquerda do painel.
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Etapas do pedido" }).getBoundingClientRect();
    const panel = canvas.getByRole("region", { name: "Entrega" }).getBoundingClientRect();
    await expect(panel.left).toBeGreaterThanOrEqual(list.right);
    await expect(panel.top).toBeLessThan(list.bottom);
  },
  parameters: {
    docs: {
      description: {
        story:
          "No `vertical`, as etapas ficam numa coluna à esquerda do painel quando o contêiner do Stepper passa de 768px (`md`); abaixo disso, empilham acima dele.",
      },
    },
  },
});

export const AssistenteCelular = meta.story({
  name: "Assistente no celular",
  render: () => <CheckoutWizard defaultValue="shipping" onFinish={placeOrder} />,
  globals: { viewport: { value: "celular", isRotated: false } },
  // Em 390, Voltar e Continuar dividem a largura, com 44px de altura para o toque.
  play: async ({ canvas }) => {
    const back = canvas.getByRole("button", { name: "Voltar" }).getBoundingClientRect();
    const next = canvas.getByRole("button", { name: "Continuar" }).getBoundingClientRect();
    await expect(Math.abs(back.width - next.width)).toBeLessThan(1);
    await expect(back.height).toBeGreaterThanOrEqual(44);
    await expect(next.top).toBe(back.top);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 640px (`sm`), as etapas empilham e as duas ações dividem a linha, com 44px de altura; na primeira etapa, o Continuar ocupa a linha sozinho.",
      },
    },
  },
});

export const ValidacaoAntesDeAvancar = meta.story({
  name: "Validação antes de avançar",
  render: () => <ValidatedCheckout onFinish={placeOrder} />,
  // O CEP vazio é recusado: o Continuar carrega, a etapa fica e o erro aparece.
  play: async ({ canvas }) => {
    const next = canvas.getByRole("button", { name: "Continuar" });
    await userEvent.click(next);
    await expect(next).toHaveAttribute("aria-busy", "true");
    await expect(await canvas.findByText(/Informe o CEP/)).toBeInTheDocument();
    await expect(next).not.toHaveAttribute("aria-busy");
    await expect(canvas.getByRole("region", { name: "Entrega" })).toBeInTheDocument();

    await userEvent.type(canvas.getByRole("textbox", { name: "CEP" }), "01310-100");
    await userEvent.click(next);
    await expect(await canvas.findByRole("region", { name: "Pagamento" })).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          "`canAdvance` confere a etapa antes de sair dela: aqui uma consulta de CEP de 600 ms. Enquanto ela roda, o Continuar carrega e não aceita outro clique; recusado, a etapa fica e o painel mostra o erro.",
      },
    },
  },
});

export const UltimaEtapa = meta.story({ name: "Última etapa", args: { value: "confirm" } });

export const DescricaoLonga = meta.story({
  name: "Descrição longa",
  args: { steps: customerSignup, value: "address", label: "Cadastro de cliente" },
});

export const MuitasEtapas = meta.story({
  name: "Muitas etapas",
  args: { steps: invoiceFlow, value: "approval", label: "Emissão de fatura" },
  parameters: {
    docs: {
      description: {
        story:
          "Com muitas etapas, prefira títulos curtos e sem descrição: no `horizontal`, cada fio encolhe até 24px (fora a seta) e o título nunca fica mais estreito que a palavra mais longa dele. Se ainda faltar espaço (oito etapas em 768px, por exemplo), a linha rola na horizontal, a etapa atual entra na vista e a ponta com etapas escondidas esmaece.",
      },
    },
  },
});

export const MuitasEtapasAtualNoFim = meta.story({
  name: "Muitas etapas, atual no fim",
  args: { steps: invoiceFlow, value: "send", label: "Emissão de fatura" },
  parameters: {
    docs: {
      description: {
        story:
          "Quando a linha rola, a etapa atual já abre à vista, sem rolar a página: a faixa anda o mínimo para ela sair da ponta esmaecida. As etapas escondidas do início ficam sob o esmaecimento da esquerda.",
      },
    },
  },
});

export const ComMargem = meta.story({
  name: "Com margem e padding",
  args: {
    steps: invoiceFlow,
    value: "approval",
    label: "Emissão de fatura",
    className: "my-6 rounded-xl border border-border px-6 py-4",
  },
  parameters: {
    docs: {
      description: {
        story:
          "O `className` vai na raiz: margem, padding, borda e largura do consumidor valem em todo tamanho, porque a rolagem fica num contêiner interno.",
      },
    },
  },
});

function ClickableDemo({ steps, layout }: { steps: StepConfig[]; layout: StepperLayout }) {
  return (
    <Stepper
      steps={steps}
      defaultValue={steps[1].id}
      layout={layout}
      label="Etapas clicáveis"
      clickable
    />
  );
}

export const Clicavel = meta.story({
  name: "Clicável",
  render: () => <ClickableDemo steps={checkout} layout="horizontal" />,
  // Integração no navegador, só pelo teclado: o Tab percorre as etapas
  // (botões nativos) e Enter troca a etapa atual.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: /Carrinho/ })).toHaveFocus();

    await userEvent.tab();
    await userEvent.tab();
    const payment = canvas.getByRole("button", { name: /Pagamento/ });
    await expect(payment).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(payment.closest("li")).toHaveAttribute("aria-current", "step");
    await expect(payment).toHaveFocus();
  },
});

export const Compacto = meta.story({
  args: { layout: "compact", steps: checkout.map(({ id, title }) => ({ id, title })) },
});

export const CompactoClicavel = meta.story({
  name: "Compacto clicável",
  render: () => <ClickableDemo steps={invoiceFlow.slice(0, 5)} layout="compact" />,
});

export const Vertical = meta.story({
  args: { layout: "vertical", steps: customerSignup, value: "contact" },
});

export const VerticalClicavel = meta.story({
  name: "Vertical clicável",
  render: () => <ClickableDemo steps={customerSignup} layout="vertical" />,
});

export const CheckoutComErro = meta.story({
  name: "Checkout com erro",
  args: {
    label: "Checkout",
    value: "confirm",
    steps: [
      { id: "cart", title: "Carrinho" },
      { id: "coupon", title: "Cupom", optional: true },
      { id: "shipping", title: "Entrega" },
      { id: "payment", title: "Pagamento", error: true, description: "Cartão recusado" },
      { id: "review", title: "Revisão", disabled: true },
      { id: "confirm", title: "Confirmação" },
    ] satisfies StepConfig[],
  },
  parameters: {
    docs: {
      description: {
        story:
          "`error` troca a bolinha pelo ícone de perigo e o leitor de tela ouve (com erro); `disabled` apaga a etapa (não clicável, não pode ser a atual) e `optional` escreve Opcional sob o título. O fio segue a posição: fica cheio até a etapa atual, mesmo depois de uma etapa com erro.",
      },
    },
  },
});

/** O traço da bolinha e a decoração do título de uma etapa, achada pelo título. */
function stepLook(canvas: HTMLElement, title: string) {
  const label = within(canvas).getByText(title);
  const indicator = label.closest("li")?.querySelector("[data-slot=stepper-head] > [aria-hidden]");
  if (!indicator) throw new Error(`Bolinha da etapa "${title}" não encontrada.`);
  return {
    border: getComputedStyle(indicator).borderStyle,
    decoration: getComputedStyle(label).textDecorationLine,
  };
}

export const IndisponivelEPendente = meta.story({
  name: "Indisponível e pendente",
  args: {
    label: "Pedido",
    value: "shipping",
    steps: [
      { id: "cart", title: "Carrinho" },
      { id: "shipping", title: "Entrega" },
      { id: "payment", title: "Pagamento" },
      { id: "gift", title: "Embrulho para presente", disabled: true },
    ] satisfies StepConfig[],
  },
  // A indisponível não depende só da cor: bolinha tracejada e título riscado.
  play: async ({ canvasElement }) => {
    const pending = stepLook(canvasElement, "Pagamento");
    const unavailable = stepLook(canvasElement, "Embrulho para presente");
    await expect(pending).toEqual({ border: "solid", decoration: "none" });
    await expect(unavailable).toEqual({ border: "dashed", decoration: "line-through" });
  },
  parameters: {
    docs: {
      description: {
        story:
          "A etapa pendente (`upcoming`) e a indisponível (`disabled`) têm o mesmo tom apagado; a indisponível ganha a bolinha tracejada e o título riscado, para não depender só da cor.",
      },
    },
  },
});

export const IconesProprios = meta.story({
  name: "Ícones próprios",
  args: {
    label: "Entrega",
    value: "shipping",
    steps: [
      { id: "cart", title: "Carrinho", icon: <PackageIcon className="size-4" /> },
      { id: "shipping", title: "Entrega", icon: <TruckIcon className="size-4" /> },
      { id: "payment", title: "Pagamento", icon: <CreditCardIcon className="size-4" /> },
    ] satisfies StepConfig[],
  },
  parameters: {
    docs: {
      description: {
        story:
          "`icon` vale enquanto a etapa não está concluída (vira ✓) nem com erro (vira perigo).",
      },
    },
  },
});

export const VerticalComConteudo = meta.story({
  name: "Vertical com conteúdo",
  args: {
    layout: "vertical",
    label: "Entrega do pedido",
    value: "shipping",
    steps: [
      { id: "cart", title: "Carrinho" },
      {
        id: "shipping",
        title: "Entrega",
        content: "Rua das Flores, 120 · Curitiba, PR · chega em 3 dias úteis",
      },
      { id: "payment", title: "Pagamento" },
    ] satisfies StepConfig[],
  },
  parameters: {
    docs: {
      description: {
        story: "`content` aparece sob o texto da etapa, como um resumo do que já foi escolhido.",
      },
    },
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`step`, `indicator`, `label`, `description` e `connector`, em `stepperParts`), somadas às do kit: aqui a bolinha vira quadrado arredondado, o título cresce e a descrição fica em itálico. Os `slots` trocam o conteúdo: `indicator` põe uma letra na bolinha e `content` embrulha o texto padrão com um selo. A raiz segue no `className`. O fio entre etapas é horizontal a partir de 768px (`md`) e vertical abaixo disso, e `connector` vale nos dois: para vencer as classes responsivas dele, use a mesma variante (`md:flex`). As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Stepper`); no conflito, vence a da instância. O contraste das classes trocadas é de quem as passa.",
      },
    },
  },
  args: {
    className: "rounded-lg border border-border p-4",
    classNames: {
      indicator: "rounded-md",
      label: "text-base",
      description: "italic",
      connector: "opacity-60",
    },
    slots: {
      indicator: ({ index }) => String.fromCharCode(65 + index),
      content: ({ status }, renderDefault) => (
        <span className="flex flex-col gap-1">
          {renderDefault()}
          {status === "current" && (
            <span className="text-meta font-medium text-primary-outline">Você está aqui</span>
          )}
        </span>
      ),
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const PorBreakpoint = meta.story({
  name: "Por breakpoint",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { layout: { mobile: "vertical" } },
  parameters: {
    docs: {
      description: {
        story:
          'Abre em 390px. `layout={{ mobile: "vertical" }}`: no celular, a coluna com a linha de ligação entre as bolinhas; a partir de 768px (`md`), o `horizontal` com seta. A troca é JS, na hidratação (no servidor, a da `base`).',
      },
    },
  },
});
