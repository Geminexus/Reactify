import { Button, ButtonGroup, ImageCompare, Text } from "@geminexus/reactify";
import { useState } from "react";

import { stockPlan } from "./photos";

export default function Controlada() {
  // A posição mora no app: os botões e a divisa mexem no mesmo valor.
  const [value, setValue] = useState(50);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ButtonGroup label="Posição da divisa" variant="outlined" size="sm">
        <Button onClick={() => setValue(100)}>Só o antes</Button>
        <Button onClick={() => setValue(50)}>Meio a meio</Button>
        <Button onClick={() => setValue(0)}>Só o depois</Button>
      </ButtonGroup>
      <ImageCompare
        before={stockPlan.before}
        after={stockPlan.after}
        value={value}
        onValueChange={setValue}
        aspect="photo"
        rounded="lg"
      />
      <Text size="meta" color="muted" className="tabular-nums">
        {Math.round(value)}% da planta antiga à vista
      </Text>
    </div>
  );
}
