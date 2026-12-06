import { useState } from "react";
import { CreditCardIcon, PackageIcon, TruckIcon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { TextField } from "@geminexus/reactify/components/form/fields/text-field";
import {
  Stepper,
  type StepConfig,
  type StepperLayout,
  type StepperProps,
} from "@geminexus/reactify/components/navigation/stepper/stepper";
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
        component:
          "Etapas de um fluxo e onde a pessoa está; com `panel` nas etapas, vira assistente (Voltar, Continuar, Concluir).",
      },
    },
  },
});

/** O CEP no formato 00000-000. */
const CEP = /^\d{5}-?\d{3}$/;

/** Assistente de checkout com painéis curtos; com `validateCep`, confere o CEP antes de sair da Entrega. */
function CheckoutWizard({
  validateCep = false,
  ...props
}: { validateCep?: boolean } & Omit<StepperProps, "steps">) {
  const [cep, setCep] = useState("");
  const [cepError, setCepError] = useState<string>();
  // A consulta do CEP leva 600 ms, como uma chamada ao serviço de CEP.
  const canAdvance = async (id: string) => {
    if (id !== "shipping") return true;
    await new Promise((resolve) => setTimeout(resolve, 600));
    const ok = CEP.test(cep);
    setCepError(ok ? undefined : "Informe o CEP com 8 dígitos, como 01310-100.");
    return ok;
  };
  return (
    <Stepper
      label="Etapas do pedido"
      finishLabel="Concluir pedido"
      canAdvance={validateCep ? canAdvance : undefined}
      steps={[
        { id: "cart", title: "Carrinho", panel: <p className="text-ui">3 itens · R$ 203,20</p> },
        {
          id: "shipping",
          title: "Entrega",
          panel: (
            <TextField
              label="CEP"
              value={cep}
              onChange={(next) => setCep(next ?? "")}
              error={cepError}
            />
          ),
        },
        {
          id: "payment",
          title: "Pagamento",
          panel: <p className="text-ui">Pix · aprovação na hora</p>,
        },
        {
          id: "confirm",
          title: "Confirmação",
          panel: <p className="text-ui">Revise e feche o pedido.</p>,
        },
      ]}
      {...props}
    />
  );
}

export const Playground = meta.story({});

/** Fechar o pedido leva 1,2 s, como uma chamada ao servidor: o Concluir carrega até lá. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

/** Etapas com os estados: concluída, opcional, com erro, indisponível e pendente. */
const withStates = [
  { id: "cart", title: "Carrinho", icon: <PackageIcon className="size-4" /> },
  { id: "coupon", title: "Cupom", optional: true },
  { id: "payment", title: "Pagamento", error: true, description: "Cartão recusado" },
  {
    id: "shipping",
    title: "Entrega",
    icon: <TruckIcon className="size-4" />,
    content: "Rua das Flores, 120 · Curitiba, PR",
  },
  { id: "gift", title: "Embrulho para presente", disabled: true },
  { id: "confirm", title: "Confirmação", icon: <CreditCardIcon className="size-4" /> },
] satisfies StepConfig[];

export const Variantes = meta.story({
  render: () => (
    <div className="flex flex-col gap-8">
      {(["horizontal", "compact", "vertical"] as const).map((layout) => (
        <div key={layout} className="flex flex-col gap-2">
          <span className="font-mono text-meta text-muted-foreground">{layout}</span>
          <Stepper
            steps={withStates}
            value="shipping"
            layout={layout}
            label={`Etapas ${layout}`}
            clickable
          />
        </div>
      ))}
    </div>
  ),
});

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
});

export const ValidacaoAntesDeAvancar = meta.story({
  name: "Validação antes de avançar",
  render: () => <CheckoutWizard validateCep defaultValue="shipping" onFinish={placeOrder} />,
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
});

export const MuitasEtapas = meta.story({
  name: "Muitas etapas",
  args: { steps: invoiceFlow, value: "send", label: "Emissão de fatura" },
  parameters: {
    docs: {
      description: {
        story:
          "Oito etapas: em linha quando cabem; sem espaço, o desenho `compact` com a faixa rolando.",
      },
    },
  },
});

export const ColunaEstreita = meta.story({
  name: "Coluna estreita em tela larga",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: (args) => (
    <div data-testid="coluna" className="max-w-md rounded-lg border border-border p-3">
      <Stepper {...args} />
    </div>
  ),
  // O desenho segue a largura do Stepper, não a da tela: numa coluna de 448px
  // nem o `compact` cabe, então a faixa rola por dentro (sem empurrar a
  // coluna), em linha, com a etapa atual à vista.
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Etapas do pedido" });
    const items = within(list).getAllByRole("listitem");
    const rows = () => new Set(items.map((item) => Math.round(item.getBoundingClientRect().top)));
    await waitFor(() => expect(rows().size).toBe(1));
    const root = list.closest("[data-slot=stepper]");
    await expect(root).toHaveAttribute("data-layout", "compact");
    await expect(root).toHaveAttribute("data-overflow", "collapsed");
    const strip = list.parentElement!;
    await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth);
    const view = strip.getBoundingClientRect();
    const current = items.find((item) => item.getAttribute("aria-current") === "step")!;
    await waitFor(() =>
      expect(current.getBoundingClientRect().right).toBeLessThanOrEqual(view.right),
    );
    const column = canvas.getByTestId("coluna");
    await expect(column.scrollWidth).toBeLessThanOrEqual(column.clientWidth);
  },
});

export const ColunaMedia = meta.story({
  name: "Coluna de 600px",
  args: { steps: checkout.slice(0, 3), value: "shipping" },
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: (args) => (
    <div data-testid="coluna" className="w-[600px] max-w-full rounded-lg border border-border p-3">
      <Stepper {...args} />
      <Stepper
        {...args}
        steps={checkout}
        layout="compact"
        label="Etapas do pedido, compacto"
        className="mt-8"
      />
    </div>
  ),
  // Num diálogo ou cartão de 600px, as etapas que cabem ficam em linha (três
  // no `horizontal`, quatro no `compact`), sem rolar.
  play: async ({ canvas }) => {
    for (const name of ["Etapas do pedido", "Etapas do pedido, compacto"]) {
      const items = within(canvas.getByRole("list", { name })).getAllByRole("listitem");
      const rows = () => new Set(items.map((item) => Math.round(item.getBoundingClientRect().top)));
      await waitFor(() => expect(rows().size).toBe(1));
    }
    const column = canvas.getByTestId("coluna");
    await expect(column.scrollWidth).toBeLessThanOrEqual(column.clientWidth);
  },
});

export const HorizontalSemEspaco = meta.story({
  name: "Horizontal sem espaço",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: (args) => (
    <div data-testid="coluna" className="w-[560px] max-w-full rounded-lg border border-border p-3">
      <Stepper {...args} />
      <Stepper {...args} layout="vertical" label="Etapas do pedido, vertical" className="mt-8" />
    </div>
  ),
  // Num cartão de 560px as quatro etapas do `horizontal` não cabem com as
  // setas: ele vira o desenho `compact`, ainda em linha, e nunca a coluna do
  // `vertical` (o único layout que empilha).
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Etapas do pedido" });
    const items = within(list).getAllByRole("listitem");
    const rows = () => new Set(items.map((item) => Math.round(item.getBoundingClientRect().top)));
    await waitFor(() => expect(rows().size).toBe(1));
    const root = list.closest("[data-slot=stepper]");
    await expect(root).toHaveAttribute("data-layout", "compact");
    const vertical = canvas.getByRole("list", { name: "Etapas do pedido, vertical" });
    await expect(vertical.closest("[data-slot=stepper]")).toHaveAttribute(
      "data-layout",
      "vertical",
    );
    const column = canvas.getByTestId("coluna");
    await expect(column.scrollWidth).toBeLessThanOrEqual(column.clientWidth);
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
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` em quatro partes e `slots` no `indicator` e no `content`.",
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

export const NoPaiFlexEGrade = meta.story({
  name: "Num pai flex e numa grade",
  args: { steps: invoiceFlow, value: "approval", label: "Emissão de fatura" },
  render: (args) => (
    <div className="flex max-w-md flex-col gap-6">
      <div data-testid="pai-flex" className="flex gap-3 rounded-lg border border-border p-3">
        <Stepper {...args} label="Emissão de fatura no painel" className="flex-1" />
      </div>
      <div
        data-testid="pai-grade"
        className="grid place-items-center rounded-lg border border-border p-3"
      >
        <Stepper {...args} label="Emissão de fatura na grade" />
      </div>
    </div>
  ),
  // Sem `min-w-0` no app, o Stepper não empurra o pai.
  play: async ({ canvas }) => {
    for (const id of ["pai-flex", "pai-grade"]) {
      const frame = canvas.getByTestId(id);
      await expect(frame.scrollWidth).toBeLessThanOrEqual(frame.clientWidth);
    }
  },
});
