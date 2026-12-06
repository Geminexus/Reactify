import { ThemeScope } from "@geminexus/reactify";

import { OrderCard } from "./order-card";

export default function ThemeSubtree() {
  return (
    <div className="flex w-full flex-col gap-4">
      <OrderCard label="tema da página" />
      {/* #region scope */}
      <ThemeScope theme="dark" className="rounded-lg p-4">
        <OrderCard label="painel escuro" />
      </ThemeScope>
      <ThemeScope theme="light" className="rounded-lg border border-border p-4">
        <OrderCard label="painel claro" />
      </ThemeScope>
      {/* #endregion */}
    </div>
  );
}
