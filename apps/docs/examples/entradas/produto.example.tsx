import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@geminexus/reactify/primitives";

const products = [
  "Caderno universitário",
  "Caneta esferográfica azul",
  "Papel A4 (500 folhas)",
  "Grampeador de mesa",
  "Pasta com elástico",
  "Marca-texto amarelo",
];

export default function ProductSearch() {
  return (
    <Combobox items={products}>
      <ComboboxInput
        aria-label="Produto"
        placeholder="Buscar produto"
        className="w-full max-w-xs"
      />
      <ComboboxContent>
        <ComboboxEmpty>Nenhum produto encontrado.</ComboboxEmpty>
        <ComboboxList>
          {(product: string) => (
            <ComboboxItem key={product} value={product}>
              {product}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
