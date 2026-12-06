import { KitDefaults } from "@geminexus/reactify";

import { OrdersScreen } from "./tela";

// O mesmo formato das props: valor simples, ou um por breakpoint. `mobile`
// vale abaixo do breakpoint de celular e, acima, volta ao padrão da peça.
const responsiveDefaults: KitDefaults = {
  Card: { density: { mobile: "compact" } },
  ChipGroup: { density: { mobile: "compact" } },
  List: { density: { base: "compact", lg: "comfortable" } },
};

export default function ResponsiveDefaults() {
  return (
    <KitDefaults value={responsiveDefaults}>
      <OrdersScreen />
    </KitDefaults>
  );
}
