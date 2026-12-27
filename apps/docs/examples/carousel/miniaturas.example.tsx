import { useState } from "react";

import { Carousel, Image } from "@geminexus/reactify";

import { backpackPhotos } from "./slides";

export default function PhotoThumbnails() {
  // O slide à vista é do app: as miniaturas o trocam e seguem o gesto.
  const [index, setIndex] = useState(0);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <Carousel
        label="Fotos da mochila de lona"
        value={index}
        onValueChange={setIndex}
        indicators="none"
      >
        {backpackPhotos.map((photo) => (
          <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />
        ))}
      </Carousel>
      <div role="group" aria-label="Escolher foto" className="flex gap-2">
        {backpackPhotos.map((photo, position) => (
          <button
            key={photo.id}
            type="button"
            aria-label={`Foto ${position + 1}: ${photo.alt}`}
            aria-current={position === index ? "true" : undefined}
            onClick={() => setIndex(position)}
            className="w-20 cursor-pointer rounded-lg opacity-60 outline-none transition-opacity duration-(--duration-fast) hover:opacity-100 focus-visible:focus-outline aria-[current]:opacity-100 aria-[current]:ring-2 aria-[current]:ring-primary"
          >
            <Image src={photo.src} alt="" aspect="video" rounded="lg" />
          </button>
        ))}
      </div>
    </div>
  );
}
