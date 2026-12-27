import { describePieceContract } from "../../../test/piece-contract";
import { Image, imageParts, imageStates } from "./image";

describePieceContract({
  name: "Image",
  slot: "image",
  parts: imageParts,
  states: imageStates,
  render: (probe) => (
    <Image
      {...probe}
      src="/fotos/caneca.jpg"
      alt="Caneca 350 ml"
      aspect="square"
      rounded="xl"
      zoom
    />
  ),
  // A reserva (sem `src`) não convive com a imagem.
  extra: [() => <Image alt="Produto sem foto" aspect={{ base: "square", md: "video" }} />],
});
