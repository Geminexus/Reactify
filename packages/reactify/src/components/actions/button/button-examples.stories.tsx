import type { Meta, StoryObj } from "@storybook/react-vite";
import { SaveIcon, Trash2Icon } from "lucide-react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";

import { Button } from "./button";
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

const meta = {
  title: "Ações/Button/Exemplos",
  parameters: {
    docs: {
      description: {
        component:
          "O Button em situações reais: confirmação de ação destrutiva e rodapé de formulário. As props estão em Ações/Button. Abaixo de 640px de tela, os botões `md`, `lg` e `icon` ganham 44px de altura.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const DestrutivaComConfirmacao: Story = {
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
};

export const EmContexto: Story = {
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
};
