import { AppBar, ThemeToggle, type ThemeToggleProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import estilos from "../../../examples/theme-toggle/estilos.example.tsx?raw";
import modos from "../../../examples/theme-toggle/modos.example.tsx?raw";
import naBarra from "../../../examples/theme-toggle/na-barra.example.tsx?raw";
import seletorDeAparencia from "../../../examples/theme-toggle/seletor-de-aparencia.example.tsx?raw";
import { Brand, OrdersPanel } from "../../../examples/theme-toggle/tela";
import tela from "../../../examples/theme-toggle/tela.tsx?raw";
import transicoes from "../../../examples/theme-toggle/transicoes.example.tsx?raw";

// O Uso desenha o botão na barra de um app, sobre um pedaço de tela: a troca
// de tema só se vê com conteúdo em volta.
function BarraComTema(props: ThemeToggleProps) {
  return (
    <div className="h-full bg-background">
      <AppBar brand={<Brand />} title="Pedidos" actions={<ThemeToggle {...props} />} />
      <OrdersPanel />
    </div>
  );
}

export default defineComponentDoc({
  name: "ThemeToggle",
  slug: "theme-toggle",
  category: "contencao",
  summary:
    "Botão que troca o tema do app entre claro e escuro (ou segue o aparelho) e grava a escolha. A página troca com um fade ou abrindo em círculo a partir do botão.",
  thumbnail: (
    <div className="w-80 overflow-hidden rounded-lg border border-border bg-background pb-6">
      <AppBar brand={<Brand />} actions={<ThemeToggle variant="outlined" />} />
    </div>
  ),
  thumbnailScale: 0.7,
  usage: {
    component: BarraComTema,
    layout: "app",
    controls: [
      { prop: "mode", kind: "segment", options: ["toggle", "cycle"] },
      { prop: "transition", kind: "segment", options: ["fade", "circle", "none"] },
      {
        prop: "variant",
        kind: "segment",
        options: ["text", "outlined", "tonal"],
        initial: "text",
        initialIsDefault: true,
      },
    ],
  },
  api: ["ThemeToggle"],
  guide: {
    props: [
      {
        title: "Alternar ou passar pelos três",
        text: '`mode` é <ApiValues of="ThemeToggle.mode" /> (padrão <ApiDefault of="ThemeToggle.mode" />). `toggle` alterna claro e escuro a partir do tema que está na tela. `cycle` passa por claro, escuro e o tema do aparelho, e o ícone mostra a escolha em vigor. O nome acessível diz o que o próximo clique faz.',
        example: exampleRef(
          "theme-toggle-modos",
          { "modos.tsx": modos },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Como a página troca",
        text: '`transition` é <ApiValues of="ThemeToggle.transition" /> (padrão <ApiDefault of="ThemeToggle.transition" />). Em `circle`, o tema novo abre em círculo a partir do centro do botão. A troca usa as View Transitions do navegador: sem suporte, ou com o movimento reduzido ligado no sistema, o tema troca na hora.',
        example: exampleRef(
          "theme-toggle-transicoes",
          { "transicoes.tsx": transicoes, "tela.tsx": tela },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Estilo do Button",
        text: "A peça é um `Button` só ícone: aceita `variant`, `color`, `rounded`, `className` e as outras props de estilo dele. Sem `variant`, o botão é `text`.",
        example: exampleRef(
          "theme-toggle-estilos",
          { "estilos.tsx": estilos },
          { layout: "app", height: "content" },
        ),
      },
    ],
    examples: [
      {
        title: "Na barra do app",
        text: "O lugar comum: entre as ações da `AppBar`, antes da ação principal. A escolha fica gravada no navegador e volta na próxima visita.",
        example: exampleRef(
          "theme-toggle-na-barra",
          { "na-barra.tsx": naBarra, "tela.tsx": tela },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Outro desenho: seletor nas configurações",
        text: "Para um seletor com as três opções à vista, ou um item de menu, use o `useTheme`: `theme` é a escolha e `setTheme(tema, { transition, origin })` troca com a mesma transição do botão (`origin` é o ponto de onde o círculo abre).",
        example: exampleRef(
          "theme-toggle-seletor-de-aparencia",
          { "seletor-de-aparencia.tsx": seletorDeAparencia },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Enter", "Espaço"], action: "Troca o tema." }],
    notes: [
      "É um botão só ícone cujo nome é a ação do próximo clique (“Mudar para o tema escuro”), no idioma do `KitProvider`; `aria-label` troca o texto.",
      "Com o movimento reduzido ligado no sistema, a troca é direta, sem fade nem círculo.",
      "No servidor e antes de hidratar, o botão desenha o tema claro; a escolha gravada entra no navegador.",
      "Os dois temas do kit passam AA: a troca não muda a leitura, só a preferência de quem usa.",
    ],
  },
  agent: {
    usage: "<ThemeToggle />",
  },
  related: ["KitProvider", "AppBar", "Button"],
  whenToUse:
    "Use para dar a troca de tema em um clique: na barra do app, no rodapé de uma landing page, no menu da conta.\n\n- Para um seletor com as três opções à vista (claro, escuro, do aparelho), monte com o `useTheme` e o **ButtonToggle**.\n- Para um trecho da tela em outro tema, sem trocar o app, use o `ThemeScope`.\n- Pede o **KitProvider** num ancestral: é ele que guarda e grava o tema.",
});
