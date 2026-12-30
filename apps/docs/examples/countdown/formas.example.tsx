import { ButtonToggle, Countdown, useSingleValue } from "@geminexus/reactify";
import { useState } from "react";

import { day, hour, minute, useDeadline } from "./prazo";

type Variant = "tonal" | "flat" | "outlined" | "plain";

export default function Formas() {
  const endsAt = useDeadline(4 * day + 11 * hour + 5 * minute);
  const [variant, setVariant] = useState<Variant>("tonal");
  const selection = useSingleValue(variant, (next) => next && setVariant(next as Variant));
  return (
    <div className="flex w-full flex-col gap-5">
      <ButtonToggle
        label="Superfície das caixas"
        mandatory
        {...selection}
        items={[
          { value: "tonal", label: "tonal" },
          { value: "flat", label: "flat" },
          { value: "outlined", label: "outlined" },
          { value: "plain", label: "plain" },
        ]}
      />
      {/* Três tamanhos; a cor é um tom do kit. */}
      <Countdown to={endsAt} size="sm" variant={variant} />
      <Countdown to={endsAt} size="md" variant={variant} color="primary" />
      <Countdown to={endsAt} size="lg" variant={variant} color="warning" />
    </div>
  );
}
