import { Chip } from "@geminexus/reactify";
import { TagIcon } from "lucide-react";

export default function LongLabel() {
  return (
    // O quadro tracejado é a largura disponível.
    <div className="flex w-full max-w-72 flex-col items-start gap-2 border border-dashed border-border p-2">
      <Chip prependIcon={<TagIcon />}>Cozinha</Chip>
      <Chip prependIcon={<TagIcon />} onClose={() => {}}>
        Conciliação dos contratos de manutenção predial de março
      </Chip>
      <Chip variant="stamp" color="danger" density="compact">
        Cancelado: devolvido pelo cliente após a conferência
      </Chip>
    </div>
  );
}
