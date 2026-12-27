import { TagsField } from "@geminexus/reactify";
import { useState } from "react";

const categories = [
  "Bebidas",
  "Café e chá",
  "Mercearia",
  "Limpeza",
  "Higiene",
  "Pet",
  "Utilidades",
];

export default function ProductCategories() {
  const [chosen, setChosen] = useState<string[]>(["Bebidas", "Café e chá"]);
  return (
    <TagsField
      className="w-full max-w-sm"
      label="Categorias do produto"
      // Só as categorias da loja entram ("cafe" escolhe "Café e chá"), até três.
      suggestions={categories}
      allowCustom={false}
      max={3}
      value={chosen}
      onChange={setChosen}
      hint={`${chosen.length} de 3 categorias`}
    />
  );
}
