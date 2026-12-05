import { useState } from "react";
import { ArchiveIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  confirm,
  ConfirmHost,
  type ConfirmOptions,
} from "@geminexus/reactify/components/feedback/confirm-dialog/confirm-dialog";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/confirm()",
  // O host vem com o `KitProvider` (o decorator da vitrine o monta).
  component: ConfirmHost,
  parameters: {
    docs: {
      description: {
        component: `Confirmação imperativa: \`await confirm({ title, description, confirmLabel, cancelLabel, destructive })\` resolve \`true\` ou \`false\`. Abre o \`Dialog\` do kit, centrado também no celular. O host vem com o \`KitProvider\`; sem ele, \`confirm()\` rejeita.

**Responsividade**
- Centrada em qualquer tela: abaixo de 768px (\`md\`) não vira bottom sheet, como o \`Dialog\` comum. Abaixo de 640px (\`sm\`), os botões têm 44px de altura.

**Quando usar**
- Antes de apagar ou interromper algo que não dá para desfazer; o botão repete o verbo.

**Quando não usar**
- Para ação reversível: faça direto e ofereça desfazer num \`toast\`.
- Para diálogo com alteração não salva: use \`confirmOnClose\` do \`Dialog\` (o \`FormDialog\` já liga).`,
      },
    },
  },
});

function Demo({ trigger, options }: { trigger: string; options: ConfirmOptions }) {
  const [answer, setAnswer] = useState<string>("sem resposta");
  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="flat"
        color={options.destructive ? "destructive" : "primary"}
        onClick={async () => {
          const ok = await confirm(options);
          setAnswer(ok ? "confirmou" : "cancelou");
        }}
      >
        {trigger}
      </Button>
      <p className="text-meta text-muted-foreground">Resposta: {answer}</p>
    </div>
  );
}

export const Playground = meta.story({
  render: () => (
    <Demo
      trigger="Excluir fatura"
      options={{
        title: "Excluir a fatura FAT-2026-0318?",
        description:
          "Os 4 pagamentos registrados e o PDF enviado ao cliente também saem. Não dá para desfazer.",
        confirmLabel: "Excluir fatura",
        destructive: true,
      }}
    />
  ),
});

export const NaoDestrutiva = meta.story({
  name: "Não destrutiva",
  render: () => (
    <Demo
      trigger="Enviar cobrança"
      options={{
        title: "Enviar a cobrança para 18 clientes agora?",
        description: "Cada cliente recebe um e-mail com o boleto da fatura em aberto.",
        confirmLabel: "Enviar cobrança",
      }}
    />
  ),
});

export const CancelarComRotulo = meta.story({
  name: "Com rótulo de cancelar",
  parameters: {
    docs: {
      description: {
        story:
          "`cancelLabel` troca o “Cancelar” quando desistir também precisa de verbo claro, como manter a tarefa aberta.",
      },
    },
  },
  render: () => (
    <Demo
      trigger="Arquivar tarefas"
      options={{
        title: "Arquivar as 12 tarefas concluídas?",
        description: "Elas saem do quadro e ficam no arquivo do projeto.",
        confirmLabel: "Arquivar tarefas",
        cancelLabel: "Manter no quadro",
      }}
    />
  ),
});

const longOptions: ConfirmOptions = {
  title:
    "Zerar o estoque do lote de conferência de notas fiscais eletrônicas de fornecedores internacionais?",
  description:
    "As 1.248 unidades saem do saldo, as reservas dos pedidos em aberto são canceladas e os clientes recebem aviso de atraso. Não dá para desfazer depois de confirmar.",
  confirmLabel: "Zerar estoque",
  destructive: true,
};

export const TextosLongos = meta.story({
  name: "Textos longos",
  render: () => <Demo trigger="Zerar estoque" options={longOptions} />,
});

/** Arquivar não apaga: ícone próprio e os dois botões com a mesma largura mínima. */
const archiveOptions: ConfirmOptions = {
  title: "Arquivar a tarefa “Conferir notas do fornecedor”?",
  description: "Ela sai do quadro e continua no arquivo, de onde dá para restaurar.",
  confirmLabel: "Arquivar tarefa",
  cancelLabel: "Manter no quadro",
  classNames: { cancel: "min-w-40", confirm: "min-w-40" },
  slots: { confirmIcon: <ArchiveIcon aria-hidden /> },
};

/** Excluir apaga: descrição longa com a lista do que sai, e o número em negrito no título. */
const invoiceOptions: ConfirmOptions = {
  title: "Excluir a fatura FAT-2026-0318?",
  confirmLabel: "Excluir fatura",
  destructive: true,
  classNames: { description: "text-pretty" },
  slots: {
    title: (
      <>
        Excluir a fatura <strong>FAT-2026-0318</strong>?
      </>
    ),
    description: (
      <>
        Saem junto com ela os 4 pagamentos registrados, o PDF enviado ao cliente, as duas segundas
        vias geradas em novembro e o lembrete de vencimento agendado para o dia 15. O cliente não
        recebe aviso. Não dá para desfazer.
      </>
    ),
  },
};

/** Falha nas tentativas ímpares e passa nas pares: reabrir a caixa mostra o erro de novo. */
function deleteInvoiceWithWait() {
  let attempts = 0;
  return async () => {
    attempts += 1;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (attempts % 2 === 1)
      throw { problem: { detail: "A fatura FAT-2026-0318 já tem pagamento conciliado." } };
  };
}

export const ExcluirComEspera = meta.story({
  name: "Excluir com espera",
  parameters: {
    docs: {
      description: {
        story:
          "`onConfirm` assíncrono: a caixa fica aberta com o botão carregando (o rótulo não muda) e Cancelar, o X e o Esc travados. Se a promessa rejeitar, o erro aparece abaixo da descrição, com o detalhe do servidor, e confirmar de novo tenta outra vez. Aqui a primeira tentativa falha e a segunda passa.",
      },
    },
  },
  render: () => (
    <Demo
      trigger="Excluir fatura"
      options={{
        title: "Excluir a fatura FAT-2026-0318?",
        description: "Os pagamentos registrados e o PDF enviado ao cliente também saem.",
        confirmLabel: "Excluir fatura",
        destructive: true,
        onConfirm: deleteInvoiceWithWait(),
      }}
    />
  ),
  // Integração no navegador: erro na primeira tentativa, sucesso na segunda.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Excluir fatura" }));
    const dialog = await body.findByRole("alertdialog", {
      name: "Excluir a fatura FAT-2026-0318?",
    });
    await userEvent.click(within(dialog).getByRole("button", { name: "Excluir fatura" }));
    const alert = await within(dialog).findByRole("alert", {}, { timeout: 4000 });
    expect(alert).toHaveTextContent("Não foi possível concluir");
    expect(alert).toHaveTextContent("já tem pagamento conciliado");
    await userEvent.click(within(dialog).getByRole("button", { name: "Excluir fatura" }));
    expect(
      await canvas.findByText("Resposta: confirmou", {}, { timeout: 4000 }),
    ).toBeInTheDocument();
  },
});

export const Customizada = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`className`, `classNames` e `slots` na própria chamada valem só para ela e somam aos padrões da chave `Confirmation` do `KitProvider` da raiz (o host do `confirm()` só existe nele). Partes (`confirmationParts`): `title`, `description`, `cancel`, `confirm`, `confirmIcon` e `error`. Os slots em função recebem `{ kind, destructive }` e o `renderDefault`. Arquivar ganha ícone próprio (`slots.confirmIcon`, também num pedido não destrutivo) e a mesma largura mínima nos dois botões (`classNames.cancel` e `classNames.confirm`); a cor e a variante do botão de confirmar são do kit (`destructive` escolhe), não de `className`. Excluir mostra o número em negrito no título, que continua nomeando o `alertdialog`, e uma descrição longa.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-6">
      <Demo trigger="Arquivar tarefa" options={archiveOptions} />
      <Demo trigger="Excluir fatura" options={invoiceOptions} />
    </div>
  ),
  // Integração no navegador: o título trocado por slot continua nomeando o alertdialog.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Excluir fatura" }));
    const dialog = await body.findByRole("alertdialog", {
      name: "Excluir a fatura FAT-2026-0318?",
    });
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(await canvas.findByText("Resposta: cancelou")).toBeInTheDocument();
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
  render: Playground.input.render,
});
