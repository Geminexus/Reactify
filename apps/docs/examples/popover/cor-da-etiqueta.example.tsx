import { Button, Popover } from "@geminexus/reactify";
import { useState } from "react";

const colors = [
  { id: "coral", label: "Coral", swatch: "bg-chart-1" },
  { id: "graphite", label: "Grafite", swatch: "bg-chart-2" },
  { id: "mustard", label: "Mostarda", swatch: "bg-chart-3" },
  { id: "pink", label: "Rosa", swatch: "bg-chart-4" },
  { id: "green", label: "Verde", swatch: "bg-chart-5" },
];

export default function TagColor() {
  const [color, setColor] = useState(colors[3]);
  return (
    <Popover
      // Sem título: a paleta se explica, e o `label` é o nome lido pelo leitor de tela.
      label="Cor da etiqueta"
      className="w-auto"
      trigger={
        <Button variant="outlined" color="neutral">
          <span aria-hidden className={`size-4 rounded-full ${color.swatch}`} />
          Etiqueta: {color.label}
        </Button>
      }
    >
      {({ close }) => (
        <div className="flex gap-1">
          {colors.map((option) => (
            <Button
              key={option.id}
              variant="text"
              color="neutral"
              size="icon"
              aria-label={option.label}
              aria-pressed={option.id === color.id}
              onClick={() => {
                setColor(option);
                close();
              }}
            >
              <span
                aria-hidden
                className={`size-6 rounded-full ring-offset-2 ring-offset-popover ${option.swatch} ${option.id === color.id ? "ring-2 ring-foreground" : ""}`}
              />
            </Button>
          ))}
        </div>
      )}
    </Popover>
  );
}
