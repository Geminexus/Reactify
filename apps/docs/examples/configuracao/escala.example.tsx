import { ButtonToggle, Chip, useDisplay, useKitConfig } from "@geminexus/reactify";
import { useEffect, useRef, useState } from "react";

import { PedidoCard } from "./pedido-card";

const steps = [
  { value: "1", label: "Sem aumento (1)" },
  { value: "1.0667", label: "Padrão (1,0667)" },
  { value: "1.125", label: "Maior (1,125)" },
];

export default function Escala() {
  const { config, updateConfig } = useKitConfig();
  const display = useDisplay();
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);
  // Sem `scale` na config, vale o padrão do kit (`{ mobile: 1.0667 }`).
  const { scale = { mobile: 1.0667 } } = config;
  const mobileScale = typeof scale === "number" ? scale : (scale.mobile ?? 1);

  // Mede o texto depois que o provider escreve a variável no `<html>`.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (paragraph.current) {
        setFontSize(Number.parseFloat(getComputedStyle(paragraph.current).fontSize));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [display.name, mobileScale]);

  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <ButtonToggle
        label="Escala no celular"
        mandatory
        items={steps}
        value={[String(mobileScale)]}
        // #region scale
        onValueChange={([next]) => next && updateConfig({ scale: { mobile: Number(next) } })}
        // #endregion
      />
      <p ref={paragraph} className="m-0 text-body">
        Breakpoint <Chip variant="tonal">{display.name}</Chip> · texto do corpo em{" "}
        <span className="font-semibold tabular-nums">
          {fontSize === null ? "…" : `${Number(fontSize.toFixed(2))}px`}
        </span>
      </p>
      <PedidoCard />
    </div>
  );
}
