import { Button, Card, Grid, Person } from "@geminexus/reactify";
import { MailIcon } from "lucide-react";

import { team } from "./equipe";

export default function ProfileCards() {
  return (
    <Grid minItemWidth="14rem" gap="md" className="w-full">
      {team.slice(0, 3).map((member) => (
        <Card key={member.id} align="center">
          {/* `vertical`: avatar em cima e texto centrado; o avatar sobe um degrau. */}
          <Person
            layout="vertical"
            size="md"
            name={member.name}
            description={member.role}
            meta={`${member.openOrders} pedidos em aberto`}
          />
          <Button
            block
            variant="outlined"
            color="neutral"
            prependIcon={<MailIcon aria-hidden />}
            href={`mailto:${member.email}`}
          >
            Enviar e-mail
          </Button>
        </Card>
      ))}
    </Grid>
  );
}
