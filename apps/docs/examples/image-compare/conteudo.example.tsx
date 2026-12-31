import { ImageCompare } from "@geminexus/reactify";

// Cada lado é um nó qualquer: aqui, a mesma etiqueta de preço em duas versões.
function Etiqueta({
  title,
  price,
  note,
  tone,
}: Record<"title" | "price" | "note" | "tone", string>) {
  return (
    <div className={`flex flex-col justify-center gap-1 p-6 ${tone}`}>
      <span className="text-meta">{title}</span>
      <span className="text-display tabular-nums">{price}</span>
      <span className="text-meta">{note}</span>
    </div>
  );
}

export default function Conteudo() {
  return (
    <ImageCompare
      before={
        <Etiqueta
          title="Plano anual, tabela de 2026"
          price="R$ 948,00"
          note="12 parcelas de R$ 79,00"
          tone="bg-muted text-foreground"
        />
      }
      after={
        <Etiqueta
          title="Plano anual, tabela de 2027"
          price="R$ 828,00"
          note="12 parcelas de R$ 69,00"
          tone="bg-primary text-primary-foreground"
        />
      }
      beforeLabel={null}
      afterLabel={null}
      label="Comparar a tabela de 2026 com a de 2027"
      aspect="video"
      rounded="lg"
      className="w-full max-w-md"
    />
  );
}
