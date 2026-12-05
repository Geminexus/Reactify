import type { ReactNode } from "react";
import {
  DownloadIcon,
  LoaderCircleIcon,
  PackageIcon,
  PencilIcon,
  PrinterIcon,
  TruckIcon,
} from "lucide-react";
import { z } from "zod";

import { ActionBar } from "@geminexus/reactify/components/actions/action-bar/action-bar";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { ListItem } from "@geminexus/reactify/components/data/list/list-item";
import { Alert } from "@geminexus/reactify/components/feedback/alert/alert";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
import preview from "../../.storybook/preview";

const orderSchema = z.object({
  customer: z.string().min(1, "Informe o cliente"),
  product: z.string().min(1, "Escolha o produto"),
  quantity: z.number().int().min(1),
  deliveryAt: z.date().optional(),
  notes: z.string().optional(),
});

function OrderForm() {
  return (
    <FormBuilder
      schema={orderSchema}
      sections={[
        {
          title: "Novo pedido",
          fields: [
            { type: "text", name: "customer", label: "Cliente", colSpan: 12 },
            {
              type: "select",
              name: "product",
              label: "Produto",
              colSpan: 8,
              options: [
                { value: "notebook", label: "Caderno universitário" },
                { value: "pen", label: "Caneta esferográfica (caixa com 50)" },
                { value: "paper", label: "Papel A4 (resma)" },
              ],
            },
            { type: "number", name: "quantity", label: "Quantidade", colSpan: 4 },
            { type: "date", name: "deliveryAt", label: "Entrega", colSpan: 12 },
            { type: "textarea", name: "notes", label: "Observações", colSpan: 12 },
          ],
        },
      ]}
      defaultValues={{ customer: "", product: "", quantity: 1, notes: "" }}
      onSubmit={async () => {}}
      submitLabel="Criar pedido"
    />
  );
}

function OrderSummary() {
  return (
    <Card
      title="Pedido 1042"
      subtitle="Papelaria Modelo · entrega em 3 dias úteis"
      actions={<Button prependIcon={<PrinterIcon />}>Imprimir</Button>}
    >
      <div className="flex flex-col">
        <ListItem
          icon={<PackageIcon />}
          title="Caderno universitário"
          description="12 unidades"
          meta="R$ 186,00"
        />
        <ListItem
          icon={<PackageIcon />}
          title="Papel A4 (resma)"
          description="4 unidades"
          meta="R$ 98,40"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Chip variant="stamp" color="progress" prependIcon={<LoaderCircleIcon />} loading>
          Em andamento
        </Chip>
        <Chip>Frete grátis</Chip>
      </div>
    </Card>
  );
}

// Coluna com título: o mesmo conteúdo com e sem padrões, lado a lado.
function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-4">
      <h3 className="text-title">{title}</h3>
      {children}
    </section>
  );
}

function InvoiceActions() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button prependIcon={<PencilIcon />}>Editar fatura</Button>
      <Button prependIcon={<DownloadIcon />}>Baixar PDF</Button>
      <Button prependIcon={<TruckIcon />}>Rastrear entrega</Button>
      <Button variant="flat" color="primary">
        Emitir fatura
      </Button>
    </div>
  );
}

const meta = preview.meta({
  title: "Fundamentos/Padrões",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Padrões trocam o que um componente usa quando a instância não diz, sem tocar em cada uso. A chave de cada componente aceita as props de vocabulário dele (\`variant\`, \`color\`, \`density\`, \`rounded\`, as que ele tiver), as configuráveis (\`Tooltip.delay\`, \`CodeBlock.theme\`), \`className\`, \`classNames\` e, onde há, \`slots\`: chave de componente desconhecida, parte desconhecida ou prop errada não compila. As histórias abaixo mostram o vocabulário; as classes por parte, os slots e o setup completo de um app estão em [Fundamentos/Customização](?path=/docs/fundamentos-customiza%C3%A7%C3%A3o--docs).

\`\`\`tsx
// O app inteiro: na raiz.
<KitProvider defaults={{ global: { density: "compact" }, Button: { variant: "tonal" } }}>

// Uma subárvore: aninha e mescla prop a prop com o de fora.
<KitDefaults value={{ Field: { variant: "filled" } }}>
\`\`\`

**Precedência**, da que vence para a que perde: a prop escrita no uso; o \`KitDefaults\` mais interno; os externos; os \`defaults\` do \`KitProvider\`; o padrão do componente. Em cada nível, a chave do componente vence a \`global\`. Prop passada como \`undefined\` conta como não passada. Os \`slots\` seguem a mesma ordem, parte a parte; \`className\` e \`classNames\` somam, de fora para dentro, e no conflito vence o mais interno.

**\`global\`** aceita \`variant\`, \`density\` e \`rounded\`, e só chega à prop do componente que aceita o valor comum inteiro: \`global.variant\` vale para o Button, não para o Chip (cuja chave de padrões não aceita \`plain\`), o Card nem as abas, que têm variantes próprias. A cor não é padrão global: ela diz o papel, e vai por componente (\`Button: { color: "primary" }\`).

**Densidade por CSS:** \`data-density\` num ancestral vale sem React, só nas peças por variável (campos com moldura, Card e ListItem), quando nem a prop nem um padrão definem a densidade. A DataTable, o Chip e o esqueleto de tabela seguem só a prop e os padrões.

**Peças internas:** um componente que usa outro por dentro e fixa a prop (a variante e a cor dos botões da \`ActionBar\`, o fechar do Chip) não muda com o padrão do componente usado. O cartão dos filtros (\`TableFilters\`) é um Card: segue a chave \`Card\`.

**\`KitProvider\` aninhado** não recomeça os padrões: os \`defaults\` dele entram como mais um nível, dentro dos de fora. Para uma subárvore, use \`KitDefaults\`.

Nas histórias com duas colunas, abaixo de 1024px as colunas ficam uma sobre a outra.`,
      },
    },
  },
});

export const FormularioCompacto = meta.story({
  name: "Formulário compacto",
  parameters: {
    // O mesmo formulário duas vezes (padrão e compacto) para comparar: as
    // seções repetem o nome por causa da comparação, não da peça.
    a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } },
    docs: {
      description: {
        story:
          '`global: { density: "compact" }` num `KitDefaults` aperta os campos, o cartão e os itens de lista da subárvore; o Chip segue a mesma chave.',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-10 lg:flex-row">
      <Column title="Padrão do kit">
        <OrderForm />
        <OrderSummary />
      </Column>
      <Column title='global: { density: "compact" }'>
        <KitDefaults value={{ global: { density: "compact" } }}>
          <OrderForm />
          <OrderSummary />
        </KitDefaults>
      </Column>
    </div>
  ),
});

export const BotoesTonais = meta.story({
  name: "Botões tonais numa seção",
  parameters: {
    docs: {
      description: {
        story:
          '`Button: { variant: "tonal", color: "primary", rounded: "full" }` vale só dentro da seção do meio. O botão que escreve `variant="flat"` continua sólido: a prop vence o padrão. As ações do cabeçalho do Card (a `ActionBar`, botão ou link) mantêm a variante e a cor fixas e seguem só o raio.',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <Card
        variant="plain"
        headingLevel={2}
        title="Fatura 0042"
        subtitle="Sem padrões: os botões do kit saem contornados."
      >
        <InvoiceActions />
      </Card>
      <KitDefaults value={{ Button: { variant: "tonal", color: "primary", rounded: "full" } }}>
        <Card
          variant="plain"
          headingLevel={2}
          title="Fatura 0043"
          subtitle="Com padrão de Button tonal, primário e em pílula nesta seção."
          headerActions={
            <ActionBar
              actions={[
                { id: "history", label: "Histórico", href: "#historico" },
                { id: "duplicate", label: "Duplicar", onSelect: () => {} },
              ]}
            />
          }
        >
          <InvoiceActions />
        </Card>
      </KitDefaults>
      <Card
        variant="plain"
        headingLevel={2}
        title="Fatura 0044"
        subtitle="Fora do KitDefaults, de volta ao padrão."
      >
        <InvoiceActions />
      </Card>
    </div>
  ),
});

function Origin({ children }: { children: ReactNode }) {
  return <p className="text-meta text-muted-foreground">{children}</p>;
}

export const Precedencia = meta.story({
  name: "Aninhado e precedência",
  parameters: {
    docs: {
      description: {
        story:
          "Três níveis de `KitDefaults`, do mais externo ao mais interno; o mais externo faz o papel dos `defaults` do `KitProvider` da raiz, que entram como o primeiro nível. Cada botão diz de onde veio cada valor. No interno, a `global` dele (raio `full`) vence a chave `Button` do do meio, porque o nível mais interno vem antes.",
      },
    },
  },
  render: () => (
    <KitDefaults value={{ Button: { variant: "outlined", color: "neutral", rounded: "sm" } }}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-2">
          <Button>Ver cliente</Button>
          <Origin>Nível de fora: outlined, neutral, raio sm.</Origin>
        </div>
        <KitDefaults value={{ Button: { variant: "tonal", color: "primary", rounded: "md" } }}>
          <div className="flex flex-col items-start gap-2">
            <Button>Ver pedido</Button>
            <Origin>Nível do meio: tonal, primary, raio md.</Origin>
          </div>
          <KitDefaults value={{ global: { rounded: "full" }, Button: { color: "success" } }}>
            <div className="flex flex-col items-start gap-2">
              <Button>Confirmar entrega</Button>
              <Origin>
                Interno: cor success e raio full (global do interno); variante tonal do meio.
              </Origin>
            </div>
            <div className="flex flex-col items-start gap-2">
              <Button variant="flat">Emitir nota</Button>
              <Origin>Prop escrita: flat; o resto como acima.</Origin>
            </div>
          </KitDefaults>
        </KitDefaults>
      </div>
    </KitDefaults>
  ),
});

export const DensidadeReactECss = meta.story({
  name: "Densidade: padrão e data-density",
  parameters: {
    // Duas colunas com o mesmo conteúdo para comparar as vias: as seções
    // repetem o nome por causa da comparação, não da peça.
    a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } },
    docs: {
      description: {
        story:
          'As duas vias juntas. A coluna da esquerda usa só `data-density="comfortable"` no contêiner: o cartão e os campos ganham respiro. Na da direita, o mesmo contêiner tem um `KitDefaults` com `Card: { density: "compact" }`: o padrão do React vence o atributo no cartão, e os campos, sem padrão, seguem o atributo.',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-10 lg:flex-row">
      <Column title='data-density="comfortable"'>
        <div data-density="comfortable" className="flex flex-col gap-4">
          <OrderSummary />
          <OrderForm />
        </div>
      </Column>
      <Column title="data-density + Card compacto">
        <div data-density="comfortable" className="flex flex-col gap-4">
          <KitDefaults value={{ Card: { density: "compact" } }}>
            <OrderSummary />
            <OrderForm />
          </KitDefaults>
        </div>
      </Column>
    </div>
  ),
});

export const AvisosPorSecao = meta.story({
  name: "Avisos contornados",
  parameters: {
    docs: {
      description: {
        story:
          '`Alert: { variant: "outlined" }` numa área de avisos discretos. O tom de cada aviso continua escolhendo o ícone, a cor e o anúncio.',
      },
    },
  },
  render: () => (
    <KitDefaults value={{ Alert: { variant: "outlined" } }}>
      <div className="flex flex-col gap-3">
        <Alert tone="info" title="Novo prazo de entrega">
          Pedidos feitos depois das 16h saem no dia útil seguinte.
        </Alert>
        <Alert tone="warning" title="Estoque baixo">
          Restam 8 resmas de papel A4.
        </Alert>
        <Alert tone="success" title="Fatura paga">
          A fatura 0042 foi paga hoje.
        </Alert>
      </div>
    </KitDefaults>
  ),
});
