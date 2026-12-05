import { useState, type ReactNode } from "react";
import { PencilIcon, PrinterIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import {
  Markdown,
  type MarkdownProps,
} from "@geminexus/reactify/components/content/markdown/markdown";
import { confirm } from "@geminexus/reactify/components/feedback/confirm-dialog/confirm-dialog";
import { Dialog } from "@geminexus/reactify/components/overlay/dialog/dialog";
import { Tooltip } from "@geminexus/reactify/components/overlay/tooltip/tooltip";
import type { CodeTheme } from "@geminexus/reactify/lib/highlighter";
import type { KitIcons } from "@geminexus/reactify/lib/icons";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import { Checkbox } from "@geminexus/reactify/primitives/checkbox";
import { Label } from "@geminexus/reactify/primitives/label";

// Os exemplos de Fundamentos/Customização (`legacy/customizacao.mdx`). Cada
// objeto de padrões é constante de módulo: um objeto novo a cada render
// redesenha toda peça que lê os padrões.

// Tema do realce com contraste AA sobre as superfícies do kit nos dois modos
// (o mesmo da story "Tema" do CodeBlock).
const softCodeTheme: CodeTheme = {
  light: () => import("shiki/themes/github-light-default.mjs"),
  dark: () => import("shiki/themes/github-dark-dimmed.mjs"),
};

/**
 * Os padrões do painel, como o `kit-setup.ts` de um app os escreveria. A chave
 * `Confirmation` fica de fora: no app ela vai nos `defaults` do provider raiz,
 * o único que chega ao `confirm()`. Na vitrine, a raiz é o decorator; por isso
 * o painel customiza a confirmação pela chamada e o Descartar por um
 * `KitDefaults`.
 */
const panelDefaults = {
  Card: {
    // `actions: "mt-auto"`: na grade, os cartões têm a mesma altura e as ações
    // ficam no pé, mesmo com observações de tamanhos diferentes.
    classNames: {
      header: "border-b border-border pb-3",
      subtitle: "tabular-nums",
      actions: "mt-auto",
    },
  },
  Button: { variant: "tonal", rounded: "full" },
  Tooltip: { delay: 150, className: "max-w-56 text-pretty" },
  CodeBlock: { theme: softCodeTheme, classNames: { title: "font-semibold" } },
} satisfies KitDefaults;

// O Descartar do diálogo de observação: título e rótulo trocados por slot.
const noteDiscard = {
  Confirmation: {
    classNames: { cancel: "font-semibold" },
    slots: {
      title: "Descartar a observação do pedido?",
      confirm: (vars, renderDefault) =>
        vars.kind === "discard" ? <>{renderDefault()} observação</> : renderDefault(),
    },
  },
} satisfies KitDefaults;

interface Order {
  id: string;
  customer: string;
  summary: string;
  total: string;
  note: string;
}

const orders: readonly Order[] = [
  {
    id: "1042",
    customer: "Papelaria Modelo",
    summary: "3 itens · entrega em 3 dias úteis",
    total: "R$ 284,40",
    note: [
      "**Entrega:** deixar na portaria, com o zelador.",
      "",
      "> Cliente pediu nota fiscal com o CNPJ da matriz.",
      "",
      "```json",
      '{ "pedido": 1042, "frete": "expresso", "volumes": 2 }',
      "```",
    ].join("\n"),
  },
  {
    id: "1043",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    summary: "12 itens · retirada na loja",
    total: "R$ 1.932,10",
    note: "Separar as caixas de **papel A4** por último: o cliente confere na retirada.",
  },
];

// O diálogo de observação, com o "Descartar" customizado num `KitDefaults`.
function NoteDialog({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tooltip content="Editar a observação deste pedido">
        <Button
          size="icon"
          aria-label={`Editar observação do pedido ${order.id}`}
          onClick={() => setOpen(true)}
        >
          <PencilIcon aria-hidden />
        </Button>
      </Tooltip>
      <KitDefaults value={noteDiscard}>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title={`Observação do pedido ${order.id}`}
          confirmOnClose
          actions={
            <Button variant="flat" color="primary" onClick={() => setOpen(false)}>
              Salvar observação
            </Button>
          }
        >
          <textarea
            aria-label="Observação"
            defaultValue="Entregar depois das 14h."
            className="min-h-24 w-full rounded-md border border-input bg-background p-3 text-body"
          />
        </Dialog>
      </KitDefaults>
    </>
  );
}

function OrderCard({ order }: { order: Order }) {
  const [cancelled, setCancelled] = useState(false);
  async function cancelOrder() {
    // A instância da confirmação é a chamada: `slots` e `classNames` valem só
    // para ela e somam aos padrões `Confirmation` do provider raiz.
    const confirmed = await confirm({
      title: `Cancelar o pedido ${order.id}?`,
      description: "O estoque reservado volta para a prateleira e o cliente recebe um aviso.",
      confirmLabel: "Cancelar pedido",
      cancelLabel: "Manter pedido",
      destructive: true,
      classNames: { cancel: "font-semibold" },
      slots: {
        title: (
          <>
            Cancelar o pedido <strong className="tabular-nums">{order.id}</strong>?
          </>
        ),
      },
    });
    if (confirmed) setCancelled(true);
  }
  return (
    <Card
      title={`Pedido ${order.id} · ${order.customer}`}
      subtitle={`${order.summary} · ${order.total}`}
      actions={
        <>
          {cancelled ? (
            <Chip color="danger">Cancelado</Chip>
          ) : (
            <Button color="danger" onClick={cancelOrder}>
              Cancelar pedido
            </Button>
          )}
          {/* A ação destrutiva à esquerda; as de rotina, só ícone, à direita. */}
          <div className="ml-auto flex items-center gap-2">
            <Tooltip content="Imprimir a etiqueta de envio">
              <Button size="icon" aria-label={`Imprimir etiqueta do pedido ${order.id}`}>
                <PrinterIcon aria-hidden />
              </Button>
            </Tooltip>
            <NoteDialog order={order} />
          </div>
        </>
      }
    >
      <Markdown>{order.note}</Markdown>
    </Card>
  );
}

/**
 * O painel de pedidos sob um `KitProvider` com padrões de Card, Button,
 * Tooltip e CodeBlock. A partir de 768px (`md`) os cartões ficam lado a lado.
 */
export function SetupPanel() {
  return (
    <KitProvider defaults={panelDefaults}>
      <div className="grid gap-4 md:grid-cols-2">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </KitProvider>
  );
}

// Os padrões de fora fazem o papel do provider raiz; o `KitDefaults` de dentro
// soma classes e troca o slot da citação.
const outerDefaults = {
  Card: { classNames: { header: "border-b border-border pb-3" } },
} satisfies KitDefaults;

const subtreeDefaults = {
  Card: { classNames: { title: "underline decoration-primary decoration-2 underline-offset-4" } },
  Markdown: {
    slots: {
      // Exceção do Markdown: o slot troca o elemento inteiro (aqui, a citação
      // vira uma faixa com fio na cor primária).
      blockquote: (vars) => (
        <div className="rounded-md border-l-4 border-primary bg-muted px-3 py-2 text-body">
          {vars.children}
        </div>
      ),
    },
  },
} satisfies KitDefaults;

const subtreeNote = [
  "Pedido de **12 itens** para retirada.",
  "",
  "> Conferir o lacre das caixas antes de liberar.",
].join("\n");

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-4">
      <h3 className="text-title">{title}</h3>
      {children}
    </section>
  );
}

function SubtreeCard() {
  return (
    <Card title="Pedido 1043 · Mercearia Boa Vista" subtitle="Retirada na loja">
      <Markdown>{subtreeNote}</Markdown>
    </Card>
  );
}

/** O mesmo cartão fora e dentro de um `KitDefaults`. Abaixo de 1024px, um sobre o outro. */
export function SubtreeExample() {
  return (
    <KitDefaults value={outerDefaults}>
      <div className="flex flex-col gap-10 lg:flex-row">
        <Column title="Só os padrões de fora">
          <SubtreeCard />
        </Column>
        <Column title="Com KitDefaults">
          <KitDefaults value={subtreeDefaults}>
            <SubtreeCard />
          </KitDefaults>
        </Column>
      </div>
    </KitDefaults>
  );
}

const invoice = [
  "## Fatura 0042",
  "",
  "| Produto | Qtd. | Valor |",
  "| --- | ---: | ---: |",
  "| Caderno universitário | 12 | R$ 186,00 |",
  "| Papel A4 (resma) | 4 | R$ 98,40 |",
  "| Caneta esferográfica (caixa com 50) | 2 | R$ 64,00 |",
  "",
  "Vencimento em **10 de dezembro**.",
].join("\n");

const invoiceClassNames: MarkdownProps["classNames"] = { th: "bg-muted", td: "tabular-nums" };

const invoiceSlots: MarkdownProps["slots"] = {
  // O wrapper chama `renderDefault()`: a tabela mantém a rolagem e as classes.
  table: (_vars, renderDefault) => (
    <figure className="m-0 flex flex-col gap-2">
      <figcaption className="text-meta text-muted-foreground">
        Itens da fatura 0042 · total R$ 348,40
      </figcaption>
      {renderDefault()}
    </figure>
  ),
};

/** A fatura em Markdown com a tabela embrulhada por slot. */
export function InvoiceExample() {
  return (
    <div className="max-w-2xl">
      <Markdown classNames={invoiceClassNames} slots={invoiceSlots}>
        {invoice}
      </Markdown>
    </div>
  );
}

// Ícones próprios, sem tamanho e com `currentColor`: o kit dimensiona e a
// peça dá a cor.
const squareIcons: Partial<KitIcons> = {
  close: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
      <path d="M5 12l4 4 10-10" strokeLinecap="square" />
    </svg>
  ),
};

function IconSample() {
  return (
    <div className="flex flex-col gap-3">
      <Chip closable onClose={() => {}}>
        Status: enviado
      </Chip>
      <Label className="flex items-center gap-2">
        <Checkbox defaultChecked />
        Enviar nota fiscal por e-mail
      </Label>
    </div>
  );
}

/** `close` e `check` trocados pelo mapa `icons`. Abaixo de 1024px, um sobre o outro. */
export function IconsExample() {
  return (
    <div className="flex flex-col gap-10 lg:flex-row">
      <Column title="Ícones do kit">
        <IconSample />
      </Column>
      <Column title="icons: { close, check }">
        <KitProvider icons={squareIcons}>
          <IconSample />
        </KitProvider>
      </Column>
    </div>
  );
}
