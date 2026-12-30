import { Countdown, countdownParts, type CountdownProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import emLinha from "../../../examples/countdown/em-linha.example.tsx?raw";
import formas from "../../../examples/countdown/formas.example.tsx?raw";
import { day, hour, minute, useDeadline } from "../../../examples/countdown/prazo";
import prazo from "../../../examples/countdown/prazo.ts?raw";
import promocao from "../../../examples/countdown/promocao.example.tsx?raw";
import soOsNumeros from "../../../examples/countdown/so-os-numeros.example.tsx?raw";
import terminou from "../../../examples/countdown/terminou.example.tsx?raw";

// O Uso conta até uma data dois dias à frente de quando a página abriu.
function FimDaPromocao(props: Omit<CountdownProps, "to">) {
  const endsAt = useDeadline(2 * day + 7 * hour + 42 * minute);
  return <Countdown {...props} to={endsAt} />;
}

// Na miniatura e na anatomia não há relógio: o instante é fixo.
const fixedNow = new Date(2026, 11, 14, 9, 30).getTime();
const fixedTo = fixedNow + 2 * day + 7 * hour + 42 * minute + 18_000;

export default defineComponentDoc({
  name: "Countdown",
  slug: "countdown",
  category: "dados",
  summary:
    "Contagem regressiva até uma data: o fim da promoção, a abertura das inscrições, a validade de um código. Em caixas ou numa linha de texto.",
  thumbnail: <Countdown to={fixedTo} now={fixedNow} />,
  thumbnailScale: 0.8,
  usage: {
    component: FimDaPromocao,
    codeProps: { to: "promotion.endsAt" },
    controls: [
      { prop: "layout", kind: "segment", options: ["boxes", "inline"] },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"], initial: "md" },
      { prop: "variant", kind: "segment", options: ["tonal", "flat", "outlined", "plain"] },
      { prop: "color", kind: "segment", options: ["neutral", "primary", "warning", "danger"] },
      { prop: "length", kind: "segment", options: ["short", "long", "narrow"] },
    ],
  },
  api: ["Countdown"],
  anatomy: {
    parts: countdownParts,
    labels: {
      unit: "Unidade (a caixa)",
      value: "Número",
      label: "Nome da unidade",
      completed: "Conteúdo do fim",
    },
    render: (classNames) => (
      <Countdown to={fixedTo} now={fixedNow} units={["days", "hours"]} classNames={classNames} />
    ),
  },
  guide: {
    props: [
      {
        title: "Até uma data",
        text: "O caso comum é uma linha: `to` com a data (um `Date`, um timestamp ou um texto ISO 8601). A peça parte o tempo em dias, horas, minutos e segundos, troca o número na virada do segundo e escreve os nomes no idioma do `KitProvider`. Dentro de uma chamada, ela vai nos filhos.",
        example: exampleRef(
          "countdown-promocao",
          { "promocao.tsx": promocao, "prazo.ts": prazo },
          "wide",
        ),
      },
      {
        title: "Tamanho, superfície e cor",
        text: '`size` é <ApiValues of="Countdown.size" />. `variant` é a superfície das caixas: `tonal` (padrão), `flat`, `outlined` ou `plain`, que tira a caixa e deixa só o número e o nome. `color` aceita os tons do kit ou uma cor CSS. As caixas têm todas a largura da maior. `length` é o nome das unidades: `short` (padrão nas caixas: "dias", "horas", "min", "seg"), `long` ("minutos", "segundos") ou `narrow` ("d", "h"); com o padrão, quatro caixas `md` cabem num cartão no celular.',
        example: exampleRef("countdown-formas", { "formas.tsx": formas, "prazo.ts": prazo }),
      },
      {
        title: "Em linha e unidades",
        text: '`layout="inline"` escreve a contagem numa linha de texto, que herda a fonte e o tamanho de onde está, com os nomes mínimos ("h", "min"; `length="long"` os escreve inteiros) e sem o zero à esquerda na primeira unidade. `units` escolhe o que aparece: a maior unidade absorve o resto (sem `days`, dois dias viram 48 horas) e a menor arredonda para cima (faltando 20 segundos, ainda é 1 minuto).',
        example: exampleRef("countdown-em-linha", { "em-linha.tsx": emLinha, "prazo.ts": prazo }),
      },
      {
        title: "Quando termina",
        text: "`completed` é o que aparece no lugar da contagem quando ela chega a zero; sem ele, ela fica parada em zero. `onComplete` é chamado uma vez, na virada, com a peça na tela (se a data já tinha passado quando a tela abriu, não é chamado). Espere os dez segundos, ou conte de novo.",
        example: exampleRef("countdown-terminou", { "terminou.tsx": terminou, "prazo.ts": prazo }),
      },
    ],
    examples: [
      {
        title: "Só os números: useCountdown",
        text: "Para outro desenho (uma barra, um anel, uma frase), o `useCountdown(data, { units })` entrega `days`, `hours`, `minutes`, `seconds`, `remaining` (em milissegundos), `done` e `pending`, com o mesmo temporizador da peça. `pending` vale no servidor e antes de o navegador assumir a página: desenhe um lugar reservado.",
        example: exampleRef("countdown-so-os-numeros", {
          "so-os-numeros.tsx": soOsNumeros,
          "prazo.ts": prazo,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      'A raiz é um `role="timer"`: o leitor de tela não lê a troca de cada segundo. Ao passar pela peça, ele lê um texto calmo com as duas maiores unidades ("Faltam 2 dias e 7 horas"); os números das caixas ficam fora da leitura.',
      "Com a contagem na tela, o kit avisa os marcos pela região viva: faltando 10 minutos, 1 minuto e no fim. `announce={false}` desliga (duas contagens iguais na mesma página, por exemplo).",
      "Dê um nome à contagem com `aria-label` (“Fim da promoção”) quando o texto em volta não diz o que ela conta.",
      "No servidor e antes de o navegador assumir a página, as caixas saem com o lugar reservado e sem número: a hora do servidor não é a da pessoa, e nada pula quando o relógio chega.",
      "Os dígitos usam largura fixa (`tabular-nums`): a troca do número não mexe as caixas.",
    ],
  },
  agent: {
    extras: [
      {
        name: "useCountdown",
        text: "Os números da contagem regressiva sem a peça: `useCountdown(data, { units?, now?, onComplete? })` devolve `days`, `hours`, `minutes`, `seconds`, `remaining` (ms), `done` e `pending`. Um temporizador só, que troca na virada da menor unidade, para com a aba escondida e ao chegar a zero. No servidor e antes de hidratar, `pending` é `true` e os números valem 0.",
        usage:
          'const { days, hours, minutes, seconds, done } = useCountdown(promotion.endsAt);\nconst hoursOnly = useCountdown(code.expiresAt, { units: ["hours", "minutes"] });',
      },
    ],
  },
  related: ["RelativeTime", "CountUp", "CallToAction", "Banner"],
  whenToUse:
    "Use quando o prazo é o argumento: o fim de uma promoção, a abertura de um lote, a validade de um código de pagamento, o tempo de uma reserva.\n\n- Para dizer há quanto tempo algo aconteceu, ou um prazo sem urgência (“vence em 3 dias”), use o **RelativeTime**.\n- Para o andamento de uma tarefa, use o **Progress**.\n- Uma contagem por tela: duas disputam a atenção.",
});
