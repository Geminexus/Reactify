import { Image } from "@geminexus/reactify";

import { backpackPhotos } from "./fotos";

const photo = backpackPhotos[2]!;

export default function SinglePhoto() {
  return (
    <figure className="m-0 flex w-full max-w-sm flex-col gap-2">
      {/* Fora de um grupo, `zoom` amplia só esta imagem: sem setas nem contador. */}
      <Image
        src={photo.thumb}
        zoomSrc={photo.src}
        alt={photo.alt}
        caption={photo.caption}
        aspect="video"
        rounded="xl"
        zoom
      />
      <figcaption className="text-meta text-muted-foreground">
        {photo.caption}. Clique na foto para ampliar.
      </figcaption>
    </figure>
  );
}
