import { ButtonToggle, ThemeScope, useTheme } from "@geminexus/reactify";
import { useState, type CSSProperties } from "react";

import { OrdersScreen } from "./tela";

// Uma variável só: o kit deriva da `--brand` a primária, o contorno e o foco
// nos dois temas. No app ela vai no `:root` do CSS; aqui, num `ThemeScope`.
const brands = [
  { value: "#087cf0", label: "Azul do kit" },
  { value: "#0f7a5c", label: "Verde" },
  { value: "#9d2a5b", label: "Vinho" },
];

export default function BrandTokens() {
  const { resolvedTheme } = useTheme();
  const [brand, setBrand] = useState([brands[0].value]);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Cor da marca"
        items={brands.map((item) => ({
          value: item.value,
          label: item.label,
          icon: (
            <span
              aria-hidden
              className="block size-4 rounded-full"
              style={{ background: item.value }}
            />
          ),
        }))}
        value={brand}
        onValueChange={setBrand}
        mandatory
      />
      <ThemeScope
        theme={resolvedTheme}
        className="bg-transparent"
        style={{ "--brand": brand[0] } as CSSProperties}
      >
        <OrdersScreen />
      </ThemeScope>
    </div>
  );
}
