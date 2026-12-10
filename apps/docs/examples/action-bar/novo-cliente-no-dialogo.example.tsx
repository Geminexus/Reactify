import { ActionBar, Button, TextField, toast } from "@geminexus/reactify";
import { PlusIcon, UploadIcon } from "lucide-react";
import { useState } from "react";

export default function NovoClienteNoDialogo() {
  const [salvando, setSalvando] = useState(false);
  return (
    <ActionBar
      primaryAction={{
        id: "novo",
        label: "Novo cliente",
        icon: <PlusIcon aria-hidden />,
        // A ação abre o diálogo do kit: sem `open` nem `useState` de aberto no app.
        // As props seguem o estado do app depois de aberto (o `loading` do envio).
        dialog: {
          title: "Novo cliente",
          description: "O cliente entra na carteira da loja Centro.",
          loading: salvando,
          onSubmit: (_event, { close }) => {
            setSalvando(true);
            setTimeout(() => {
              setSalvando(false);
              close();
              toast.success("Cliente criado");
            }, 1200);
          },
          children: (
            <div className="flex flex-col gap-4">
              <TextField label="Nome" name="nome" required />
              <TextField label="E-mail" name="email" />
            </div>
          ),
          actions: ({ close }) => (
            <>
              <Button variant="text" color="neutral" onClick={close} disabled={salvando}>
                Cancelar
              </Button>
              <Button type="submit" variant="flat" color="primary" loading={salvando}>
                Criar cliente
              </Button>
            </>
          ),
        },
      }}
      actions={[
        {
          id: "importar",
          label: "Importar planilha",
          icon: <UploadIcon aria-hidden />,
          // No menu "Mais ações", o diálogo abre depois de o menu fechar.
          overflow: "always",
          dialog: {
            title: "Importar planilha",
            description: "Envie um CSV com nome e e-mail, um cliente por linha.",
            children: <p className="text-ui">Até 500 clientes por arquivo.</p>,
            actions: ({ close }) => (
              <Button variant="flat" color="primary" onClick={close}>
                Entendi
              </Button>
            ),
          },
        },
      ]}
      overflowBelow={false}
    >
      Clientes
    </ActionBar>
  );
}
