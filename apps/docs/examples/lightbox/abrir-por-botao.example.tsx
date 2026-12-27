import { useState } from "react";
import { Button, Lightbox } from "@geminexus/reactify";
import { ImagesIcon } from "lucide-react";

import { backpackPhotos } from "./fotos";

export default function OpenByButton() {
  // A foto à vista é do app: a galeria reabre onde a pessoa parou.
  const [index, setIndex] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <Lightbox
        label="Fotos da mochila de lona"
        items={backpackPhotos}
        index={index}
        onIndexChange={setIndex}
        // Depois da última, a seta volta à primeira.
        loop
        trigger={
          <Button variant="outlined" prependIcon={<ImagesIcon aria-hidden />}>
            Ver as {backpackPhotos.length} fotos
          </Button>
        }
      />
      <p className="m-0 text-meta text-muted-foreground">
        Última foto vista: {index + 1} de {backpackPhotos.length} ({backpackPhotos[index]?.caption})
      </p>
    </div>
  );
}
