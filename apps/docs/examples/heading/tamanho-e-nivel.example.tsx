import { Card, Grid, Heading, Text } from "@geminexus/reactify";

// O nível segue a estrutura da página; o tamanho, o desenho. Aqui o título do
// cartão é um `h3` (está dentro de uma seção `h2`) com o tamanho de um `title`,
// e o número em destaque é um `h3` com o tamanho de um `display`.
export default function SizeAndLevel() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Heading level={2}>Resumo do mês</Heading>
      <Grid minItemWidth={14} maxColumns={2}>
        <Card>
          <Heading level={3} size="title">
            Receita
          </Heading>
          <Heading level={3} size="display" className="tabular-nums">
            R$ 48.200,00
          </Heading>
          <Text size="meta" color="muted">
            12% acima de novembro
          </Text>
        </Card>
        <Card>
          <Heading level={3} size="title">
            Pedidos entregues
          </Heading>
          <Heading level={3} size="display" className="tabular-nums">
            1.284
          </Heading>
          <Text size="meta" color="muted">
            98,4% no prazo
          </Text>
        </Card>
      </Grid>
    </div>
  );
}
