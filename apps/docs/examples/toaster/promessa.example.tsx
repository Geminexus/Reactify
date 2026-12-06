import { Button, toast } from "@geminexus/reactify";
import { DownloadIcon, FileBarChartIcon } from "lucide-react";

// O servidor de mentira do exemplo: responde em 2 s, com o total ou com falha.
function exportCustomers(fail: boolean) {
  return new Promise<number>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("timeout")) : resolve(128)), 2000),
  );
}

export default function PromiseToast() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        prependIcon={<DownloadIcon aria-hidden />}
        onClick={() =>
          void toast.promise(exportCustomers(false), {
            loading: "Exportando clientes",
            success: (total) => `${total} clientes exportados`,
            error: "Não deu para exportar os clientes",
          })
        }
      >
        Exportar clientes
      </Button>
      <Button
        prependIcon={<FileBarChartIcon aria-hidden />}
        onClick={() =>
          // A promessa devolvida rejeita junto: o `catch` fica com o app.
          toast
            .promise(exportCustomers(true), {
              loading: "Gerando relatório de vendas",
              success: "Relatório pronto",
              error: "O relatório demorou demais. Tente de novo em instantes.",
            })
            .catch(() => {})
        }
      >
        Gerar relatório (falha)
      </Button>
    </div>
  );
}
