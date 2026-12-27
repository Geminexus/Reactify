import { Button, Card, Divider, Stack, TextField } from "@geminexus/reactify";
import { Building2Icon } from "lucide-react";

export default function SignInOptions() {
  return (
    <Card
      title="Entrar na loja"
      subtitle="Use a conta da empresa ou o seu e-mail."
      className="w-full max-w-sm"
    >
      <Stack gap="md">
        <Button block prependIcon={<Building2Icon aria-hidden />}>
          Entrar com a conta da empresa
        </Button>
        {/* O "ou" separa os dois caminhos sem dar mais peso a nenhum. */}
        <Divider label="ou" />
        <TextField label="E-mail" inputType="email" placeholder="voce@empresa.com.br" />
        <Button variant="flat" color="primary" block>
          Receber o link de acesso
        </Button>
      </Stack>
    </Card>
  );
}
