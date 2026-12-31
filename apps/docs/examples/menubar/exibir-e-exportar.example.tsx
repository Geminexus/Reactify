import { Menubar, Text, toast } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";
import { useState } from "react";

export default function ExibirEExportar() {
  const [sidebar, setSidebar] = useState(true);
  const [totals, setTotals] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Menubar
        menus={[
          {
            id: "exibir",
            label: "Exibir",
            actions: [
              {
                type: "checkbox",
                id: "lateral",
                label: "Barra lateral",
                shortcut: "mod+b",
                checked: sidebar,
                onCheckedChange: setSidebar,
              },
              {
                type: "checkbox",
                id: "totais",
                label: "Linha de totais",
                checked: totals,
                onCheckedChange: setTotals,
              },
            ],
          },
          {
            id: "dados",
            label: "Dados",
            actions: [
              {
                type: "submenu",
                id: "exportar",
                label: "Exportar",
                icon: <DownloadIcon aria-hidden />,
                actions: [
                  {
                    id: "csv",
                    label: "Planilha CSV",
                    onSelect: () => toast.success("pedidos.csv baixado."),
                  },
                  {
                    id: "pdf",
                    label: "Documento PDF",
                    onSelect: () => toast.success("pedidos.pdf baixado."),
                  },
                ],
              },
            ],
          },
        ]}
      />
      <Text size="meta" color="muted">
        Barra lateral {sidebar ? "à vista" : "escondida"}; linha de totais{" "}
        {totals ? "à vista" : "escondida"}.
      </Text>
    </div>
  );
}
