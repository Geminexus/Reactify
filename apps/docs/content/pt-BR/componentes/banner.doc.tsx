import { Banner, bannerParts } from "@geminexus/reactify";
import { MegaphoneIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import anuncio from "../../../examples/banner/anuncio.example.tsx?raw";
import dispensavel from "../../../examples/banner/dispensavel.example.tsx?raw";
import noApp from "../../../examples/banner/no-app.example.tsx?raw";
import textoLongo from "../../../examples/banner/texto-longo.example.tsx?raw";
import tons from "../../../examples/banner/tons.example.tsx?raw";

export default defineComponentDoc({
  name: "Banner",
  slug: "banner",
  category: "feedback",
  summary:
    "Faixa de anúncio de borda a borda: a novidade no topo da página de apresentação ou o aviso de sistema no topo do app.",
  thumbnail: (
    <div className="flex w-96 flex-col gap-2">
      <Banner urgent={false}>Lançamos o painel de entregas.</Banner>
      <Banner color="warning" variant="tonal" closable>
        O plano vence em 3 dias.
      </Banner>
    </div>
  ),
  thumbnailScale: 0.6,
  usage: {
    component: Banner,
    children: "Frete grátis em pedidos acima de R$ 200 até domingo.",
    controls: [
      {
        prop: "color",
        kind: "segment",
        options: ["primary", "neutral", "success", "warning", "danger"],
      },
      { prop: "variant", kind: "segment", options: ["flat", "tonal"] },
      { prop: "align", kind: "segment", options: ["center", "start"] },
      { prop: "closable", kind: "switch" },
    ],
  },
  api: ["Banner"],
  anatomy: {
    parts: bannerParts,
    labels: {
      content: "Linha de dentro",
      icon: "Ícone",
      text: "Texto",
      action: "Ação",
      close: "Dispensar (X)",
    },
    render: (classNames) => (
      <Banner
        color="warning"
        variant="tonal"
        closable
        urgent={false}
        classNames={classNames}
        prependIcon={<MegaphoneIcon aria-hidden />}
        action={{ label: "Renovar", onSelect: () => {} }}
      >
        O plano vence em 3 dias.
      </Banner>
    ),
  },
  guide: {
    props: [
      {
        title: "Anúncio com link",
        text: "O caso comum é uma linha: o texto como filho, com o link dentro dele. O link herda a cor da faixa e ganha o sublinhado. O padrão é `flat` na cor `primary`, centrado; `prependIcon` põe um ícone antes do texto.",
        example: exampleRef("banner-anuncio", { "anuncio.tsx": anuncio }, "wide"),
      },
      {
        title: "Cor e superfície",
        text: "`color` aceita os tons do kit ou uma cor CSS (com cor livre, o contraste fica com quem passa a cor). `variant` é a superfície: `flat` (padrão), o fundo sólido do anúncio, ou `tonal`, o fundo suave com um fio embaixo, que pesa menos dentro do app. Troque a superfície acima dos tons.",
        example: exampleRef("banner-tons", { "tons.tsx": tons }, "wide"),
      },
      {
        title: "Dispensável e lembrada",
        text: "Com `closable`, aparece o X, e a faixa fecha sem estado no app (`open` e `onOpenChange` controlam, se preciso). Ao fechar, ela recolhe a altura na duração rápida, e o que vem abaixo sobe junto. `storageKey` grava no `localStorage` que a pessoa fechou: a faixa não volta nas visitas seguintes, até a chave mudar. Em página renderizada no servidor, a faixa já fechada aparece até o navegador assumir a página; para não aparecer, controle o `open` a partir de um cookie.",
        example: exampleRef("banner-dispensavel", { "dispensavel.tsx": dispensavel }, "wide"),
      },
      {
        title: "Ação, alinhamento e texto longo",
        text: '`action` é uma `ActionConfig` sem `id`: um botão pequeno na cor da faixa, que vira link com `href` e fica em andamento sozinho com `onSelect` assíncrono. `align="start"` encosta o conteúdo no início, melhor para texto longo. Abaixo de 640px o texto quebra em linhas e a ação desce; nada é cortado. Abra o quadro no celular.',
        example: exampleRef("banner-texto-longo", { "texto-longo.tsx": textoLongo }, "wide"),
      },
    ],
    examples: [
      {
        title: "Aviso de sistema no AppShell",
        text: "No `banner` do `AppShell`, a faixa fica sob a barra, presa com ela. O plano vencendo é `tonal` com a ação que resolve; a queda de conexão é `danger`, anunciada na hora. Troque o aviso no topo do exemplo.",
        example: exampleRef("banner-no-app", { "no-app.tsx": noApp }, "app"),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa pelos links do texto, pela ação e pelo X, na ordem." },
      { keys: ["Enter", "Espaço"], action: "No X, fecha a faixa." },
    ],
    notes: [
      'A faixa é anunciada com calma (`role="status"`); com `urgent` ou `color="danger"`, na hora (`role="alert"`). `urgent={false}` desliga o alerta numa faixa de erro que não interrompe.',
      "A cor nunca é a única pista: escreva o texto de modo que o sentido não dependa dela, e use o `prependIcon`.",
      "O nome do X sai das mensagens do kit (“Dispensar aviso”) ou de `dismissLabel`.",
      "O `sticky` prende a faixa no topo e soma a área segura do aparelho; as bordas laterais sempre respeitam a área segura.",
    ],
  },
  related: ["Alert", "AppShell", "Hero"],
  whenToUse:
    "Use para um recado que vale para a página ou o app inteiro: uma novidade, uma promoção, uma manutenção marcada, o plano vencendo, a queda de conexão.\n\n- Para o aviso dentro do conteúdo (um bloqueio numa tela, um erro de um cadastro), use o **Alert**.\n- Para confirmar uma ação que acabou de acontecer, use o `toast()`.\n- Uma faixa por vez: duas empilhadas disputam a atenção.",
});
