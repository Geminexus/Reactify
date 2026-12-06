import { Breadcrumbs } from "@geminexus/reactify";

import { trilhaDoProduto } from "./trilhas";

export default function Recolhida() {
  // Seis níveis, quatro à vista: o primeiro, o "…" e os três últimos.
  return <Breadcrumbs items={trilhaDoProduto} maxItems={4} />;
}
