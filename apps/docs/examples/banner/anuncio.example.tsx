import { Banner, Button } from "@geminexus/reactify";
import { SparklesIcon } from "lucide-react";

export default function Anuncio() {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border bg-background">
      {/* A faixa abre a página, de borda a borda, acima do cabeçalho. */}
      <Banner prependIcon={<SparklesIcon aria-hidden />}>
        Lançamos o painel de entregas. <a href="#novidades">Veja o que mudou</a>
      </Banner>
      <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <h3 className="m-0 text-heading text-balance text-foreground">
          Pedidos, estoque e entregas num só lugar
        </h3>
        <p className="m-0 max-w-md text-body text-pretty text-muted-foreground">
          Acompanhe cada pedido do pagamento à porta do cliente.
        </p>
        <Button variant="flat" color="primary">
          Criar a loja
        </Button>
      </div>
    </div>
  );
}
