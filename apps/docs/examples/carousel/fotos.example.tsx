import { Carousel, Image } from "@geminexus/reactify";

import { backpackPhotos } from "./slides";

export default function ProductPhotos() {
  return (
    <div className="mx-auto w-full max-w-xl">
      {/* Cada filho é um slide; o nome diz ao leitor de tela o que o carrossel mostra. */}
      <Carousel label="Fotos da mochila de lona">
        {backpackPhotos.map((photo) => (
          <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="video" rounded="xl" />
        ))}
      </Carousel>
    </div>
  );
}
