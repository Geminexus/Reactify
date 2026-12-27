import { Button, PricingCard, pricingCardParts, type PricingCardProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import conteudoLivre from "../../../examples/pricing-card/conteudo-livre.example.tsx?raw";
import gratisESobConsulta from "../../../examples/pricing-card/gratis-e-sob-consulta.example.tsx?raw";
import mensalOuAnual from "../../../examples/pricing-card/mensal-ou-anual.example.tsx?raw";
import planos from "../../../examples/pricing-card/planos.example.tsx?raw";
import planosFonte from "../../../examples/pricing-card/planos.ts?raw";
import promocao from "../../../examples/pricing-card/promocao.example.tsx?raw";

const features = [
  "3 lojas",
  "Pedidos ilimitados",
  { label: "Relatórios por e-mail", included: false },
];

// O Uso desenha o plano numa largura de coluna de grade.
function PlanoDoUso(props: Pick<PricingCardProps, "featured" | "previousPrice" | "footnote">) {
  return (
    <div className="w-80 max-w-full pt-3">
      <PricingCard
        {...props}
        name="Profissional"
        description="Para a loja que cresce."
        price={129}
        period="/mês"
        features={features}
        action={
          <Button variant="flat" color="primary" href="/cadastro?plano=profissional" block>
            Assinar
          </Button>
        }
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "PricingCard",
  slug: "pricing-card",
  category: "apresentacao",
  summary:
    "Um plano numa tabela de preços: nome, para quem serve, preço na moeda do app, o botão e a lista do que inclui, com destaque para o recomendado.",
  thumbnail: (
    <div className="w-72 pt-3">
      <PricingCard
        name="Profissional"
        description="Para a loja que cresce."
        price={129}
        period="/mês"
        featured
        features={["3 lojas", "Pedidos ilimitados"]}
        action={
          <Button variant="flat" color="primary" block>
            Assinar
          </Button>
        }
      />
    </div>
  ),
  thumbnailScale: 0.4,
  usage: {
    component: PlanoDoUso,
    codeProps: {
      name: '"Profissional"',
      description: '"Para a loja que cresce."',
      price: "129",
      period: '"/mês"',
      features: "features",
      action:
        '<Button variant="flat" color="primary" href="/cadastro?plano=profissional" block>Assinar</Button>',
    },
    controls: [
      { prop: "featured", kind: "switch", initial: true },
      { prop: "previousPrice", kind: "switch", on: { value: 159, code: "159" } },
      {
        prop: "footnote",
        kind: "switch",
        on: { value: "Cobrado todo mês.", code: '"Cobrado todo mês."' },
      },
    ],
  },
  api: ["PricingCard"],
  anatomy: {
    parts: pricingCardParts,
    labels: {
      root: "Raiz (article)",
      badge: "Selo do destaque",
      header: "Cabeçalho",
      name: "Nome do plano (h2 a h6)",
      description: "Descrição",
      price: "Linha do preço",
      amount: "Valor",
      period: "Período",
      action: "Botão",
      features: "Lista",
      feature: "Item da lista",
      featureIcon: "Ícone do item",
      footnote: "Nota do fim",
    },
    render: (classNames) => (
      <div className="w-80 max-w-full pt-3">
        <PricingCard
          classNames={classNames}
          name="Profissional"
          description="Para a loja que cresce."
          price={129}
          period="/mês"
          featured
          features={features}
          action={
            <Button variant="flat" color="primary" block>
              Assinar
            </Button>
          }
          footnote="Cobrado todo mês."
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Planos lado a lado",
        text: "Cada plano é um `PricingCard`, e a `Grid` os põe lado a lado enquanto cabem; no celular, um por linha. `featured` destaca o recomendado com o fio primário e o selo. Em `features`, um texto é um item que o plano tem, e `{ label, included: false }` é um que ele não tem: sai apagado, com um ×, e o leitor de tela ouve que não está incluso. Dê o botão preenchido só ao plano em destaque.",
        example: exampleRef(
          "pricing-card-planos",
          { "planos.tsx": planos, "planos.ts": planosFonte },
          "wide",
        ),
      },
      {
        title: "Preço cheio e nota",
        text: "`previousPrice` mostra o preço cheio riscado ao lado do atual. `featured` com um texto troca o selo, e `footnote` é a linha pequena do fim, para a condição da oferta.",
        example: exampleRef("pricing-card-promocao", { "promocao.tsx": promocao }),
      },
      {
        title: "Grátis e sob consulta",
        text: "O `price` em número sai na moeda e no idioma do `KitProvider`, sem os centavos quando é redondo; o zero vira o texto de `messages.pricingFree`. Um texto no lugar do número aparece como veio. O `period` só acompanha o preço em número maior que zero.",
        example: exampleRef(
          "pricing-card-gratis-e-sob-consulta",
          { "gratis-e-sob-consulta.tsx": gratisESobConsulta },
          "wide",
        ),
      },
      {
        title: "Conteúdo livre",
        text: "O `children` entra entre o botão e a lista. Na tela de assinatura de um app, cabe ali o uso do mês.",
        example: exampleRef("pricing-card-conteudo-livre", {
          "conteudo-livre.tsx": conteudoLivre,
        }),
      },
    ],
    examples: [
      {
        title: "Mensal ou anual",
        text: "Um `ButtonToggle` troca o ciclo de cobrança, e o app passa o preço do ciclo escolhido. No anual, o preço mensal vira o `previousPrice`, e a `footnote` diz como a cobrança acontece.",
        example: exampleRef(
          "pricing-card-mensal-ou-anual",
          { "mensal-ou-anual.tsx": mensalOuAnual, "planos.ts": planosFonte },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    notes: [
      'Cada plano é um `article` com o nome num heading (`headingLevel`, padrão <ApiDefault of="PricingCard.headingLevel" />): dá para pular de plano em plano pelos títulos.',
      "O que o plano inclui é uma lista (`ul`). No item com `included: false`, a cor não é o único sinal: o ícone muda e um texto só para o leitor de tela (`messages.pricingNotIncluded`) vem antes do item.",
      "O selo do destaque é texto, lido antes do nome do plano.",
      'O botão vem do app: dê a ele um rótulo que diga o plano quando os três botões tiverem o mesmo texto (`aria-label="Assinar o plano Rede"`).',
    ],
  },
  related: ["Grid", "Section", "Card"],
  whenToUse:
    "Use para mostrar os planos de um produto: na seção de preços de uma página de apresentação e na tela de assinatura de um app.\n\n- Para comparar muitos recursos linha a linha entre os planos, use uma tabela (**DataTable**).\n- Para um cartão de conteúdo qualquer, use o **Card**.\n- Mais de quatro planos lado a lado dificultam a escolha: agrupe ou esconda os menos usados.",
});
