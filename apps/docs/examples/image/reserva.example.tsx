import { Image } from "@geminexus/reactify";

import { brokenPhoto, products } from "./products";

const [caneca, , luminaria] = products;

export default function Fallbacks() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Image src={caneca.photo} alt={caneca.name} aspect="square" rounded="lg" />
      {/* Sem `src`: a placa neutra com o ícone `image`, lida pelo `alt`. */}
      <Image alt={luminaria.name} aspect="square" rounded="lg" />
      {/* A foto que falha mostra a reserva no mesmo tamanho. */}
      <Image
        src={brokenPhoto}
        alt={caneca.name}
        aspect="square"
        rounded="lg"
        fallback={(_, renderDefault) => (
          <span className="flex flex-col items-center gap-1 text-center">
            {renderDefault()}
            <span className="text-caption">Foto indisponível</span>
          </span>
        )}
      />
      {/* `fallbackColor` pinta a placa inteira: a capa sem foto. */}
      <Image alt={luminaria.name} aspect="square" rounded="lg" fallbackColor="#0f766e" />
    </div>
  );
}
