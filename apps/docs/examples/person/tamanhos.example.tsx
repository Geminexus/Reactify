import { Person, Stack } from "@geminexus/reactify";

export default function PersonSizes() {
  return (
    <Stack gap="lg">
      {/* `sm` para a célula de tabela, `md` (padrão) para a linha comum e
          `lg` para o topo de um painel. */}
      <Person size="sm" name="Renata Souza" description="renata@lojaaurora.com.br" />
      <Person name="Renata Souza" description="renata@lojaaurora.com.br" />
      <Person size="lg" name="Renata Souza" description="Gerente da Loja Aurora" />
      {/* Sem descrição, o nome fica centrado na altura do avatar. */}
      <Person name="Renata Souza" />
    </Stack>
  );
}
