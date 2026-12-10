import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

export default function Customers() {
  return (
    <ul className="flex max-w-sm flex-col divide-y divide-border">
      {people.map((person) => (
        <li key={person.id} className="flex items-center gap-3 py-2">
          {/* O nome está ao lado: `alt=""` tira o avatar do leitor de tela. */}
          <Avatar name={person.name} src={person.photo} alt="" />
          <div className="flex min-w-0 flex-col">
            <span className="text-ui">{person.name}</span>
            <span className="text-meta text-muted-foreground">{person.role}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
