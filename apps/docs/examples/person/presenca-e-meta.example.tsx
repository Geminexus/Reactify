import { Chip, Person, Stack, StatusDot } from "@geminexus/reactify";

import { team } from "./equipe";

export default function PresenceAndMeta() {
  return (
    <Stack gap="md" className="w-full max-w-md">
      {team.map((member) => (
        <Person
          key={member.id}
          name={member.name}
          description={member.email}
          // A presença vai em texto para o leitor de tela, não só na cor.
          badge={
            <StatusDot
              color={member.online ? "success" : "neutral"}
              label={member.online ? "Online" : "Ausente"}
              hideLabel
            />
          }
          // No fim da linha: o papel da pessoa. O nome longo corta antes dele.
          meta={<Chip variant="tonal">{member.role}</Chip>}
        />
      ))}
    </Stack>
  );
}
