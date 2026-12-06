import { Breadcrumbs } from "@geminexus/reactify";

import { productTrail } from "./trilhas";

export default function Collapsed() {
  // Seis níveis, quatro à vista: o primeiro, o "…" e os três últimos.
  return <Breadcrumbs items={productTrail} maxItems={4} />;
}
