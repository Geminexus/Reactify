# Página de apresentação

A landing page de um produto, da barra do topo ao rodapé, só com peças do kit, o tema e a moeda do app.

A página que apresenta um sistema de gestão para lojas: abertura, clientes, recursos, números, preços, depoimentos, dúvidas, a chamada final e o rodapé. Role a moldura, troque o tema no botão da barra e veja no celular e no tablet pela barra do exemplo.

### Página de apresentação

```tsx title="pagina.tsx"
import {
  Accordion,
  AppBar,
  Button,
  CallToAction,
  Chip,
  Feature,
  Footer,
  Grid,
  Hero,
  Marquee,
  Metric,
  PricingCard,
  Reveal,
  Section,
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

function LandingPage() {
  return (
    // As seções param abaixo da barra fixa quando um link do topo leva a elas.
    <div className="bg-background [&_section]:scroll-mt-14">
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

      <main>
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

        <Section tone="muted" spacing="md" aria-label="A plataforma em números">
          <Grid minItemWidth={12}>
            {numbers.map((number) => (
              <Metric
                key={number.label}
                {...number}
                size="lg"
                layout="value-first"
                animate={{ from: 0, duration: 1200 }}
              />
            ))}
          </Grid>
        </Section>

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

        <Section id="duvidas" width="narrow" align="center" title="Dúvidas frequentes">
          <Accordion items={questions} defaultValue="teste" />
        </Section>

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
      </main>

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
    </div>
  );
}
```

```tsx title="conteudo.tsx"
import type {
  AccordionItemConfig,
  FooterColumn,
  NavConfig,
  PricingCardProps,
} from "@geminexus/reactify";
import {
  BoxesIcon,
  CakeSliceIcon,
  FileTextIcon,
  FlowerIcon,
  HammerIcon,
  LineChartIcon,
  MountainIcon,
  NotebookPenIcon,
  PackageIcon,
  ShoppingBasketIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

// Os links do topo levam às seções da própria página.
export const navigation: NavConfig = [
  {
    id: "pagina",
    items: [
      { id: "recursos", label: "Recursos", href: "#recursos" },
      { id: "precos", label: "Preços", href: "#precos" },
      { id: "depoimentos", label: "Depoimentos", href: "#depoimentos" },
      { id: "duvidas", label: "Dúvidas", href: "#duvidas" },
    ],
  },
];

export const brands = [
  { name: "Papelaria Modelo", icon: <NotebookPenIcon aria-hidden /> },
  { name: "Casa das Ferragens", icon: <HammerIcon aria-hidden /> },
  { name: "Empório Serra Azul", icon: <MountainIcon aria-hidden /> },
  { name: "Rede Bom Preço", icon: <ShoppingBasketIcon aria-hidden /> },
  { name: "Ateliê Girassol", icon: <FlowerIcon aria-hidden /> },
  { name: "Doceria Aurora", icon: <CakeSliceIcon aria-hidden /> },
];

export const features = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos em um fluxo só",
    description: "Do carrinho à entrega, cada pedido mostra a etapa em que está e quem cuida dela.",
  },
  {
    icon: <BoxesIcon aria-hidden />,
    title: "Estoque que avisa",
    description: "Saldo por depósito e alerta de reposição antes de o produto acabar.",
  },
  {
    icon: <FileTextIcon aria-hidden />,
    title: "Faturas conciliadas",
    description: "Emissão, vencimento e baixa automática quando o pagamento cai.",
  },
  {
    icon: <TruckIcon aria-hidden />,
    title: "Entregas rastreadas",
    description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
  },
  {
    icon: <UsersIcon aria-hidden />,
    title: "Clientes com histórico",
    description: "Compras, contatos e preferências de cada cliente numa ficha só.",
  },
  {
    icon: <LineChartIcon aria-hidden />,
    title: "Relatórios prontos",
    description: "Receita, margem e giro por período, sem montar planilha.",
  },
];

export const numbers = [
  { label: "lojas ativas", value: 2400 },
  { label: "pedidos por mês", value: 1_800_000, format: "compact" },
  { label: "de disponibilidade", value: 0.999, format: "percent", fractionDigits: 1 },
] as const;

export const plans: (PricingCardProps & { id: string; name: string; cta: string })[] = [
  {
    id: "essencial",
    name: "Essencial",
    description: "Para quem está abrindo a primeira loja.",
    price: 49,
    cta: "Começar",
    features: ["1 loja", "Até 500 pedidos por mês", "2 usuários"],
  },
  {
    id: "profissional",
    name: "Profissional",
    description: "Para a loja que cresce e precisa de controle.",
    price: 129,
    cta: "Testar 14 dias grátis",
    featured: true,
    features: ["3 lojas", "Pedidos ilimitados", "10 usuários", "Conciliação de faturas"],
  },
  {
    id: "rede",
    name: "Rede",
    description: "Para redes com várias lojas e depósitos.",
    price: 349,
    cta: "Começar",
    features: [
      "Lojas ilimitadas",
      "Usuários ilimitados",
      "Relatórios por e-mail",
      "Gerente de conta",
    ],
  },
];

export const testimonials = [
  {
    quote: "Fechamos o mês dois dias antes. A conciliação das faturas agora é um clique.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
    rating: 5,
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
    rating: 5,
  },
  {
    quote: "Treinei a equipe nova em uma manhã. Cada pedido mostra o próximo passo.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
    rating: 4.5,
  },
];

export const questions: AccordionItemConfig[] = [
  {
    id: "teste",
    title: "Preciso de cartão de crédito para testar?",
    content: "Não. O teste dura 14 dias e só pede o cartão se você decidir continuar.",
  },
  {
    id: "migracao",
    title: "Consigo trazer os dados do sistema que uso hoje?",
    content:
      "Sim. Produtos, clientes e pedidos em aberto entram por planilha, e a nossa equipe ajuda na primeira importação.",
  },
  {
    id: "plano",
    title: "Posso mudar de plano depois?",
    content:
      "A qualquer momento. A diferença é cobrada proporcionalmente aos dias que faltam no mês.",
  },
  {
    id: "cancelamento",
    title: "Como funciona o cancelamento?",
    content:
      "Sem fidelidade nem multa: cancele nas configurações e exporte os seus dados em até 30 dias.",
  },
];

// As colunas do rodapé repetem os destinos da página e somam os de fora dela.
export const footerColumns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Recursos", href: "#recursos" },
      { label: "Preços", href: "#precos" },
      { label: "Depoimentos", href: "#depoimentos" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Dúvidas frequentes", href: "#duvidas" },
      // Outro host: abre em nova aba, com o aviso ao leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "#inicio" },
      { label: "Trabalhe com a gente", href: "#inicio" },
    ],
  },
];
```

```tsx title="painel.tsx"
import { Card, Chip, Metric } from "@geminexus/reactify";

const revenuePerDay = [3120, 3480, 3310, 3890, 4020, 3760, 4310, 4480, 4250, 4690, 4820, 5140];

const recentOrders = [
  { id: "#4821", customer: "Marina Duarte", total: "R$ 389,90", status: "Pago", color: "success" },
  {
    id: "#4820",
    customer: "Otávio Lima",
    total: "R$ 1.240,00",
    status: "Separando",
    color: "progress",
  },
  {
    id: "#4819",
    customer: "Lia Prado",
    total: "R$ 612,50",
    status: "Enviado",
    color: "info",
  },
] as const;

/** A "captura do produto": o painel de vendas da loja, desenhado com peças do kit. */
export function SalesPanel() {
  return (
    <Card variant="outlined" className="w-full text-start shadow-lg">
      <Metric
        size="lg"
        label="Receita de hoje"
        value={5140}
        format="currency"
        delta={{ value: 0.12, format: "percent", label: "vs. ontem", goodWhen: "up" }}
        sparkline={revenuePerDay}
      />
      <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-border border-t border-border p-0">
        {recentOrders.map((order) => (
          <li key={order.id} className="flex items-center gap-3 py-2.5 text-ui">
            <span className="min-w-0 flex-1 whitespace-nowrap text-foreground">
              {order.customer}
            </span>
            <span className="text-muted-foreground tabular-nums">{order.total}</span>
            <Chip variant="tonal" color={order.color} density="compact">
              {order.status}
            </Chip>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

**Onde a tela muda.** Nenhuma classe de breakpoint na página: a `Grid` põe quantas colunas couberem com a largura mínima pedida (três planos lado a lado no desktop, um por linha no celular), e o `Hero` e a `Section` seguem a largura do próprio contêiner. Abaixo do breakpoint `md` (768px), os links da barra do topo somem e um botão de menu, no fim da barra, os abre numa gaveta; ficam à vista a marca, o tema e a chamada. O título do `Hero` é fluido: cresce com a largura da tela, sem degrau.

## 1. A barra do topo

A `AppBar` solta, sem `AppShell`: a marca, os links em `nav` (cada um leva a uma seção da página, por `href` com `#`) e as ações. O `ThemeToggle` troca o tema e grava a escolha, sem código do app. No celular, a barra traz o próprio menu: a fila some e o botão de menu abre os mesmos links numa gaveta, que fecha ao escolher um deles (`mobileMenu={false}` desliga; `slotProps.mobileMenu` ajusta a gaveta).

```tsx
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
```

## 2. A abertura

O `Hero` é o `h1` da página. O selo vai em `eyebrow`, as duas ações em `actions` e a "captura do produto" em `media`: aqui ela é uma peça viva (um `Card` com `Metric` e a lista de pedidos), que segue o tema e não pesa como imagem.

```tsx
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
```

## 3. As seções

Cada faixa é uma `Section`: rótulo, título, descrição e o conteúdo, com o respiro e a largura já certos. `tone="muted"` alterna o fundo com a vizinha, e o `id` é o destino dos links do topo. Os recursos são `Feature` numa `Grid`, cada um dentro de um `Reveal` com `delay` crescente, para entrarem em sequência quando a rolagem chega neles.

```tsx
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
```

Os números usam a `Metric` com `layout="value-first"` e `animate`, que conta do zero até o valor; o leitor de tela lê sempre o valor final.

## 4. Os preços

Três `PricingCard` na mesma `Grid`. O preço é um número: sai na moeda e no idioma do `KitProvider`. `featured` destaca o plano recomendado com o fio primário e o selo, e o botão dele é o único preenchido da fileira.

```tsx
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
```

## 5. A chamada final

O `CallToAction` repete o convite num painel na cor da marca (`color="primary"`): o texto e os botões trocam para o par de contraste dela sem classe nenhuma. As ações são `ActionConfig`, como na barra e no menu: a primeira sai em destaque.

```tsx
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
```

## 6. O rodapé

O `Footer` fecha a página: a marca com a frase dela, as colunas de links e a faixa de baixo com os direitos e os links legais. No celular, as colunas ficam duas a duas. O link para outro host abre em nova aba, com o aviso ao leitor de tela.

```tsx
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
```

Os textos, os planos e as perguntas ficam em `conteudo.tsx`: a página só monta as peças.
