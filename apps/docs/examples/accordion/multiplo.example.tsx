import { Accordion } from "@geminexus/reactify";

export default function MultipleOpen() {
  return (
    <div className="w-full max-w-xl">
      {/* Com `multiple`, `defaultValue` e `value` são listas de `id`. */}
      <Accordion
        multiple
        variant="outlined"
        defaultValue={["dimensoes", "garantia"]}
        items={[
          {
            id: "dimensoes",
            title: "Dimensões e peso",
            content: "42 × 18 × 18 cm, 1,3 kg. A embalagem tem 48 × 24 × 24 cm.",
          },
          {
            id: "materiais",
            title: "Materiais",
            content: "Base de alumínio escovado, cúpula de linho e cabo de tecido com 2 m.",
          },
          {
            id: "garantia",
            title: "Garantia",
            content: "12 meses contra defeito de fabricação, com troca na loja ou pelo correio.",
          },
        ]}
      />
    </div>
  );
}
