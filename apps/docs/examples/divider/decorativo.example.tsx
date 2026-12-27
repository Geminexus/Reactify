import { Divider } from "@geminexus/reactify";

export default function DecorativeDivider() {
  return (
    <figure className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
      <blockquote className="text-body">
        “Chegou antes do prazo e muito bem embalado. Já fiz o segundo pedido.”
      </blockquote>
      {/* Só enfeite entre a citação e quem a disse: fora do leitor de tela. */}
      <Divider decorative className="w-12" />
      <figcaption className="text-meta text-muted-foreground">
        Ana Souza, cliente desde 2024
      </figcaption>
    </figure>
  );
}
