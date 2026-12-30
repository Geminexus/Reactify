import{n as e,t}from"./metric-Tm5_CXHi.js";import{t as n}from"./wallet-CeEqp_81.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { Metric } from "@geminexus/reactify";

export default function Formats() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-6">
      {/* #region formatos */}
      <Metric label="Pedidos no mês" value={1_284} format="integer" />
      <Metric label="Ticket médio" value={186.4} format="currency" />
      {/* A moeda própria do valor, quando difere da do provider. */}
      <Metric label="Receita no exterior" value={12_800} format="currency" currency="USD" />
      <Metric label="Conversão" value={0.0425} format="percent" fractionDigits={2} />
      <Metric label="Peso médio por pacote" value={2.35} format="decimal" fractionDigits={2} />
      <Metric label="Tempo de separação" value={754_000} format="duration" />
      <Metric label="Visitas na loja" value={1_482_310} format="compact" />
      {/* #endregion */}
    </div>
  );
}
`,s=`import { Button, KitProvider, Metric, Stack, type LinkRenderer } from "@geminexus/reactify";
import { RefreshCwIcon } from "lucide-react";
import { useCallback, useState } from "react";

const card = "rounded-lg border border-border bg-card p-4";

export default function LinkAndLoading() {
  const [loading, setLoading] = useState(false);
  const [opened, setOpened] = useState<string>();
  // No app, o \`linkRenderer\` é o \`<Link>\` do router; aqui, um estado guarda
  // o destino para mostrar aonde o clique iria.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setOpened(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  const refresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };
  return (
    <KitProvider linkRenderer={linkRenderer}>
      <Stack gap="md" className="w-full">
        <Button
          className="self-start"
          loading={loading}
          prependIcon={<RefreshCwIcon aria-hidden />}
          onClick={refresh}
        >
          Atualizar
        </Button>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
          {/* #region link */}
          <Metric
            label="Faturas vencidas"
            value={7}
            href="/faturas?situacao=vencida"
            loading={loading}
            delta={{ value: 2, label: "desde ontem", goodWhen: "down" }}
            className={card}
          />
          {/* #endregion */}
          <Metric
            label="A receber em dezembro"
            value={18_430.5}
            format="currency"
            href="/faturas?situacao=aberta"
            loading={loading}
            className={card}
          />
        </div>
        <p role="status" className="m-0 text-meta text-muted-foreground">
          {opened ? \`Abriria \${opened}\` : "Clique num cartão."}
        </p>
      </Stack>
    </KitProvider>
  );
}
`,c=`import { Metric } from "@geminexus/reactify";
import { PackageXIcon, ShoppingCartIcon, StarIcon, WalletIcon } from "lucide-react";

// O cartão de cada métrica: a borda e o espaço vão no \`className\`.
const card = "rounded-lg border border-border bg-card p-4";

export default function SalesDashboard() {
  return (
    // #region grade
    // Cada cartão tem ao menos 12rem: os quatro cabem numa linha da coluna larga.
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
      <Metric
        label="Receita no mês"
        value={48_200}
        format="currency"
        prependIcon={<WalletIcon aria-hidden />}
        delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
        className={card}
      />
      <Metric
        label="Pedidos"
        value={1_284}
        prependIcon={<ShoppingCartIcon aria-hidden />}
        delta={{ value: 96, label: "vs. novembro", goodWhen: "up" }}
        className={card}
      />
      <Metric
        label="Taxa de devolução"
        value={0.032}
        format="percent"
        fractionDigits={1}
        prependIcon={<PackageXIcon aria-hidden />}
        delta={{ value: -0.004, label: "vs. novembro", goodWhen: "down" }}
        className={card}
      />
      <Metric
        label="Nota média dos produtos"
        value={4.6}
        format="decimal"
        fractionDigits={1}
        prependIcon={<StarIcon aria-hidden />}
        delta={{ value: 0, label: "vs. novembro" }}
        className={card}
      />
    </div>
    // #endregion
  );
}
`,l=`import { Metric } from "@geminexus/reactify";

export default function PluralLabel() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-6">
      {/* #region rotulo-plural */}
      {[0, 1, 37].map((count) => (
        <Metric
          key={count}
          label={{
            0: "nenhum pedido em aberto",
            one: "pedido em aberto",
            other: "pedidos em aberto",
          }}
          value={count}
        />
      ))}
      {/* #endregion */}
    </div>
  );
}
`,u=`import { Metric } from "@geminexus/reactify";

export default function Variation() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-6">
      {/* #region variacao */}
      {/* Pedidos melhoram para cima: a alta é boa. */}
      <Metric
        label="Pedidos na semana"
        value={312}
        delta={{ value: 28, label: "vs. semana anterior", goodWhen: "up" }}
      />
      {/* O tempo de atendimento melhora para baixo: a queda é boa. */}
      <Metric
        label="Tempo médio de atendimento"
        value={252_000}
        format="duration"
        delta={{ value: -38_000, label: "vs. semana anterior", goodWhen: "down" }}
      />
      {/* Devoluções em alta: ruim. */}
      <Metric
        label="Devoluções"
        value={17}
        delta={{ value: 5, label: "vs. semana anterior", goodWhen: "down" }}
      />
      {/* #endregion */}
    </div>
  );
}
`,d=a(),f={value:.12,format:`percent`,label:`vs. novembro`,goodWhen:`up`};function p(e){return(0,d.jsx)(t,{...e,className:`w-64 rounded-lg border border-border bg-card p-4`,label:`Receita no mês`,value:48200})}var m=i({name:`Metric`,slug:`metric`,category:`dados`,summary:`Um número com nome, em algarismos tabulares, com a variação contra o período anterior dita em texto e não só na cor.`,thumbnail:(0,d.jsx)(t,{className:`w-60 rounded-lg border border-border bg-card p-4`,label:`Receita no mês`,value:48200,format:`currency`,prependIcon:(0,d.jsx)(n,{"aria-hidden":!0}),delta:f}),thumbnailScale:.85,usage:{component:p,codeProps:{label:`"Receita no mês"`,value:`48200`},controls:[{prop:`format`,kind:`segment`,options:[`integer`,`currency`,`compact`],initial:`currency`},{prop:`prependIcon`,kind:`switch`,initial:!0,on:{value:(0,d.jsx)(n,{"aria-hidden":!0}),code:`<WalletIcon aria-hidden />`}},{prop:`delta`,kind:`switch`,initial:!0,on:{value:f,code:`{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }`}},{prop:`loading`,kind:`switch`}]},api:[`Metric`],anatomy:{parts:e,labels:{label:`Rótulo`,value:`Valor`,trend:`Selo da variação`,icon:`Ícone do rótulo`},render:e=>(0,d.jsx)(t,{className:`w-64`,label:`Receita no mês`,value:48200,format:`currency`,prependIcon:(0,d.jsx)(n,{"aria-hidden":!0}),delta:f,classNames:e})},guide:{props:[{title:`Formatos`,text:"`format` usa os formatos da coluna `number` da `DataTable`, no `locale` e na `currency` do `KitProvider`: `percent` recebe a fração (0,0425 vira 4,25%), `duration` recebe milissegundos e `compact` abrevia a partir de 10 mil. `fractionDigits` fixa as casas de `decimal` e `percent`. `currency` dá a moeda própria do valor (`USD`) quando ela difere da do provider, e vale também na variação. O slot `value` troca o conteúdo do número (some uma unidade) e o `trend`, o do selo da variação; ambos recebem `renderDefault`, e sem ele no `trend` a leitura da variação fica com o app (`spoken`).",example:r(`metric-formatos`,{"formatos.tsx":o},`wide`)},{title:`Variação`,text:"`delta` compara com o período anterior. `goodWhen` diz qual direção é boa: pedidos melhoram para cima e tempo de atendimento, para baixo; sem ele, o selo fica neutro. A seta e o sinal acompanham a cor, e o leitor de tela ouve aumento ou queda.",example:r(`metric-variacao`,{"variacao.tsx":u},`wide`)},{title:`Rótulo no plural`,text:"O `label` aceita as formas do plural, escolhidas pelo `value`: `one` para 1 e `other` para o resto. Em pt-BR o 0 cai em `one`; passe a chave `0` quando o zero pode aparecer. Sem valor ou carregando, vale `other`. Sem `#`: o número já aparece como valor.",example:r(`metric-rotulo-plural`,{"rotulo-plural.tsx":l},`wide`)},{title:`Link e carregando`,text:"Com `href`, a métrica inteira vira link (pelo `linkRenderer` do `KitProvider`), com a seta ao lado do rótulo. `loading` troca o número e a variação por esqueleto e mantém o rótulo. Clique em Atualizar.",example:r(`metric-link-e-carregando`,{"link-e-carregando.tsx":s},`wide`)}],examples:[{title:`Painel de vendas`,text:"Cada métrica num cartão (a borda e o espaço no `className`), numa grade de colunas de ao menos 13rem: cabem quantas a largura deixar, sem breakpoint. A receita em moeda tem a variação em porcentagem, num `format` próprio. Valor longo quebra só no espaço, e o número que nem assim cabe corta e abre inteiro na dica.",example:r(`metric-painel-de-vendas`,{"painel-de-vendas.tsx":c},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:"Leva ao link da métrica, quando há `href`."}],notes:["A métrica é uma lista de definição (`dl`): o rótulo é o termo e o valor, a definição.",`A variação é lida em palavras (aumento de 12%, queda de R$ 1,25, sem variação), não só pela cor.`,`O carregando anuncia Carregando com o nome da métrica.`,"O `label` aceita um nó (selo, ênfase): passe `textValue` com o texto, que dá o nome do link e do carregando.",`Valor ausente aparece como — e é lido como sem valor.`]},related:[`DataTable`],whenToUse:`Use para o resumo de uma área: pedidos no período, receita, tempo médio de atendimento.

- Para série no tempo, use um gráfico.
- Para número dentro de uma tabela, use a coluna \`number\` da **DataTable**.`});export{m as default};