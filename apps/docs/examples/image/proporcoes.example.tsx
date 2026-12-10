import { Image } from "@geminexus/reactify";

import { products } from "./products";

const aspects = ["square", "photo", "portrait", "video"] as const;
const [, mochila] = products;

export default function Aspects() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] items-end gap-4">
      {aspects.map((aspect) => (
        <div key={aspect} className="flex min-w-0 flex-col gap-2">
          {/* A caixa já tem a proporção antes da foto chegar: nada salta. */}
          <Image src={mochila.photo} alt={mochila.name} aspect={aspect} rounded="lg" />
          <span className="text-meta text-muted-foreground">{aspect}</span>
        </div>
      ))}
    </div>
  );
}
