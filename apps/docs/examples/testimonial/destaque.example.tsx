import { Testimonial } from "@geminexus/reactify";
import { NotebookPenIcon } from "lucide-react";

export default function Highlight() {
  return (
    // #region destaque
    <Testimonial
      className="w-full max-w-2xl"
      variant="plain"
      size="lg"
      rating={5}
      quote="Fechamos o mês dois dias antes. A conciliação das faturas, que tomava uma tarde, agora é um clique."
      name="Marina Duarte"
      role="Financeiro, Papelaria Modelo"
      logo={
        <span className="text-ui font-semibold whitespace-nowrap">
          <NotebookPenIcon aria-hidden className="me-1.5 inline size-5 align-[-0.3em]" />
          Papelaria Modelo
        </span>
      }
    />
    // #endregion
  );
}
