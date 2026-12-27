import { Grid, Image, LightboxGroup } from "@geminexus/reactify";

import { backpackPhotos } from "./fotos";

export default function ProductGallery() {
  return (
    // O grupo liga as imagens com `zoom` numa galeria só, na ordem da página.
    // Sem `open` nem `useState`: clicar numa foto abre a galeria nela.
    <LightboxGroup label="Fotos da mochila de lona">
      <Grid minItemWidth="9rem" gap="sm" className="w-full max-w-xl">
        {backpackPhotos.map((photo) => (
          <Image
            key={photo.id}
            // A grade carrega a miniatura; a galeria abre a foto em alta.
            src={photo.thumb}
            zoomSrc={photo.src}
            alt={photo.alt}
            caption={photo.caption}
            aspect="photo"
            rounded="lg"
            zoom
          />
        ))}
      </Grid>
    </LightboxGroup>
  );
}
