import { useState } from "react";
import { CreditCardIcon, PackageIcon, TruckIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

import { Stepper, type StepConfig, type StepperVariant } from "./stepper";
import preview from "../../../../../../apps/docs/.storybook/preview";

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
  args: { steps: checkout, current: "payment", label: "Etapas do pedido", variant: "default" },
  argTypes: {
    steps: {
      control: "object",
      description: "Etapas: `id`, `title` e `description?` (aceitam `ReactNode`).",
    },
    current: {
      control: "inline-radio",
      options: checkout.map((step) => step.id),
      description: "`id` da etapa em andamento; as anteriores contam como concluídas.",
    },
    variant: {
      control: "inline-radio",
      options: ["default", "compact", "vertical"] satisfies StepperVariant[],
      description:
        "`default` horizontal com seta; `compact` com fio no topo; `vertical` em coluna.",
      table: { defaultValue: { summary: "default" } },
    },
    clickable: {
      control: false,
      description: "Cada etapa vira botão: clicar (ir ou voltar) chama `onStepChange` com o `id`.",
    },
    onStepChange: { control: false, description: "Obrigatório com `clickable`." },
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
        "Classes por parte: `step`, `indicator`, `label`, `description` e `connector` (`stepperParts`). Ver a story Customizado.",
    },
  },
  parameters: {
    // Ocupa a largura toda, como numa página: os fios crescem com o espaço.
    layout: "padded",
    docs: {
      description: {
        component: `Mostra em que etapa de um fluxo a pessoa está.

**Quando usar**
- Fluxo com ordem fixa (checkout, cadastro em etapas, emissão de fatura).

**Quando não usar**
- Para seções que se alternam livremente: use \`Tabs\`.

**Variantes**
- \`default\`: horizontal, com bolinha, título, descrição opcional e seta entre as etapas.
- \`compact\`: etapas lado a lado com um fio no topo, para espaço apertado (o \`FormDialog\` com \`steps\` usa esta).
- \`vertical\`: coluna, com a linha de ligação entre as bolinhas; boa para descrições longas e barras laterais.

**Clicável**
- Com \`clickable\`, cada etapa é um botão nativo (Tab e Enter) e o clique chama \`onStepChange(id)\`, para frente ou para trás. Sem ele, nenhuma etapa é botão.
- A barra de ligação, em tinta, enche ao avançar (duração base, curva de entrada) e esvazia ao voltar (duração rápida, curva de saída); com movimento reduzido a troca é direta.

**Responsividade**
- \`default\`: abaixo de 768px (\`md\`) empilha como o \`vertical\`; a partir de 768px fica em linha, com o texto de cada etapa limitado a 240px e o conjunto fio e seta entre elas partindo de 64px (fio de 44px, vão de 4px e seta de 16px) e dividindo o aperto com os títulos. Em linha, se as etapas não cabem nem com os fios no mínimo (24px, fora a seta), a linha rola na horizontal: a etapa atual entra na vista ao abrir, a cada troca e quando a largura da linha muda (a rolagem feita à mão fica onde está), e a ponta com etapas escondidas esmaece.
- \`compact\`: abaixo de 768px vira lista em coluna sem o fio; a partir de 768px, lado a lado com o fio no topo (e rola na horizontal se não couber, do mesmo jeito).
- \`vertical\`: igual em todo tamanho.`,
      },
    },
  },
});

export const Playground = meta.story({});

export const UltimaEtapa = meta.story({ name: "Última etapa", args: { current: "confirm" } });

export const DescricaoLonga = meta.story({
  name: "Descrição longa",
  args: { steps: customerSignup, current: "address", label: "Cadastro de cliente" },
});

export const MuitasEtapas = meta.story({
  name: "Muitas etapas",
  args: { steps: invoiceFlow, current: "approval", label: "Emissão de fatura" },
  parameters: {
    docs: {
      description: {
        story:
          "Com muitas etapas, prefira títulos curtos e sem descrição: no `default`, cada fio encolhe até 24px (fora a seta) e o título nunca fica mais estreito que a palavra mais longa dele. Se ainda faltar espaço (oito etapas em 768px, por exemplo), a linha rola na horizontal, a etapa atual entra na vista e a ponta com etapas escondidas esmaece.",
      },
    },
  },
});

export const MuitasEtapasAtualNoFim = meta.story({
  name: "Muitas etapas, atual no fim",
  args: { steps: invoiceFlow, current: "send", label: "Emissão de fatura" },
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
    current: "approval",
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

function ClickableDemo({ steps, variant }: { steps: StepConfig[]; variant: StepperVariant }) {
  const [current, setCurrent] = useState(steps[1].id);
  return (
    <Stepper
      steps={steps}
      current={current}
      variant={variant}
      label="Etapas clicáveis"
      clickable
      onStepChange={setCurrent}
    />
  );
}

export const Clicavel = meta.story({
  name: "Clicável",
  render: () => <ClickableDemo steps={checkout} variant="default" />,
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
  args: { variant: "compact", steps: checkout.map(({ id, title }) => ({ id, title })) },
});

export const CompactoClicavel = meta.story({
  name: "Compacto clicável",
  render: () => <ClickableDemo steps={invoiceFlow.slice(0, 5)} variant="compact" />,
});

export const Vertical = meta.story({
  args: { variant: "vertical", steps: customerSignup, current: "contact" },
});

export const VerticalClicavel = meta.story({
  name: "Vertical clicável",
  render: () => <ClickableDemo steps={customerSignup} variant="vertical" />,
});

export const CheckoutComErro = meta.story({
  name: "Checkout com erro",
  args: {
    label: "Checkout",
    current: "confirm",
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
    current: "shipping",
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
    current: "shipping",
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
    variant: "vertical",
    label: "Entrega do pedido",
    current: "shipping",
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
