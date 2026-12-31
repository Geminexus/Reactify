import { PricingComparison } from "@geminexus/reactify";

import { enterprise, groups, plans } from "./planos";

export default function FourPlans() {
  // Sem botão no cabeçalho: a tabela vem depois dos cartões, que já têm o deles.
  const columns = [...plans, enterprise].map(({ cta: _cta, ...plan }) => plan);
  return (
    // #region quatro
    <PricingComparison label="Comparação dos quatro planos" plans={columns} groups={groups} />
    // #endregion
  );
}
