import { Carousel, Image } from "@geminexus/reactify";

import { backpackPhotos } from "./slides";

export default function PhotoThumbnails() {
  return (
    <Carousel
      label="Fotos da mochila de lona"
      loop
      // Uma miniatura por slide, na mesma ordem: texto é o endereço da imagem.
      thumbnails={backpackPhotos.map((photo) => photo.src)}
      // Embaixo no celular; ao lado quando há largura.
      thumbnailsPosition={{ base: "bottom", md: "end" }}
      className="mx-auto w-full max-w-2xl"
    >
      {backpackPhotos.map((photo) => (
        <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />
      ))}
    </Carousel>
  );
}
