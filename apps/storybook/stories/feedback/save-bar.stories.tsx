import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { BoxesIcon, FileTextIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";
import { z } from "zod";

import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import {
  SaveBar,
  type SaveBarPlacement,
} from "@geminexus/reactify/components/feedback/save-bar/save-bar";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { RadioField } from "@geminexus/reactify/components/form/fields/radio-field";
import { SwitchField } from "@geminexus/reactify/components/form/fields/switch-field";
import type { FormSection } from "@geminexus/reactify/components/form/form-sections";
import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { BottomNav } from "@geminexus/reactify/components/shell/bottom-nav/bottom-nav";
import { Drawer } from "@geminexus/reactify/components/shell/drawer/drawer";
import type { NavConfig } from "@geminexus/reactify/components/shell/nav/nav";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import { useDraft } from "@geminexus/reactify/helpers";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/SaveBar",
  component: SaveBar,
  args: { dirty: true, onSave: fn(), onDiscard: fn() },
  argTypes: {
    dirty: {
      control: "boolean",
      description: "Há alteração não salva. Sem ela, a barra não desenha nada.",
    },
    saving: {
      control: "boolean",
      description:
        "Gravação em andamento: Descartar desabilitado e Salvar carregando. Quando passado, vence o automático do `onSave` com `Promise`.",
    },
    placement: {
      control: "inline-radio",
      options: ["bottom", "bottom-start", "bottom-end", "top"],
      description: "Onde a pílula fica no contêiner que rola.",
      table: { defaultValue: { summary: "bottom" } },
    },
    onSave: {
      control: false,
      description:
        "“Salvar”: grava a alteração. Se devolve uma `Promise`, a barra fica em salvando até ela terminar.",
    },
    onDiscard: { control: false, description: "“Descartar”: volta ao que estava salvo." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Barra de salvar em pílula, com Descartar e Salvar, numa região nomeada que só existe com `dirty`.",
      },
    },
  },
});

/** Contêiner que rola, com texto de sobra, como o `main` do shell. */
function Scroller({ placement, testId }: { placement: SaveBarPlacement; testId: string }) {
  const bar = (
    <SaveBar
      dirty
      placement={placement}
      onSave={fn()}
      onDiscard={fn()}
      aria-label={`Alterações não salvas (${placement})`}
      data-testid={`${testId}-bar`}
    />
  );
  return (
    // O padding fica no miolo: o `sticky` mede a distância desde a borda do
    // contêiner que rola descontando o padding dele.
    <div data-testid={testId} className="h-72 overflow-y-auto rounded-md border border-border">
      <div className="flex flex-col gap-3 p-4">
        {placement === "top" && bar}
        {Array.from({ length: 10 }, (_, index) => (
          <p key={index} className="text-body text-muted-foreground">
            Pedido {1040 + index}: separação concluída e aguardando a coleta da transportadora.
          </p>
        ))}
        {placement !== "top" && bar}
      </div>
    </div>
  );
}

export const Playground = meta.story({
  render: (args) => (
    <div className="p-4">
      <SaveBar {...args} />
    </div>
  ),
});

export const Posicoes = meta.story({
  name: "Posições",
  parameters: {
    docs: {
      description: {
        story:
          "As quatro posições, cada uma num contêiner que rola: `bottom` (centro), `bottom-start`, `bottom-end` e `top`. A pílula gruda na borda enquanto o conteúdo passa.",
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap-4 p-4">
      <Scroller placement="bottom" testId="bottom" />
      <Scroller placement="bottom-start" testId="start" />
      <Scroller placement="bottom-end" testId="end" />
      <Scroller placement="top" testId="top" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = (id: string) => canvas.getByTestId(id).getBoundingClientRect();
    const bar = (id: string) => canvas.getByTestId(`${id}-bar`).getBoundingClientRect();
    // 16px (`spacing * 4`) da borda, e a rise-in termina antes da medida.
    await waitFor(() =>
      expect(Math.round(box("bottom").bottom - 1 - bar("bottom").bottom)).toBe(16),
    );
    await expect(Math.round(box("end").bottom - 1 - bar("end").bottom)).toBe(16);
    await expect(Math.round(bar("top").top - box("top").top - 1)).toBe(16);
    // Centro, início e fim, na coluna do conteúdo (a rolagem tira até ~15px).
    const center = (rect: DOMRect) => rect.left + rect.width / 2;
    await expect(Math.abs(center(bar("bottom")) - center(box("bottom")))).toBeLessThan(16);
    await expect(bar("start").left - box("start").left).toBeLessThan(24);
    await expect(box("end").right - bar("end").right).toBeLessThan(40);
    await expect(center(bar("start"))).toBeLessThan(center(box("start")));
    await expect(center(bar("end"))).toBeGreaterThan(center(box("end")));
  },
});

export const Salvando = meta.story({
  args: { saving: true },
  parameters: {
    docs: {
      description: {
        story: "Gravando: o Descartar fica desabilitado e o Salvar mostra o carregamento.",
      },
    },
  },
  render: (args) => (
    <div className="p-4">
      <SaveBar {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Descartar" })).toBeDisabled();
  },
});

interface NotificationPreferences {
  invoiceDue: boolean;
  orderShipped: boolean;
  deliveryDelayed: boolean;
  channel: string;
}

const storedPreferences: NotificationPreferences = {
  invoiceDue: true,
  orderShipped: true,
  deliveryDelayed: false,
  channel: "email",
};

const channelOptions = [
  { value: "email", label: "E-mail de cobrança" },
  { value: "whatsapp", label: "WhatsApp do comprador" },
  { value: "sms", label: "SMS" },
];

/** A gravação leva um instante, como uma chamada ao servidor. */
function savePreferences(_preferences: NotificationPreferences) {
  return new Promise((resolve) => setTimeout(resolve, 900));
}

/** Preferências de aviso de um cliente, salvas fora de formulário com o `useDraft`. */
function CustomerNotifications() {
  const { draft, setDraft, dirty, reset, commit } = useDraft(storedPreferences);
  const toggle = (key: "invoiceDue" | "orderShipped" | "deliveryDelayed") => (on: boolean) =>
    setDraft((prev) => ({ ...prev, [key]: on }));
  // A base passa a ser o que foi enviado (o `draft` do clique): o que a pessoa
  // mudar durante a gravação segue pendente.
  const save = async () => {
    await savePreferences(draft);
    commit(draft);
  };
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-title text-foreground">Avisos do cliente</h2>
        <p className="text-body text-muted-foreground">
          Mercado Central Ltda recebe estes avisos sobre pedidos, entregas e faturas.
        </p>
      </div>
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4">
        <SwitchField
          label="Fatura perto do vencimento"
          hint="Três dias antes, com o boleto e o código Pix."
          value={draft.invoiceDue}
          onChange={toggle("invoiceDue")}
        />
        <SwitchField
          label="Pedido despachado"
          hint="Com o código de rastreio da transportadora."
          value={draft.orderShipped}
          onChange={toggle("orderShipped")}
        />
        <SwitchField
          label="Entrega atrasada"
          hint="Quando a previsão de entrega muda."
          value={draft.deliveryDelayed}
          onChange={toggle("deliveryDelayed")}
        />
        <RadioField
          label="Canal dos avisos"
          options={channelOptions}
          value={draft.channel}
          onChange={(channel) =>
            setDraft((prev) => ({ ...prev, channel: channel ?? prev.channel }))
          }
        />
      </div>
      <SaveBar dirty={dirty} onSave={save} onDiscard={reset} />
    </div>
  );
}

export const ComRascunho = meta.story({
  name: "Com rascunho",
  parameters: {
    docs: {
      description: {
        story:
          "Fora de formulário: o `useDraft` dá o `dirty`, o Descartar e a nova base; o `onSave` assíncrono deixa a barra em salvando.",
      },
    },
  },
  render: () => <CustomerNotifications />,
  play: async ({ canvas, userEvent }) => {
    const bar = () => canvas.queryByRole("region", { name: "Alterações não salvas" });
    await expect(bar()).toBeNull();
    await userEvent.click(canvas.getByRole("switch", { name: /Entrega atrasada/ }));
    await userEvent.click(await canvas.findByRole("button", { name: "Salvar" }));
    await expect(canvas.getByRole("button", { name: "Descartar" })).toBeDisabled();
    await waitFor(() => expect(bar()).toBeNull(), { timeout: 3000 });
    await expect(canvas.getByRole("switch", { name: /Entrega atrasada/ })).toBeChecked();
  },
});

const customerSchema = z.object({
  name: z.string().min(1, "Informe o nome"),
  document: z.string().min(1),
  email: z.string().min(1),
  phone: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
});

const customerSections: FormSection<z.infer<typeof customerSchema>>[] = [
  {
    title: "Dados do cliente",
    description: "Quem recebe as faturas e os avisos.",
    fields: [
      { type: "text", name: "name", label: "Razão social", colSpan: 12 },
      { type: "text", name: "document", label: "CNPJ", colSpan: 6 },
      { type: "text", name: "phone", label: "Telefone", colSpan: 6 },
      { type: "text", name: "email", label: "E-mail de cobrança", colSpan: 12 },
      { type: "text", name: "city", label: "Cidade", colSpan: 6 },
      { type: "text", name: "state", label: "UF", colSpan: 6 },
    ],
  },
];

export const ComOFormBuilder = meta.story({
  name: "Com o FormBuilder",
  parameters: {
    docs: {
      description: {
        story:
          "`FormBuilder` com `saveBar`: a barra aparece ao editar, Salvar valida e envia pelo fluxo normal, e Descartar volta ao que estava salvo. Um envio que dá certo faz dos valores enviados a nova base.",
      },
    },
  },
  render: () => (
    <div className="mx-auto max-w-3xl p-4">
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        defaultValues={{
          name: "Mercado Central Ltda",
          document: "12.345.678/0001-90",
          phone: "(62) 3200-1234",
          email: "financeiro@mercadocentral.example",
          city: "Goiânia",
          state: "GO",
        }}
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 400));
        }}
        saveBar
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("region", { name: "Alterações não salvas" })).toBeNull();
    const city = canvas.getByRole("textbox", { name: "Cidade" });
    await userEvent.type(city, " de Goiás");
    await userEvent.click(await canvas.findByRole("button", { name: "Descartar" }));
    await waitFor(() =>
      expect(canvas.queryByRole("region", { name: "Alterações não salvas" })).toBeNull(),
    );
    await expect(city).toHaveValue("Goiânia");
  },
});

const nav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      {
        id: "orders",
        label: "Pedidos",
        icon: <ShoppingCartIcon />,
        href: "/pedidos",
        mobile: true,
      },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "/clientes", mobile: true },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas", mobile: true },
      { id: "stock", label: "Estoque", icon: <BoxesIcon />, href: "/estoque" },
    ],
  },
];

function PhoneShell() {
  const [saving, setSaving] = useState(false);
  return (
    <AppShell
      appBar={<AppBar brand="Acme" />}
      start={<Drawer nav={nav} activeId="orders" />}
      mobileNav={<BottomNav nav={nav} activeId="orders" label="Atalhos" />}
    >
      <Page
        title="Política de frete"
        saveBar={{
          dirty: true,
          saving,
          onSave: () => setSaving(true),
          onDiscard: fn(),
        }}
      >
        {Array.from({ length: 24 }, (_, index) => (
          <p key={index} className="py-2 text-body text-muted-foreground">
            Regra {index + 1}: frete grátis acima de R$ {(index + 3) * 50},00 para a região.
          </p>
        ))}
      </Page>
    </AppShell>
  );
}

export const NoCelular = meta.story({
  name: "No celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 768px (`md`), com a `BottomNav` no shell: a pílula fica acima dela, sem cobrir nenhum item (a casca reserva a folga dela embaixo, `--shell-bottom-inset`). Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  render: () => <PhoneShell />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = await canvas.findByRole("region", { name: "Alterações não salvas" });
    const bottomNav = canvas.getByRole("navigation", { name: "Atalhos" });
    await waitFor(() =>
      expect(Math.round(bar.getBoundingClientRect().bottom)).toBeLessThanOrEqual(
        Math.round(bottomNav.getBoundingClientRect().top),
      ),
    );
    // Colada à BottomNav, não boiando longe dela (a folga não conta em dobro).
    const gap = bottomNav.getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
    await expect(gap).toBeLessThan(40);
  },
});

export const TextoLongoNoCelular = meta.story({
  name: "Texto longo no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Mensagem longa (outro idioma, fonte ampliada): o indicador fica ao lado da primeira linha do texto, nunca sozinho em cima, e os botões descem para a linha de baixo.",
      },
    },
  },
  render: (args) => (
    <KitProvider
      messages={{
        unsavedChanges:
          "Há alterações neste pedido que ainda não foram salvas no cadastro de entregas e de estoque.",
      }}
    >
      <div className="p-4">
        <SaveBar {...args} />
      </div>
    </KitProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = await canvas.findByRole("region", { name: "Alterações não salvas" });
    const text = canvas.getByText(/Há alterações neste pedido/);
    const indicator = bar.querySelector<HTMLElement>("span[aria-hidden]");
    if (!indicator) throw new Error("O indicador não foi renderizado.");
    await waitFor(() => {
      // O indicador divide a linha com o texto, não fica órfão acima dele.
      const dot = indicator.getBoundingClientRect();
      const first = text.getBoundingClientRect();
      expect(Math.abs(dot.top - first.top)).toBeLessThan(first.height / 2);
      // O texto ocupa mais de uma linha dentro da coluna, sem vazar da barra.
      expect(first.height).toBeGreaterThan(30);
      expect(first.right).toBeLessThanOrEqual(bar.getBoundingClientRect().right);
    });
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` em `actions`, `discard` e `save` (as partes em `saveBarParts`) e `slots`: o indicador e o texto trocados, o texto sabendo se está salvando.",
      },
    },
  },
  args: {
    classNames: {
      actions: "gap-3",
      discard: "underline",
      save: "px-6",
    },
    slots: {
      indicator: null,
      text: ({ saving }) => (
        <p className="min-w-0 text-ui text-foreground">
          {saving ? "Gravando 3 campos…" : "3 campos alterados"}
        </p>
      ),
    },
  },
  render: (args) => (
    <div className="p-4">
      <SaveBar {...args} />
    </div>
  ),
});

export const Celular = meta.story({
  name: "Celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: (args) => (
    <div className="p-4">
      <SaveBar {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Alterações não salvas" });
    const text = canvas.getByText("Há alterações não salvas.");
    // A pílula cabe no quadro de 390px e o texto não quebra palavra por palavra:
    // com o espaço curto, os botões descem para a linha de baixo.
    await expect(region.getBoundingClientRect().right).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
    const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
    await expect(text.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.5);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Em 390px o texto fica inteiro numa linha e os botões descem para a linha de baixo, em vez de espremer o texto.",
      },
    },
  },
});
