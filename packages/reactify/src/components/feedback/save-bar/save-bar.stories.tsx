import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { BoxesIcon, FileTextIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";
import { z } from "zod";

import { SaveBar, type SaveBarPlacement } from "./save-bar";
import { FormBuilder } from "../../form/form-builder";
import type { FormSection } from "../../form/form-sections";
import { AppBar } from "../../shell/app-bar/app-bar";
import { AppShell } from "../../shell/app-shell/app-shell";
import { BottomNav } from "../../shell/bottom-nav/bottom-nav";
import { Drawer } from "../../shell/drawer/drawer";
import type { NavConfig } from "../../shell/nav/nav";
import { Page } from "../../shell/page/page";
import preview from "../../../../../../apps/docs/.storybook/preview";

const meta = preview.meta({
  title: "Feedback/SaveBar",
  component: SaveBar,
  args: { dirty: true, saving: false, onSave: fn(), onReset: fn() },
  argTypes: {
    dirty: {
      control: "boolean",
      description: "Há alteração não salva. Sem ela, a barra não desenha nada.",
    },
    saving: {
      control: "boolean",
      description: "Gravação em andamento: Descartar desabilitado e Salvar carregando.",
      table: { defaultValue: { summary: "false" } },
    },
    placement: {
      control: "inline-radio",
      options: ["bottom", "bottom-start", "bottom-end", "top"],
      description: "Onde a pílula fica no contêiner que rola.",
      table: { defaultValue: { summary: "bottom" } },
    },
    onSave: { control: false, description: "“Salvar”: grava a alteração." },
    onReset: { control: false, description: "“Descartar”: volta ao que estava salvo." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Barra de salvar em pílula: indicador, texto e os botões Descartar e Salvar, numa região nomeada que só existe com \`dirty\`.

**Posição**
- A pílula é \`sticky\` no contêiner que rola (o \`main\` do \`AppShell\` ou o documento), não \`fixed\`: ela centraliza na coluna do conteúdo sem saber a largura da drawer. Quem monta põe a barra no fim do fluxo (\`bottom*\`) ou no começo (\`top\`); a \`Page\` e o \`FormBuilder\` fazem isso.
- Abaixo de 768px (\`md\`), com a \`BottomNav\` no shell, a pílula fica acima dela: a casca reserva a folga dela embaixo (\`--shell-bottom-inset\`), e o \`main\` termina acima da navegação.

**Quando usar**
- Página de edição sem diálogo (\`Page.saveBar\`) e formulário longo (\`FormBuilder.saveBar\`).

**Quando não usar**
- Formulário curto num diálogo: o \`FormDialog\` já tem salvar e cancelar.`,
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
      onReset={fn()}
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
    <div className="grid gap-4 p-4 md:grid-cols-2">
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
          onReset: fn(),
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
