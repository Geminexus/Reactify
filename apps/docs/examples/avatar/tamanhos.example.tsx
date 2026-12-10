import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

const sizes = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;
const [maria, joao] = people;

export default function Sizes() {
  return (
    <div className="flex flex-wrap items-end gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Avatar name={maria.name} src={maria.photo} size={size} />
          {/* Sem foto: as iniciais, com a letra a 40% do lado. */}
          <Avatar name={joao.name} size={size} />
          <span className="text-meta text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  );
}
