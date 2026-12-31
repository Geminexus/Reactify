import { Button, ButtonGroup } from "@geminexus/reactify";
import { MinusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

const steps = [50, 75, 100, 125, 150, 200];

export default function Zoom() {
  const [index, setIndex] = useState(2);
  return (
    <ButtonGroup label="Zoom da planta do depósito">
      <Button
        size="icon"
        aria-label="Diminuir o zoom"
        disabled={index === 0 ? "Já está no menor zoom." : false}
        onClick={() => setIndex((current) => Math.max(0, current - 1))}
      >
        <MinusIcon aria-hidden />
      </Button>
      {/* O valor atual, no meio: clicar volta a 100%. */}
      <Button className="min-w-16 tabular-nums" onClick={() => setIndex(2)}>
        {steps[index]}%
      </Button>
      <Button
        size="icon"
        aria-label="Aumentar o zoom"
        disabled={index === steps.length - 1 ? "Já está no maior zoom." : false}
        onClick={() => setIndex((current) => Math.min(steps.length - 1, current + 1))}
      >
        <PlusIcon aria-hidden />
      </Button>
    </ButtonGroup>
  );
}
