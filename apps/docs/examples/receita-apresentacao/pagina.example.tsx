import {
  AppBar,
  Button,
  CallToAction,
  Chip,
  Faq,
  Feature,
  Footer,
  Grid,
  Hero,
  Marquee,
  PricingCard,
  Reveal,
  Section,
  Stats,
  Testimonial,
  ThemeToggle,
} from "@geminexus/reactify";
import { ArrowRightIcon, StoreIcon } from "lucide-react";

import {
  brands,
  features,
  footerColumns,
  navigation,
  numbers,
  plans,
  questions,
  testimonials,
} from "./conteudo";
import { SalesPanel } from "./painel";

function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary" />
      Balcão
    </span>
  );
}

export default function LandingPage() {
  return (
    // As seções param abaixo da barra fixa quando um link do topo leva a elas.
    <div className="bg-background [&_section]:scroll-mt-14">
      {/* #region topo */}
      <AppBar
        className="sticky top-0 z-10"
        brand={<Brand />}
        brandHref="#inicio"
        nav={navigation}
        actions={
          <>
            <ThemeToggle />
            {/* No celular a chamada sai da barra e vai ao rodapé da gaveta do menu. */}
            <Button variant="flat" color="primary" size="sm" href="#precos" hide="mobile">
              Começar grátis
            </Button>
          </>
        }
        slotProps={{
          mobileMenu: {
            footer: (
              <Button block variant="flat" color="primary" href="#precos">
                Começar grátis
              </Button>
            ),
          },
        }}
      />
      {/* #endregion */}

      <main>
        {/* #region hero */}
        <Hero
          id="inicio"
          backdrop="glow"
          eyebrow={
            <Chip variant="tonal" color="primary">
              Novo: conciliação de faturas
            </Chip>
          }
          title="Venda mais, com menos planilha"
          description="Pedidos, estoque e faturas da sua loja num só lugar, do primeiro clique à entrega."
          actions={
            <>
              <Button
                variant="flat"
                color="primary"
                size="lg"
                href="#precos"
                appendIcon={<ArrowRightIcon aria-hidden />}
              >
                Começar grátis
              </Button>
              <Button variant="outlined" size="lg" href="#recursos">
                Conhecer os recursos
              </Button>
            </>
          }
          note="14 dias grátis. Sem cartão de crédito."
          media={<SalesPanel />}
          classNames={{ media: "max-w-2xl" }}
        />
        {/* #endregion */}

        <Section spacing="sm" aria-label="Lojas clientes">
          <Marquee>
            {brands.map((brand) => (
              <span
                key={brand.name}
                className="flex items-center gap-2 text-title whitespace-nowrap text-muted-foreground [&_svg]:size-5"
              >
                {brand.icon}
                {brand.name}
              </span>
            ))}
          </Marquee>
        </Section>

        {/* #region recursos */}
        <Section
          id="recursos"
          align="center"
          eyebrow="Recursos"
          title="Tudo o que a loja precisa, sem o que ela não usa"
          description="Seis módulos que conversam entre si: o pedido reserva o estoque, gera a fatura e abre a entrega."
        >
          <Grid minItemWidth={15} maxColumns={3} gap="lg">
            {/* Cada recurso entra quando a rolagem chega nele, um depois do outro. */}
            {features.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 60}>
                <Feature {...feature} />
              </Reveal>
            ))}
          </Grid>
        </Section>
        {/* #endregion */}

        {/* #region numeros */}
        <Section tone="muted" spacing="md" aria-label="A plataforma em números">
          <Stats label="A plataforma em números" size="lg" items={numbers} />
        </Section>
        {/* #endregion */}

        {/* #region precos */}
        <Section
          id="precos"
          align="center"
          eyebrow="Preços"
          title="Um plano para cada fase da loja"
          description="Comece no Essencial e mude quando o volume pedir. Sem fidelidade."
        >
          <Grid minItemWidth={16} maxColumns={3}>
            {plans.map(({ id, cta, ...plan }) => (
              <PricingCard
                key={id}
                {...plan}
                period="/mês"
                action={
                  <Button
                    variant={plan.featured ? "flat" : "outlined"}
                    color="primary"
                    href={`/cadastro?plano=${id}`}
                    block
                  >
                    {cta}
                  </Button>
                }
              />
            ))}
          </Grid>
        </Section>
        {/* #endregion */}

        <Section
          id="depoimentos"
          tone="muted"
          align="center"
          eyebrow="Depoimentos"
          title="Quem usa, recomenda"
        >
          <Grid minItemWidth={15} maxColumns={3}>
            {testimonials.map((testimonial) => (
              <Testimonial key={testimonial.name} {...testimonial} />
            ))}
          </Grid>
        </Section>

        {/* #region duvidas */}
        <Section id="duvidas">
          <Faq
            title="Dúvidas frequentes"
            description="O que mais perguntam antes de começar o teste."
            actions={
              <Button variant="outlined" href="mailto:equipe@lojaaurora.com.br">
                Falar com a equipe
              </Button>
            }
            defaultValue="teste"
            structuredData
            items={questions}
          />
        </Section>
        {/* #endregion */}

        {/* #region chamada */}
        <CallToAction
          color="primary"
          title="Pronto para fechar o mês mais cedo?"
          description="Crie a conta em dois minutos e importe o catálogo hoje."
          actions={[
            { label: "Começar grátis", href: "#precos" },
            { label: "Falar com vendas", href: "#duvidas" },
          ]}
          note="14 dias grátis. Sem cartão de crédito."
        />
        {/* #endregion */}
      </main>

      {/* #region rodape */}
      <Footer
        brand={<Brand />}
        brandHref="#inicio"
        description="Pedidos, estoque e faturas da sua loja num só lugar."
        columns={footerColumns}
        copyright="© 2026 Balcão Sistemas. Todos os direitos reservados."
        legal={[
          { label: "Termos", href: "#termos" },
          { label: "Privacidade", href: "#privacidade" },
        ]}
      />
      {/* #endregion */}
    </div>
  );
}
