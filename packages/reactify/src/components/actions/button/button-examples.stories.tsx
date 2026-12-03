import { useEffect, useState } from "react";
import { RefreshCwIcon, SaveIcon, Trash2Icon } from "lucide-react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";

import { Button, SUCCESS_VISIBLE_MS } from "./button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../../primitives/alert-dialog";
import { Field, FieldGroup, FieldLabel } from "../../../primitives/field";
import { Input } from "../../../primitives/input";
import preview from "../../../../../../apps/docs/.storybook/preview";

const meta = preview.meta({
  title: "Ações/Button/Exemplos",
  parameters: {
    docs: {
      subtitle:
        "O Button em situações reais: confirmação de ação destrutiva e rodapé de formulário. As props estão em Ações/Button.",
      description: {
        component:
          "Abaixo de 640px de tela, os botões `md` e `icon` ganham 44px de altura e o `lg`, 48px.",
      },
    },
  },
});

export const DestrutivaComConfirmacao = meta.story({
  name: "Destrutiva com confirmação",
  parameters: {
    docs: {
      description: {
        story:
          "Quando não dá para desfazer, o clique abre uma confirmação que diz o que se perde. O botão de confirmar repete o verbo.",
      },
    },
  },
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="flat" color="destructive">
            <Trash2Icon aria-hidden />
            Excluir projeto
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir o projeto Reforma da loja?</AlertDialogTitle>
          <AlertDialogDescription>
            As 42 tarefas e os arquivos anexados a elas também saem. Não dá para desfazer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogPrimitive.Close
            render={
              <Button variant="outlined" color="neutral">
                Cancelar
              </Button>
            }
          />
          <AlertDialogPrimitive.Close
            render={
              <Button variant="flat" color="destructive">
                <Trash2Icon aria-hidden />
                Excluir projeto
              </Button>
            }
          />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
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
  render: ({ children, ...args }) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} size="md">
        <SaveIcon aria-hidden />
        {children}
      </Button>
      <Button variant="outlined" color="neutral" loading>
        Gerar relatório
      </Button>
      <Button variant="outlined" color="neutral" size="icon" aria-label="Atualizar pedidos" loading>
        <RefreshCwIcon aria-hidden />
      </Button>
    </div>
  ),
});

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

type SaveStep = "normal" | "carregando" | "sucesso";

/** Tempo de mentira do "servidor" na story. */
const fakeSaveMs = 1200;

/** Botão que simula salvar: normal → carregando → sucesso → normal. */
function SavingButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const [step, setStep] = useState<SaveStep>("normal");

  useEffect(() => {
    if (step === "normal") return;
    const timer = setTimeout(
      () => setStep(step === "carregando" ? "sucesso" : "normal"),
      step === "carregando" ? fakeSaveMs : SUCCESS_VISIBLE_MS,
    );
    return () => clearTimeout(timer);
  }, [step]);

  const loading = step === "carregando";
  const success = step === "sucesso";
  if (iconOnly) {
    return (
      <Button
        variant="outlined"
        color="neutral"
        size="icon"
        aria-label="Salvar rascunho"
        loading={loading}
        success={success}
        onClick={() => setStep("carregando")}
      >
        <SaveIcon aria-hidden />
      </Button>
    );
  }
  return (
    <Button
      variant="flat"
      color="primary"
      loading={loading}
      success={success}
      onClick={() => setStep("carregando")}
    >
      <SaveIcon aria-hidden />
      Salvar alterações
    </Button>
  );
}

export const Estados = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          'Clique para simular um salvamento: normal → carregando → sucesso → normal. O rótulo fica o mesmo no carregando, e a largura não muda entre os três (a maior camada define). Passe `success={false}` desde a montagem. O sucesso entra com fade, mostra ✓ e um rótulo curto ("Salvo", ou o `successLabel`) e é anunciado ao leitor de tela; quem usa decide quando volta. No `size="icon"`, só o ✓, e o `aria-label` segue como nome. Ao pressionar, o botão afunda 3%.',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <SavingButton />
      <SavingButton iconOnly />
      <Button variant="outlined" color="neutral" success successLabel="Publicado">
        Publicar
      </Button>
    </div>
  ),
});
