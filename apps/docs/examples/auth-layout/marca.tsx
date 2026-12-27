import { StoreIcon } from "lucide-react";

/** A marca das telas de exemplo: o ícone num quadro da cor primária e o nome. */
export function Marca() {
  return (
    <>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground [&_svg]:size-4">
        <StoreIcon aria-hidden />
      </span>
      Loja Aurora
    </>
  );
}
