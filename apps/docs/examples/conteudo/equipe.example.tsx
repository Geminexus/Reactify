import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@geminexus/reactify/primitives";

const team = [
  { initials: "AS", name: "Ana Souza" },
  { initials: "BL", name: "Bruno Lima" },
  { initials: "CR", name: "Carla Rocha" },
];

export default function DeliveryTeam() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarFallback>MC</AvatarFallback>
          <AvatarBadge className="bg-state-success-solid" />
        </Avatar>
        <div className="text-ui">
          <p className="font-medium">Mercado Central</p>
          <p className="text-muted-foreground">Cliente on-line</p>
        </div>
      </div>
      <AvatarGroup role="group" aria-label="Equipe da rota norte">
        {team.map((person) => (
          <Avatar key={person.initials} size="lg" role="img" aria-label={person.name}>
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount>+4</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
