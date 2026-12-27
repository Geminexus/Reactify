import { Carousel, Image } from "@geminexus/reactify";

import { backpackPhotos } from "./slides";

export default function PhotoCounter() {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* O contador no lugar dos pontos, e as setas ao lado dele. */}
      <Carousel label="Fotos da mochila de lona" indicators="counter" arrows="below" loop>
        {backpackPhotos.map((photo) => (
          <Image key={photo.id} src={photo.src} alt={photo.alt} aspect="photo" rounded="xl" />
        ))}
      </Carousel>
    </div>
  );
}
