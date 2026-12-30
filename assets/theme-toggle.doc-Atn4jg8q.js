import{t as e}from"./app-bar-B0tj6JLN.js";import{t}from"./theme-toggle-wc55dJAv.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{n as i,t as a}from"./tela-Dtu2osPj.js";import{Nn as o}from"./base-ui-DhyQ_J3G.js";var s=`import { ThemeToggle } from "@geminexus/reactify";

const variants = ["text", "outlined", "tonal", "flat"] as const;

export default function Styles() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-4 p-6">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <ThemeToggle
            variant={variant}
            color={variant === "flat" ? "primary" : "neutral"}
            aria-label={\`Trocar o tema (\${variant})\`}
          />
          <code className="font-mono text-meta text-muted-foreground">{variant}</code>
        </div>
      ))}
    </div>
  );
}
`,c=`import { ThemeToggle, useTheme } from "@geminexus/reactify";

const themeNames = { light: "claro", dark: "escuro", system: "o do aparelho" } as const;

export default function Modes() {
  // \`theme\` é a escolha; \`resolvedTheme\`, o tema que está na tela.
  const { theme, resolvedTheme } = useTheme();
  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-5">
        <div className="flex items-center gap-3">
          <ThemeToggle variant="outlined" />
          <div className="flex flex-col">
            <code className="font-mono text-meta">mode="toggle"</code>
            <span className="text-meta text-muted-foreground">Claro e escuro</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle mode="cycle" variant="outlined" />
          <div className="flex flex-col">
            <code className="font-mono text-meta">mode="cycle"</code>
            <span className="text-meta text-muted-foreground">Claro, escuro e o do aparelho</span>
          </div>
        </div>
      </div>
      <p className="text-ui text-muted-foreground" role="status">
        Escolha: {themeNames[theme]}. Na tela: {themeNames[resolvedTheme]}.
      </p>
    </div>
  );
}
`,l=`import { AppBar, Button, ThemeToggle } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";

import { Brand, OrdersPanel } from "./tela";

export default function ThemeToggleInAppBar() {
  return (
    <div className="h-full bg-background">
      <AppBar
        brand={<Brand />}
        title="Pedidos"
        actions={
          <>
            {/* Só o ícone, antes da ação principal: o tema não disputa com ela. */}
            <ThemeToggle />
            <Button
              variant="flat"
              color="primary"
              size={{ mobile: "icon" }}
              aria-label="Novo pedido"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
          </>
        }
      />
      <OrdersPanel />
    </div>
  );
}
`,u=`import { ButtonToggle, Card, useTheme, type KitTheme } from "@geminexus/reactify";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import type { ReactNode } from "react";

const options: { value: KitTheme; label: string; icon: ReactNode }[] = [
  { value: "light", label: "Claro", icon: <SunIcon aria-hidden /> },
  { value: "dark", label: "Escuro", icon: <MoonIcon aria-hidden /> },
  { value: "system", label: "Do aparelho", icon: <MonitorIcon aria-hidden /> },
];

export default function AppearanceSetting() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="p-6">
      <Card
        title="Aparência"
        subtitle="Vale neste navegador. Em “Do aparelho”, o app acompanha o sistema."
        className="w-full max-w-md"
      >
        {/* #region seletor */}
        <ButtonToggle
          label="Tema do app"
          items={options}
          value={[theme]}
          mandatory
          // O \`setTheme\` aceita a mesma transição do \`ThemeToggle\`.
          onValueChange={([value]) => {
            const next = options.find((option) => option.value === value);
            if (next) setTheme(next.value, { transition: "fade" });
          }}
        />
        {/* #endregion */}
      </Card>
    </div>
  );
}
`,d=`import { Card, Chip, useFormat } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

const orders = [
  { id: "4827", customer: "Mercado Bom Preço", total: 1289.5, status: "Em transporte" },
  { id: "4821", customer: "Livraria do Bairro", total: 342.8, status: "Separado" },
  { id: "4809", customer: "Empório Vida Plena", total: 2075.4, status: "Entregue" },
] as const;

const statusColors = {
  "Em transporte": "progress",
  Separado: "warning",
  Entregue: "success",
} as const;

/** A marca da loja, para a barra. */
export function Brand() {
  return (
    <>
      <StoreIcon aria-hidden className="size-5 text-primary" />
      Loja Aurora
    </>
  );
}

/** Um pedaço de tela com cor, texto e selo, para a troca de tema aparecer. */
export function OrdersPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4 p-4">
      {orders.map((order) => (
        <Card key={order.id} title={\`Pedido #\${order.id}\`} subtitle={order.customer}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-ui font-medium tabular-nums">
              {formatNumber("currency", order.total)}
            </span>
            <Chip variant="tonal" color={statusColors[order.status]} density="compact">
              {order.status}
            </Chip>
          </div>
        </Card>
      ))}
    </div>
  );
}
`,f=`import { ThemeToggle } from "@geminexus/reactify";

import { OrdersPanel } from "./tela";

const transitions = [
  { value: "fade", text: "A tela nova aparece por cima" },
  { value: "circle", text: "Abre em círculo a partir do botão" },
  { value: "none", text: "Troca na hora" },
] as const;

export default function Transitions() {
  return (
    <div className="bg-background">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-5 p-6 pb-2">
        {transitions.map((transition) => (
          <div key={transition.value} className="flex items-center gap-3">
            <ThemeToggle
              transition={transition.value}
              variant="outlined"
              aria-label={\`Trocar o tema com a transição \${transition.value}\`}
            />
            <div className="flex flex-col">
              <code className="font-mono text-meta">{transition.value}</code>
              <span className="text-meta text-muted-foreground">{transition.text}</span>
            </div>
          </div>
        ))}
      </div>
      <OrdersPanel />
    </div>
  );
}
`,p=o();function m(n){return(0,p.jsxs)(`div`,{className:`h-full bg-background`,children:[(0,p.jsx)(e,{brand:(0,p.jsx)(a,{}),title:`Pedidos`,actions:(0,p.jsx)(t,{...n})}),(0,p.jsx)(i,{})]})}var h=r({name:`ThemeToggle`,slug:`theme-toggle`,category:`contencao`,summary:`Botão que troca o tema do app entre claro e escuro (ou segue o aparelho) e grava a escolha. A página troca com um fade ou abrindo em círculo a partir do botão.`,thumbnail:(0,p.jsx)(`div`,{className:`w-80 overflow-hidden rounded-lg border border-border bg-background pb-6`,children:(0,p.jsx)(e,{brand:(0,p.jsx)(a,{}),actions:(0,p.jsx)(t,{variant:`outlined`})})}),thumbnailScale:.7,usage:{component:m,layout:`app`,controls:[{prop:`mode`,kind:`segment`,options:[`toggle`,`cycle`]},{prop:`transition`,kind:`segment`,options:[`fade`,`circle`,`none`]},{prop:`variant`,kind:`segment`,options:[`text`,`outlined`,`tonal`],initial:`text`,initialIsDefault:!0}]},api:[`ThemeToggle`],guide:{props:[{title:`Alternar ou passar pelos três`,text:'`mode` é `"toggle"`, `"cycle"` (padrão `"toggle"`). `toggle` alterna claro e escuro a partir do tema que está na tela. `cycle` passa por claro, escuro e o tema do aparelho, e o ícone mostra a escolha em vigor. O nome acessível diz o que o próximo clique faz.',example:n(`theme-toggle-modos`,{"modos.tsx":c},{layout:`app`,height:`content`})},{title:`Como a página troca`,text:'`transition` é `"none"`, `"fade"`, `"circle"` (padrão `"fade"`). Em `circle`, o tema novo abre em círculo a partir do centro do botão. A troca usa as View Transitions do navegador: sem suporte, ou com o movimento reduzido ligado no sistema, o tema troca na hora.',example:n(`theme-toggle-transicoes`,{"transicoes.tsx":f,"tela.tsx":d},{layout:`app`,height:`content`})},{title:`Estilo do Button`,text:"A peça é um `Button` só ícone: aceita `variant`, `color`, `rounded`, `className` e as outras props de estilo dele. Sem `variant`, o botão é `text`.",example:n(`theme-toggle-estilos`,{"estilos.tsx":s},{layout:`app`,height:`content`})}],examples:[{title:`Na barra do app`,text:"O lugar comum: entre as ações da `AppBar`, antes da ação principal. A escolha fica gravada no navegador e volta na próxima visita.",example:n(`theme-toggle-na-barra`,{"na-barra.tsx":l,"tela.tsx":d},{layout:`app`,height:`content`})},{title:`Outro desenho: seletor nas configurações`,text:"Para um seletor com as três opções à vista, ou um item de menu, use o `useTheme`: `theme` é a escolha e `setTheme(tema, { transition, origin })` troca com a mesma transição do botão (`origin` é o ponto de onde o círculo abre).",example:n(`theme-toggle-seletor-de-aparencia`,{"seletor-de-aparencia.tsx":u},{layout:`app`,height:`content`})}]},a11y:{keys:[{keys:[`Enter`,`Espaço`],action:`Troca o tema.`}],notes:["É um botão só ícone cujo nome é a ação do próximo clique (“Mudar para o tema escuro”), no idioma do `KitProvider`; `aria-label` troca o texto.",`Com o movimento reduzido ligado no sistema, a troca é direta, sem fade nem círculo.`,`No servidor e antes de hidratar, o botão desenha o tema claro; a escolha gravada entra no navegador.`,`Os dois temas do kit passam AA: a troca não muda a leitura, só a preferência de quem usa.`]},agent:{usage:`<ThemeToggle />`},related:[`KitProvider`,`AppBar`,`Button`],whenToUse:`Use para dar a troca de tema em um clique: na barra do app, no rodapé de uma landing page, no menu da conta.

- Para um seletor com as três opções à vista (claro, escuro, do aparelho), monte com o \`useTheme\` e o **ButtonToggle**.
- Para um trecho da tela em outro tema, sem trocar o app, use o \`ThemeScope\`.
- Pede o **KitProvider** num ancestral: é ele que guarda e grava o tema.`});export{h as default};