import {
  DateField,
  DateTimeField,
  TimeField,
  type FieldVariant,
  type KitDensity,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import agendamento from "../../../examples/campos-de-data/agendamento.example.tsx?raw";
import entrega from "../../../examples/campos-de-data/entrega.example.tsx?raw";
import entregaFormulario from "../../../examples/campos-de-data/entrega-formulario.example.tsx?raw";
import estados from "../../../examples/campos-de-data/estados.example.tsx?raw";
import feriados from "../../../examples/campos-de-data/feriados.example.tsx?raw";
import horarioDaEntrega from "../../../examples/campos-de-data/horario-da-entrega.example.tsx?raw";
import horarioDaEntregaFormulario from "../../../examples/campos-de-data/horario-da-entrega-formulario.example.tsx?raw";
import janelaDeAtendimento from "../../../examples/campos-de-data/janela-de-atendimento.example.tsx?raw";
import periodo from "../../../examples/campos-de-data/periodo.example.tsx?raw";
import periodoComAtalhos from "../../../examples/campos-de-data/periodo-com-atalhos.example.tsx?raw";
import relogioESegundos from "../../../examples/campos-de-data/relogio-e-segundos.example.tsx?raw";
import retirada from "../../../examples/campos-de-data/retirada.example.tsx?raw";
import retiradaFormulario from "../../../examples/campos-de-data/retirada-formulario.example.tsx?raw";
import vencimento from "../../../examples/campos-de-data/vencimento.example.tsx?raw";

const deliveryDate = new Date(2026, 11, 15);

// O Uso desenha a data de entrega; o código traz as props fixas e as dos controles.
function DeliveryDate(props: {
  variant?: FieldVariant;
  density?: KitDensity;
  clearable?: boolean;
  required?: boolean;
  readonly?: boolean;
  disabled?: boolean;
}) {
  return (
    <DateField
      {...props}
      className="w-64 max-w-full"
      label="Data de entrega"
      defaultValue={deliveryDate}
    />
  );
}

export default defineComponentDoc({
  name: "DateField",
  title: "Campos de data e hora",
  slug: "campos-de-data",
  category: "formulario",
  summary:
    'Uma data, um intervalo, uma hora do dia ou data e hora juntas, digitados na máscara do `locale` ou escolhidos no calendário e na lista de horários, com limites, dias bloqueados, feriados e atalhos de período. Servem soltos ou no `FormBuilder`, pelo `type: "date"`, `"time"` e `"datetime"`.',
  thumbnail: <DateField className="w-64" label="Data de entrega" defaultValue={deliveryDate} />,
  thumbnailScale: 0.75,
  usage: {
    component: DeliveryDate,
    codeProps: {
      label: '"Data de entrega"',
      defaultValue: "new Date(2026, 11, 15)",
    },
    controls: [
      { prop: "variant", kind: "segment", options: ["outlined", "filled", "underlined"] },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      { prop: "clearable", kind: "switch" },
      { prop: "required", kind: "switch" },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["DateField", "TimeField", "DateTimeField"],
  members: [
    {
      name: "TimeField",
      text: 'Hora do dia, digitada com máscara ou escolhida na lista de horários. O valor é o texto `"HH:mm"` em 24 horas, o que a API e o `z.iso.time()` esperam; o que a pessoa vê segue o relógio do `locale`. Digite “0915” ou abra a lista.',
      example: exampleRef("campos-de-data-horario-da-entrega", {
        "convencional.tsx": horarioDaEntrega,
        "schema.tsx": horarioDaEntregaFormulario,
      }),
      thumbnail: <TimeField className="w-56" label="Horário da entrega" defaultValue="14:30" />,
      thumbnailScale: 0.75,
    },
    {
      name: "DateTimeField",
      text: 'Data e hora num valor só, um `Date`: digitadas na máscara do `locale` (“dd/mm/aaaa hh:mm”) ou escolhidas no painel, com o calendário e a lista de horários do dia lado a lado (um abaixo do outro abaixo de `sm`, 640px de tela). Com `valueFormat="iso"`, o valor é o texto local `yyyy-MM-ddTHH:mm`, sem fuso. Digite “151220260915” ou abra o painel.',
      example: exampleRef("campos-de-data-retirada", {
        "convencional.tsx": retirada,
        "schema.tsx": retiradaFormulario,
      }),
      thumbnail: (
        <DateTimeField
          className="w-64"
          label="Retirada na loja"
          defaultValue={new Date(2026, 11, 15, 14, 30)}
        />
      ),
      thumbnailScale: 0.75,
    },
  ],
  guide: {
    props: [
      {
        title: "Solto ou no formulário",
        text: 'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange`, que recebe o `Date` (e `undefined` ao limpar); no `FormBuilder`, uma entrada `type: "date"`, validada pelo `z.date()`. Digite a data ou abra o calendário.',
        example: exampleRef("campos-de-data-entrega", {
          "convencional.tsx": entrega,
          "schema.tsx": entregaFormulario,
        }),
      },
      {
        title: "Limites e dias bloqueados",
        text: "`min` e `max` param a navegação do calendário; `isDateDisabled` bloqueia dias (aqui, o fim de semana). O dia fora da regra fica desabilitado no calendário e, digitado, mostra o erro.",
        example: exampleRef("campos-de-data-agendamento", { "agendamento.tsx": agendamento }),
      },
      {
        title: "Intervalo",
        text: "Com `range`, o valor vira `{ from, to }`: o primeiro clique marca uma ponta e o segundo fecha o intervalo e o calendário. O intervalo se escolhe só no calendário.",
        example: exampleRef("campos-de-data-periodo", { "periodo.tsx": periodo }),
      },
      {
        title: "Atalhos de período",
        text: "No intervalo, `presets` põe atalhos ao lado do calendário (acima dele, numa fila que rola de lado, abaixo de `sm`): `true` traz os do kit (Hoje, Últimos 7 dias, Últimos 30 dias, Este mês, Mês passado, Este ano); uma lista `{ id, label, range(hoje) }` traz os do app. O atalho do valor fica marcado, e o que sai de `min` e `max` ou atravessa um dia bloqueado fica desabilitado. O período é contado do dia em que o calendário abre; o `dateRangePreset(id, hoje)` faz a mesma conta fora do campo (no servidor, num filtro), com o hoje como argumento.",
        example: exampleRef("campos-de-data-periodo-com-atalhos", {
          "periodo-com-atalhos.tsx": periodoComAtalhos,
        }),
      },
      {
        title: "Feriados",
        text: "`holidays` marca o dia, com o nome no tooltip e no nome acessível. Não bloqueia: para isso, `isDateDisabled`.",
        example: exampleRef("campos-de-data-feriados", { "feriados.tsx": feriados }),
      },
      {
        title: "Data em texto",
        text: 'Com `valueFormat="iso"`, o valor é o texto `yyyy-MM-dd`, o que a API e o `z.iso.date()` esperam, sem passar por UTC. Limpe o campo: o valor vira `undefined`.',
        example: exampleRef("campos-de-data-vencimento", { "vencimento.tsx": vencimento }),
      },
      {
        title: "Hora: faixa, passo e teclado",
        text: "`min` e `max` limitam o horário: a lista só traz o que cabe na faixa e o digitado fora dela mostra o limite. `step` é de quantos em quantos minutos a lista anda (30 por padrão); a digitação aceita qualquer minuto. ↑ e ↓ somam e tiram um da parte sob o cursor, e ao sair o campo completa o óbvio (“9” vira 09:00). Aqui, cada ponta limita a outra.",
        example: exampleRef("campos-de-data-janela-de-atendimento", {
          "janela-de-atendimento.tsx": janelaDeAtendimento,
        }),
      },
      {
        title: "Hora: relógio de 12 horas e segundos",
        text: 'Sem `hourCycle`, o relógio é o do `locale` do `KitProvider`: 24 horas em pt-BR, “02:30 PM” em en-US. `hourCycle={12}` ou `{24}` fixa um deles. Muda só o que a pessoa vê e digita: o valor é sempre em 24 horas. `seconds` soma a terceira parte (`"HH:mm:ss"`) e `step={false}` tira a lista.',
        example: exampleRef("campos-de-data-relogio-e-segundos", {
          "relogio-e-segundos.tsx": relogioESegundos,
        }),
      },
      {
        title: "Data e hora: limites, passo e digitação",
        text: "No `DateTimeField`, `min` e `max` são instantes: o dia fora deles fica desabilitado, e no dia de cada ponta a lista começa (ou para) na hora dela. `step` é de quantos em quantos minutos a lista anda; a digitação aceita qualquer minuto. Escolher o dia mantém o painel aberto, com a hora que já havia, e escolher o horário fecha. Ao sair, o campo completa o óbvio (“15/12/2026 9” vira 09:00) e mostra o motivo do texto que não serve. O relógio segue o `locale`, ou o `hourCycle`.",
        example: exampleRef("campos-de-data-retirada", {
          "convencional.tsx": retirada,
          "schema.tsx": retiradaFormulario,
        }),
      },
      {
        title: "Somente leitura, desabilitado e erro",
        text: "`readonly` deixa a data à vista e focável, sem abrir o calendário. `disabled` esmaece e tira do Tab: diga o motivo na `hint`. `error` mostra a mensagem com ícone e marca o controle como inválido.",
        example: exampleRef("campos-de-data-estados", { "estados.tsx": estados }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["←", "→"], action: "No calendário, anda um dia." },
      { keys: ["↑", "↓"], action: "No calendário, anda uma semana." },
      { keys: ["Enter"], action: "Escolhe o dia em foco e fecha o calendário." },
      { keys: ["Esc"], action: "Fecha o calendário sem trocar a data." },
      {
        keys: ["↑", "↓"],
        action: "No campo de hora, soma e tira um da parte sob o cursor (hora, minuto, período).",
      },
      {
        keys: ["Alt", "↓"],
        action: "No campo de hora e no de data e hora, abre a lista de horários ou o painel.",
      },
      {
        keys: ["↑", "↓", "←", "→"],
        action: "Nos atalhos de período, anda entre eles; Home e End vão ao primeiro e ao último.",
      },
      {
        keys: ["Home", "End"],
        action: "Na lista de horários, vai ao primeiro e ao último; as setas andam um a um.",
      },
    ],
    notes: [
      "A data digitada segue a máscara do `locale` (dd/mm/aaaa em pt-BR); o calendário é opcional.",
      "O nome acessível de cada dia traz a data por extenso e, no feriado, o nome dele.",
      "A lista de horários é um `listbox` com o nome do campo: o foco entra no horário do valor, e Enter escolhe e fecha.",
      "Os atalhos de período são um grupo com nome e uma parada de Tab; o atalho do valor diz que está marcado (`aria-pressed`) e ganha peso e ✓, não só cor.",
      "O rótulo, a ajuda e o erro se ligam ao controle; o erro entra na descrição acessível.",
    ],
  },
  related: ["FormBuilder", "TextField", "SelectField"],
  whenToUse:
    "Use para um dia (prazo, entrega, vencimento) ou um período de dias. Para a hora do dia (entrega, abertura, lembrete), o **TimeField**; para data e hora num valor só (agendamento, retirada, prazo com hora), o **DateTimeField**. Para um mês ou ano soltos, um **SelectField**.",
});
