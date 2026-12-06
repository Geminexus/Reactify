import { Button, Chip } from "@geminexus/reactify";
import { RotateCcwIcon, TagIcon } from "lucide-react";
import { useState } from "react";

const initialTags = ["Cozinha", "Cerâmica", "Presente", "Vai ao micro-ondas"];

export default function ProductTags() {
  const [tags, setTags] = useState(initialTags);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <Chip
            key={tag}
            prependIcon={<TagIcon />}
            onClose={() => setTags((current) => current.filter((item) => item !== tag))}
            closeLabel={`Remover a etiqueta ${tag}`}
          >
            {tag}
          </Chip>
        ))}
        {tags.length === 0 && (
          <span className="text-meta text-muted-foreground">Nenhuma etiqueta no produto.</span>
        )}
      </div>
      <Button
        variant="text"
        size="sm"
        prependIcon={<RotateCcwIcon aria-hidden />}
        disabled={tags.length === initialTags.length ? "Nenhuma etiqueta foi removida." : undefined}
        onClick={() => setTags(initialTags)}
      >
        Restaurar etiquetas
      </Button>
    </div>
  );
}
