import { useState, type ReactNode } from "react";
import { PackageIcon, RefreshCwIcon, SaveIcon, Trash2Icon, TruckIcon } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { confirm } from "@geminexus/reactify/components/feedback/confirm-dialog/confirm-dialog";
import { Field, FieldGroup, FieldLabel } from "@geminexus/reactify/primitives/field";
import { Input } from "@geminexus/reactify/primitives/input";
import { Label } from "@geminexus/reactify/primitives/label";
import { Switch } from "@geminexus/reactify/primitives/switch";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Ações/Button/Exemplos",
  parameters: {
    docs: {
      subtitle:
        "O Button em situações reais: confirmação de ação destrutiva, motivo do bloqueio, largura toda no celular e rodapé de formulário. As props estão em Ações/Button.",
      description: {
        component:
          "Abaixo de 640px de tela, os botões `md` e `icon` ganham 44px de altura e o `lg`, 48px.",
      },
    },
  },
});

/** A exclusão de mentira da story: aparece no painel de ações. */
const deleteProject = fn().mockName("deleteProject");

const deleteQuestion = {
  title: "Excluir o projeto Reforma da loja?",
  description: "As 42 tarefas e os arquivos anexados a elas também saem. Não dá para desfazer.",
  confirmLabel: "Excluir projeto",
  destructive: true,
};

export const DestrutivaComConfirmacao = meta.story({
  name: "Destrutiva com confirmação",
  parameters: {
    docs: {
      description: {
        story:
          "Quando não dá para desfazer, o clique pede confirmação com `confirm()`, que diz o que se perde e repete o verbo no botão de confirmar. Caixa com conteúdo próprio sai do primitivo `AlertDialog`.",
      },
    },
  },
  render: () => (
    <Button
      variant="flat"
      color="destructive"
      prependIcon={<Trash2Icon />}
      onClick={async () => {
        if (await confirm(deleteQuestion)) deleteProject();
      }}
    >
      Excluir projeto
    </Button>
  ),
});

const noStockReason = "Sem estoque no depósito. Chega na sexta, dia 12.";

export const MotivoDoDesabilitado = meta.story({
  name: "Motivo do desabilitado",
  parameters: {
    docs: {
      description: {
        story:
          '`disabled` em texto é o motivo: o botão segue desabilitado, mas recebe o foco, e o motivo abre num tooltip no mouse e no foco e vira a descrição acessível. Prefira o motivo sempre que a pessoa puder resolver o bloqueio. O `ActionConfig` usa o mesmo formato (`disabled: "…"`).',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3 p-12">
      <Button variant="flat" color="primary" prependIcon={<PackageIcon />} disabled={noStockReason}>
        Reservar produto
      </Button>
      <Button
        variant="outlined"
        color="neutral"
        prependIcon={<RefreshCwIcon />}
        disabled="A nota fiscal já foi emitida."
      >
        Refaturar pedido
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole("button", { name: "Reservar produto" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAccessibleDescription(noStockReason);
    // A descrição `sr-only` também tem o texto: o balão é o que está à vista.
    await waitFor(() =>
      expect(page.getAllByText(noStockReason).some((node) => node.checkVisibility())).toBe(true),
    );
  },
});

export const Bloco = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "`block` ocupa a largura toda do contêiner: o rodapé de um pedido no celular, com a ação principal por cima. Para uma área inteira, ponha `block` num `KitDefaults` (chave `Button`) em volta dela.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <p className="text-ui text-muted-foreground">Pedido 4821 · 3 itens · entrega na quinta</p>
      <Button block variant="flat" color="primary" prependIcon={<TruckIcon />}>
        Confirmar entrega
      </Button>
      <Button block variant="outlined" color="neutral">
        Reagendar
      </Button>
    </div>
  ),
});

export const EmContexto = meta.story({
  name: "Em contexto",
  parameters: {
    docs: {
      description: {
        story:
          "Rodapé de um formulário de cliente: a primária no fim, a secundária ao lado, e uma ação discreta (`text`) à esquerda. Quando a linha não cabe, o grupo da direita desce inteiro.",
      },
    },
  },
  render: () => (
    <form
      aria-labelledby="customer-form-title"
      className="flex w-full max-w-xl flex-col gap-4 rounded-lg border border-border bg-card p-5"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="flex flex-col gap-1">
        <h2 id="customer-form-title" className="text-title text-foreground">
          Editar cliente
        </h2>
        <p className="text-ui text-muted-foreground">Mercado Central · 18 pedidos em aberto</p>
      </div>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="customer-name">Nome</FieldLabel>
          <Input id="customer-name" name="name" defaultValue="Mercado Central" />
        </Field>
        <Field>
          <FieldLabel htmlFor="customer-email">E-mail</FieldLabel>
          <Input
            id="customer-email"
            name="email"
            type="email"
            defaultValue="compras@mercadocentral.example"
          />
        </Field>
      </FieldGroup>
      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
        <Button variant="text" color="neutral" type="button">
          Descartar alterações
        </Button>
        <div className="ms-auto flex flex-wrap justify-end gap-3">
          <Button variant="outlined" color="neutral" type="button">
            Salvar rascunho
          </Button>
          <Button variant="flat" color="primary" type="submit" prependIcon={<SaveIcon />}>
            Salvar cliente
          </Button>
        </div>
      </div>
    </form>
  ),
});

export const Carregando = meta.story({
  args: { loading: true, children: "Salvar alterações" },
  parameters: {
    docs: {
      description: {
        story:
          "O indicador toma o lugar do ícone; sem ícone, cobre o rótulo sem mudar a largura (em `text` e `plain`, que não têm caixa, entra antes do rótulo visível). O rótulo não muda enquanto carrega (trocar o texto mudaria a largura): o indicador e o `aria-busy` dizem que a ação está em andamento. O botão segue focável e não aceita novo clique.",
      },
    },
  },
  render: ({ children, loading, ...args }) => (
    <LoadingDemo initial={loading ?? true}>
      {(busy) => (
        <>
          <Button {...args} size="md" loading={busy} prependIcon={<SaveIcon />}>
            {children}
          </Button>
          <Button variant="outlined" color="neutral" loading={busy}>
            <span>Gerar relatório</span>
          </Button>
          <Button
            variant="outlined"
            color="neutral"
            size="icon"
            aria-label="Atualizar pedidos"
            loading={busy}
          >
            <RefreshCwIcon aria-hidden />
          </Button>
        </>
      )}
    </LoadingDemo>
  ),
  play: async ({ canvas, userEvent }) => {
    // A largura não muda na troca: com `prependIcon`, o indicador ocupa a casa
    // do ícone; com um filho elemento, cobre o rótulo, que fica no lugar.
    const buttons = [
      canvas.getByRole("button", { name: "Salvar alterações" }),
      canvas.getByRole("button", { name: "Gerar relatório" }),
    ];
    const toggle = canvas.getByRole("switch", { name: "Carregando" });
    const widths = () => buttons.map((button) => button.getBoundingClientRect().width);
    const loadingWidths = widths();

    await userEvent.click(toggle);
    await waitFor(() => expect(buttons[0]).not.toHaveAttribute("aria-busy"));
    widths().forEach((width, index) => {
      expect(width, buttons[index].textContent ?? "").toBeCloseTo(loadingWidths[index], 0);
    });

    // A story termina como abriu: carregando.
    await userEvent.click(toggle);
    await waitFor(() => expect(buttons[0]).toHaveAttribute("aria-busy", "true"));
  },
});

/** A chave "Carregando" liga e desliga o `loading` dos botões do exemplo. */
function LoadingDemo({
  initial,
  children,
}: {
  initial: boolean;
  children: (loading: boolean) => ReactNode;
}) {
  const [loading, setLoading] = useState(initial);
  return (
    <div className="flex flex-col items-start gap-4">
      <Label className="flex items-center gap-2 text-body">
        <Switch checked={loading} onCheckedChange={setLoading} />
        Carregando
      </Label>
      <div className="flex flex-wrap items-center gap-3">{children(loading)}</div>
    </div>
  );
}

export const CarregandoComBorda = meta.story({
  name: "Carregando com borda",
  args: { loading: true, loadingVariant: "border", children: "Publicar catálogo" },
  parameters: {
    docs: {
      description: {
        story:
          '`loadingVariant="border"`: um traço percorre a borda do botão, no raio dele, e o conteúdo fica à vista, sem indicador girando. O botão segue focável, com `aria-busy` e sem aceitar novo clique. Com movimento reduzido, sem traço: o fio do botão passa à cor do texto.',
      },
    },
  },
  render: ({ children, ...args }) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} variant="flat" color="primary">
        {children}
      </Button>
      <Button {...args} variant="outlined" color="neutral" prependIcon={<SaveIcon />}>
        Salvar alterações
      </Button>
      <Button {...args} variant="tonal" color="primary" rounded="full">
        Gerar relatório
      </Button>
    </div>
  ),
});

/** Tempo de mentira do "servidor" na story. */
const fakeSaveMs = 1200;
const fakeSave = () => new Promise((resolve) => setTimeout(resolve, fakeSaveMs));

/**
 * Estado de um botão que simula salvar: normal → carregando → sucesso →
 * normal. A volta do sucesso é do próprio botão; o `onSuccessEnd` só desliga
 * o `success`, para o próximo clique mostrar de novo.
 */
function useFakeSave() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  return {
    loading,
    success,
    onSuccessEnd: () => setSuccess(false),
    onClick: async () => {
      setLoading(true);
      await fakeSave();
      setLoading(false);
      setSuccess(true);
    },
  };
}

function SavingButtons() {
  const save = useFakeSave();
  const draft = useFakeSave();
  const publish = useFakeSave();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<SaveIcon />} {...save}>
        Salvar alterações
      </Button>
      <Button
        variant="outlined"
        color="neutral"
        size="icon"
        aria-label="Salvar rascunho"
        {...draft}
      >
        <SaveIcon aria-hidden />
      </Button>
      <Button variant="outlined" color="neutral" successLabel="Publicado" {...publish}>
        Publicar
      </Button>
    </div>
  );
}

export const Estados = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          'Clique para simular um salvamento: normal → carregando → sucesso → normal. O rótulo fica o mesmo no carregando, e a largura não muda entre os três (a maior camada define). Passe `success={false}` desde a montagem. O sucesso entra com fade, mostra ✓ e um rótulo curto ("Salvo", ou o `successLabel`), é anunciado ao leitor de tela e volta sozinho depois de 1,6 s, chamando o `onSuccessEnd`. No `size="icon"`, só o ✓, e o `aria-label` segue como nome. Ao pressionar, o botão afunda 3%.',
      },
    },
  },
  render: () => <SavingButtons />,
});
