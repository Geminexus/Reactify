import { ActionMenu } from "@geminexus/reactify";
import { ArchiveIcon, MailIcon } from "lucide-react";

// O servidor de mentira: responde em 1,2 s.
const esperar = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

export default function AcoesDaFatura() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-md border bg-card px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <span className="text-ui text-foreground">Fatura 2026-0411</span>
        <span className="text-meta text-muted-foreground">Papelaria Modelo</span>
      </div>
      <ActionMenu
        label="Ações da fatura 2026-0411"
        actions={[
          {
            id: "arquivar",
            label: "Arquivar fatura",
            icon: <ArchiveIcon aria-hidden />,
            // A promessa deixa o item em andamento até terminar.
            onSelect: esperar,
            successMessage: "Fatura 2026-0411 arquivada",
          },
          {
            id: "reenviar",
            label: "Reenviar por e-mail",
            icon: <MailIcon aria-hidden />,
            onSelect: async () => {
              await esperar();
              throw new Error("SMTP 554");
            },
            // Sem detalhe no erro, a ação diz o que mostrar.
            errorMessage: "Não foi possível reenviar a fatura. Tente de novo em instantes.",
          },
        ]}
      />
    </div>
  );
}
