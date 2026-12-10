import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

const [, , ana, carlos] = people;

export default function RingAndBadge() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {/* `ring` sozinho: a cor da marca, afastada por um fio da superfície. */}
      <Avatar name={ana.name} src={ana.photo} size="xl" ring />
      <Avatar name={carlos.name} size="xl" ring="progress" />
      {/* A presença vai em texto, não só na cor. */}
      <Avatar
        name={ana.name}
        src={ana.photo}
        size="lg"
        badge={
          <span className="block size-3.5 rounded-full bg-state-success-solid">
            <span className="sr-only">Online</span>
          </span>
        }
      />
    </div>
  );
}
