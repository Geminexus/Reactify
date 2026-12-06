import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";

const tamanhos: ChipGroupItem[] = [
  { value: "p", label: "P" },
  { value: "m", label: "M" },
  { value: "g", label: "G" },
  { value: "gg", label: "GG", disabled: "Sem estoque; chega dia 15." },
];

export default function TamanhoDaCamiseta() {
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 font-semibold">Camiseta básica algodão · azul-marinho</p>
      {/* Um tamanho por vez, e sempre um marcado; o GG diz por que está bloqueado. */}
      <ChipGroup
        label="Tamanho"
        items={tamanhos}
        defaultValue={["m"]}
        mandatory
        variant="outlined"
      />
    </div>
  );
}
