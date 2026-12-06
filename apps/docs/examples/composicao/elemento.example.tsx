import { Button } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const rows = [
  ["pedido", "cliente", "total"],
  ["4821", "Mercado Bom Preço", "1249,90"],
  ["4820", "Padaria Trigo Fino", "386,00"],
  ["4819", "Café Serra Azul", "2180,50"],
];
const csv = rows.map((row) => row.join(";")).join("\n");

export default function DownloadOrders() {
  return (
    <Button
      variant="outlined"
      prependIcon={<DownloadIcon aria-hidden />}
      // O `href` do Button não baixa arquivo: o `<a download>` entra pelo
      // `render`, com o visual e o foco do Button. Fora do `<button>`, passe
      // `nativeButton={false}`.
      nativeButton={false}
      render={
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          download="pedidos-de-hoje.csv"
        />
      }
    >
      Baixar pedidos em CSV
    </Button>
  );
}
