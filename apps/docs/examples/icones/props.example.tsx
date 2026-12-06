import { Button } from "@geminexus/reactify";
import { ChevronRightIcon, PlusIcon, Trash2Icon } from "lucide-react";

// #region spark
// Um SVG próprio: sem tamanho e com `currentColor`, o kit dimensiona e a peça dá a cor.
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}
// #endregion

export default function IconProps() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* #region buttons */}
      <Button prependIcon={<PlusIcon aria-hidden />}>Criar pedido</Button>
      <Button variant="text" appendIcon={<ChevronRightIcon aria-hidden />}>
        Ver pedidos
      </Button>
      <Button size="icon" aria-label="Excluir pedido" color="destructive">
        <Trash2Icon aria-hidden />
      </Button>
      {/* #endregion */}
      <Button variant="tonal" prependIcon={<SparkIcon />}>
        Gerar resumo
      </Button>
    </div>
  );
}
