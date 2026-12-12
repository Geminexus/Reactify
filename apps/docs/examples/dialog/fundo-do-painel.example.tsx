import { Button, Dialog } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";

export default function OrderBackdrop() {
  return (
    <Dialog
      // Abre já aberto, para o quadro mostrar o sheet; no app, quem abre é o botão.
      defaultOpen
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<PackageIcon aria-hidden />}>
          Ver pedido
        </Button>
      }
      title="Pedido 1042"
      // No celular, a alça basta: o título fica só para o leitor de tela.
      titleHidden={{ mobile: true }}
      closable={{ mobile: false }}
      // Atrás do painel inteiro, no formato dele, parado enquanto o corpo rola.
      background={
        <div className="h-full bg-linear-to-b from-primary/35 via-primary/10 to-transparent" />
      }
    >
      <div className="flex flex-col gap-2 text-body">
        <span className="text-title">Pedido 1042</span>
        <span>Mercado Boa Safra · 3 volumes</span>
        <span className="text-muted-foreground">Previsão de entrega: 9 de dezembro</span>
      </div>
    </Dialog>
  );
}
