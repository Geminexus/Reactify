import { Avatar, AvatarGroup } from "@geminexus/reactify";

import { people } from "./people";

export default function Team() {
  return (
    <div className="flex flex-col gap-4">
      {/* Três à vista e o "+3", lido como "Mais 3 pessoas". */}
      <AvatarGroup max={3} label="Responsáveis">
        {people.map((person) => (
          <Avatar key={person.id} name={person.name} src={person.photo} />
        ))}
      </AvatarGroup>
      {/* No `sm`, as iniciais ficam numa letra só: o vizinho cobriria a segunda. */}
      <AvatarGroup size="sm" label="Equipe da entrega">
        {people.slice(0, 4).map((person) => (
          <Avatar key={person.id} name={person.name} />
        ))}
      </AvatarGroup>
    </div>
  );
}
