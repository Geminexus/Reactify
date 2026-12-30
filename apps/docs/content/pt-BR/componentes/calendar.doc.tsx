import { Calendar, calendarParts, type CalendarProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import agendaDados from "../../../examples/calendar/agenda.ts?raw";
import agenda from "../../../examples/calendar/agenda.example.tsx?raw";
import indisponiveis from "../../../examples/calendar/indisponiveis.example.tsx?raw";
import periodo from "../../../examples/calendar/periodo.example.tsx?raw";
import soExibir from "../../../examples/calendar/so-exibir.example.tsx?raw";
import umDia from "../../../examples/calendar/um-dia.example.tsx?raw";
import variosDias from "../../../examples/calendar/varios-dias.example.tsx?raw";

// A data fixa da página: a miniatura e o Uso não dependem do relógio.
const hoje = new Date(2026, 11, 15);
const marcados = new Set([3, 9, 18, 22]);

// O calendário do Uso, com o nome e o "hoje" fixos.
function CalendarioDoUso(props: CalendarProps) {
  return <Calendar label="Data da entrega" today={hoje} {...props} />;
}

export default defineComponentDoc({
  name: "Calendar",
  slug: "calendar",
  category: "dados",
  summary:
    "Calendário solto na página: escolher um dia, vários ou um intervalo, e a agenda do mês com a marca dos dias que têm algo.",
  thumbnail: (
    <Calendar
      label="Entregas do mês"
      today={hoje}
      defaultValue={new Date(2026, 11, 18)}
      getDayMarker={(data) =>
        data.getMonth() === 11 && marcados.has(data.getDate()) ? { label: "entregas" } : undefined
      }
    />
  ),
  thumbnailScale: 0.7,
  usage: {
    component: CalendarioDoUso,
    codeProps: { label: '"Data da entrega"' },
    controls: [
      { prop: "selection", kind: "segment", options: ["single", "multiple", "range", "none"] },
      { prop: "size", kind: "segment", options: ["md", "lg"] },
      { prop: "fullWidth", kind: "switch" },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["Calendar"],
  anatomy: {
    parts: calendarParts,
    labels: {
      grid: "Calendário (navegação e meses)",
      day: "Célula do dia",
      marker: "Marca do dia",
    },
    render: (classNames) => (
      <Calendar
        label="Entregas do mês"
        today={hoje}
        classNames={classNames}
        defaultValue={new Date(2026, 11, 18)}
        getDayMarker={(data) =>
          data.getMonth() === 11 && marcados.has(data.getDate()) ? { label: "entregas" } : undefined
        }
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Um dia",
        text: "O caso comum é uma linha: `value` e `onValueChange`, ou `defaultValue` sem estado no app. Clicar no dia escolhido o desmarca (`null`); `required` não deixa. O rótulo do mês abre a grade de meses, e o ano no topo dela, a de anos. Dê um `label`: é o nome do calendário para o leitor de tela.",
        example: exampleRef("calendar-um-dia", { "um-dia.tsx": umDia, "agenda.ts": agendaDados }),
      },
      {
        title: "Intervalo e dois meses",
        text: '`selection="range"` guarda o intervalo em `range`: o primeiro clique marca uma ponta, o segundo fecha, e as pontas chegam em ordem. `numberOfMonths` mostra mais de um mês: lado a lado quando cabem no contêiner e, quando não cabem (o celular, uma coluna estreita), um abaixo do outro. Mude a largura do quadro.',
        example: exampleRef(
          "calendar-periodo",
          { "periodo.tsx": periodo, "agenda.ts": agendaDados },
          "wide",
        ),
      },
      {
        title: "Dias indisponíveis",
        text: "`min` e `max` limitam os dias e param a navegação neles. `isDateDisabled` tira dias do meio: devolva `true` ou o motivo em texto, que entra no nome do dia para o leitor de tela. No `range`, o intervalo não atravessa um dia indisponível: o segundo clique recomeça dali.",
        example: exampleRef("calendar-indisponiveis", {
          "indisponiveis.tsx": indisponiveis,
          "agenda.ts": agendaDados,
        }),
      },
      {
        title: "Vários dias",
        text: '`selection="multiple"` guarda a lista em `values`: cada clique liga ou desliga um dia. Cada modo tem o próprio par de props (`value`, `values`, `range`); o par de outro modo gera um aviso em desenvolvimento.',
        example: exampleRef("calendar-varios-dias", {
          "varios-dias.tsx": variosDias,
          "agenda.ts": agendaDados,
        }),
      },
      {
        title: "Só exibir e somente leitura",
        text: '`selection="none"` só mostra o mês, com as marcas. `readonly` mostra a seleção sem deixar mudar (os dias seguem navegáveis pelo teclado), e `disabled` apaga os dias e a navegação. `showOutsideDays={false}` esconde os dias dos meses vizinhos.',
        example: exampleRef("calendar-so-exibir", {
          "so-exibir.tsx": soExibir,
          "agenda.ts": agendaDados,
        }),
      },
    ],
    examples: [
      {
        title: "Agenda do mês",
        text: '`getDayMarker` marca os dias que têm algo: um ponto no tom do kit e, no `size="lg"`, a contagem ao lado. O `label` da marca ("3 entregas") entra no nome do dia. A lista do dia escolhido é do app, ao lado a partir de 768px e abaixo no celular (um `SplitLayout`). `onMonthChange` é a hora de buscar o mês novo; com `loading`, a grade fica e o lugar de cada marca pulsa. Troque de mês ou busque de novo.',
        example: exampleRef(
          "calendar-agenda",
          { "agenda.tsx": agenda, "agenda.ts": agendaDados },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action: "Passa pelas setas, pelo rótulo do mês e entra na grade num dia só.",
      },
      { keys: ["←", "→"], action: "Dia anterior e próximo dia." },
      { keys: ["↑", "↓"], action: "Mesma coluna, semana anterior e próxima semana." },
      { keys: ["Home", "End"], action: "Começo e fim da semana." },
      { keys: ["PageUp", "PageDown"], action: "Mês anterior e próximo mês; com Shift, o ano." },
      { keys: ["Enter", "Espaço"], action: "Escolhe o dia em foco." },
    ],
    notes: [
      "A raiz é um grupo com o nome do `label`; cada dia é um botão cujo nome traz a data por extenso, “hoje” e “selecionado” no idioma do `KitProvider`.",
      "A marca do dia é só o desenho: quem diz o que o dia tem é o `label` dela, somado ao nome do dia. Sem `label`, o kit avisa em desenvolvimento. A cor do ponto nunca é a única pista.",
      "O motivo do dia indisponível (texto devolvido por `isDateDisabled`) também entra no nome do dia.",
      "Com `loading`, a raiz fica `aria-busy` e um texto fora da tela diz “Carregando”.",
      "No toque, cada dia tem 44px. A troca de mês é anunciada pelo rótulo do mês.",
    ],
  },
  related: ["Timeline", "List", "FormBuilder"],
  whenToUse:
    "Use quando o calendário é o conteúdo da tela: agendar uma entrega, escolher o período de um relatório, ver os dias do mês que têm algo.\n\n- Num formulário, use o campo de data (**DateField**), que digita com máscara e abre o calendário num popover.\n- Para uma sequência de acontecimentos sem a grade do mês, use a **Timeline**.\n- Fora desta peça, de propósito: grade de semana ou de dia com horários, arrastar evento e evento de vários dias desenhado como barra.",
});
