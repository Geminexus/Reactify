import { Button, ButtonGroup } from "@geminexus/reactify";
import { Redo2Icon, Undo2Icon } from "lucide-react";

const styles = [
  { variant: "outlined", color: "neutral" },
  { variant: "tonal", color: "neutral" },
  { variant: "flat", color: "primary" },
  { variant: "text", color: "neutral" },
] as const;

export default function Estilos() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      {styles.map(({ variant, color }) => (
        // O estilo e o papel vão no grupo: valem nos dois botões.
        <ButtonGroup key={variant} label={`Histórico (${variant})`} variant={variant} color={color}>
          <Button prependIcon={<Undo2Icon aria-hidden />}>Desfazer</Button>
          <Button prependIcon={<Redo2Icon aria-hidden />}>Refazer</Button>
        </ButtonGroup>
      ))}
    </div>
  );
}
