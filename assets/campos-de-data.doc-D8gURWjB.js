import{t as e}from"./date-field-BQVMaWVa.js";import{t}from"./time-field-DYj9gM3c.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import { DateField } from "@geminexus/reactify";

// A coleta vale de amanhã até 30 dias à frente, só em dia útil.
const today = new Date();
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
const lastDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export default function PickupSchedule() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data da coleta"
      min={tomorrow}
      max={lastDay}
      isDateDisabled={isWeekend}
      hint="Dias úteis, nos próximos 30 dias."
    />
  );
}
`,o=`import { DateField, toast, useFormat } from "@geminexus/reactify";

export default function DeliveryDate() {
  const { formatDate } = useFormat();
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data de entrega"
      defaultValue={new Date(2026, 11, 15)}
      clearable
      onChange={(date) => {
        toast.success(date ? \`Entrega para \${formatDate(date, "date")}\` : "Entrega sem data");
      }}
    />
  );
}
`,s=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  deliveryDate: z.date({ error: "Escolha uma data válida." }),
});

export default function DeliveryDateForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ deliveryDate: new Date(2026, 11, 15) }}
      fields={[{ name: "deliveryDate", type: "date", label: "Data de entrega", clearable: true }]}
      submitLabel="Agendar entrega"
      onSubmit={() => {
        toast.success("Entrega agendada");
      }}
    />
  );
}
`,c=`import { DateField } from "@geminexus/reactify";

export default function OrderDates() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <DateField
        label="Data do pedido"
        defaultValue={new Date(2026, 11, 2)}
        readonly
        hint="Registrada na abertura do pedido."
      />
      <DateField label="Data da entrega" disabled hint="Agende depois da separação do estoque." />
      <DateField
        label="Vencimento da fatura"
        defaultValue={new Date(2026, 10, 20)}
        required
        error="O vencimento não pode ser antes da data do pedido."
      />
    </div>
  );
}
`,l=`import { DateField, type DateHoliday } from "@geminexus/reactify";

const holidays: DateHoliday[] = [
  { date: new Date(2026, 11, 25), name: "Natal" },
  { date: new Date(2027, 0, 1), name: "Confraternização Universal" },
];

// O feriado ganha uma marca e o nome; para bloqueá-lo, use \`isDateDisabled\`.
export default function YearEndShipping() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Despacho do pedido"
      defaultValue={new Date(2026, 11, 23)}
      holidays={holidays}
      hint="Nos feriados, a transportadora não coleta."
    />
  );
}
`,u=`import { TimeField, toast } from "@geminexus/reactify";

export default function DeliveryTime() {
  return (
    <TimeField
      className="w-full max-w-xs"
      label="Horário da entrega"
      hint="Entregamos das 8h às 18h."
      // A lista anda de 15 em 15 minutos dentro da faixa; a digitação aceita qualquer minuto dela.
      min="08:00"
      max="18:00"
      step={15}
      defaultValue="14:30"
      clearable
      onChange={(time) => {
        // O valor é o texto "HH:mm" em 24 horas; limpar entrega \`undefined\`.
        toast.success(time ? \`Entrega às \${time}\` : "Entrega sem horário");
      }}
    />
  );
}
`,d=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  deliveryDate: z.date({ error: "Escolha uma data válida." }),
  // O campo guarda "HH:mm"; texto que não é hora chega como foi digitado e o schema recusa.
  deliveryTime: z.iso.time({ error: "Digite um horário válido." }),
});

export default function DeliveryScheduleForm() {
  return (
    <FormBuilder
      className="w-full max-w-md"
      schema={schema}
      defaultValues={{ deliveryDate: new Date(2026, 11, 15), deliveryTime: "14:30" }}
      fields={[
        { name: "deliveryDate", type: "date", label: "Data da entrega", colSpan: 7 },
        {
          name: "deliveryTime",
          type: "time",
          label: "Horário",
          min: "08:00",
          max: "18:00",
          step: 15,
          colSpan: 5,
        },
      ]}
      submitLabel="Agendar entrega"
      onSubmit={(values) => {
        toast.success(\`Entrega agendada para as \${values.deliveryTime}\`);
      }}
    />
  );
}
`,f=`import { Stack, TimeField } from "@geminexus/reactify";
import { useState } from "react";

export default function ServiceWindow() {
  const [opens, setOpens] = useState<string | undefined>("09:00");
  const [closes, setCloses] = useState<string | undefined>("18:00");
  return (
    <Stack direction="horizontal" gap="md" wrap className="w-full max-w-md">
      <TimeField
        className="min-w-36 flex-1"
        label="Abre às"
        value={opens}
        onChange={setOpens}
        // Uma ponta limita a outra: a loja não abre depois de fechar.
        max={closes}
        step={60}
      />
      <TimeField
        className="min-w-36 flex-1"
        label="Fecha às"
        value={closes}
        onChange={setCloses}
        min={opens}
        step={60}
      />
    </Stack>
  );
}
`,p=`import { DateField } from "@geminexus/reactify";

export default function SalesPeriod() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Período das vendas"
      range
      defaultValue={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }}
      clearable
      hint="O relatório soma os pedidos faturados no período."
    />
  );
}
`,m=`import { Stack, TimeField } from "@geminexus/reactify";
import { useState } from "react";

export default function ClockFormats() {
  const [alarm, setAlarm] = useState<string | undefined>("14:30");
  return (
    <Stack gap="md" className="w-full max-w-xs">
      {/* Sem \`hourCycle\`, o relógio segue o \`locale\` do \`KitProvider\`; aqui, 12 horas à força. */}
      <TimeField
        label="Lembrete do pedido (12 horas)"
        hourCycle={12}
        value={alarm}
        onChange={setAlarm}
        hint={\`O valor segue em 24 horas: \${alarm ?? "vazio"}\`}
      />
      {/* Com \`seconds\`, o valor vira "HH:mm:ss"; \`step={false}\` tira a lista de horários. */}
      <TimeField label="Início da gravação" seconds step={false} defaultValue="07:45:10" />
    </Stack>
  );
}
`,h=`import { useState } from "react";
import { DateField } from "@geminexus/reactify";

// O valor viaja como o texto \`yyyy-MM-dd\`, que a API guarda: sem passar por UTC.
export default function InvoiceDueDate() {
  const [dueDate, setDueDate] = useState<string | undefined>("2026-12-28");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <DateField
        label="Vencimento da fatura"
        valueFormat="iso"
        value={dueDate}
        onChange={setDueDate}
        clearable
      />
      <p className="m-0 text-meta text-muted-foreground">
        Vai à API como <code className="font-mono tabular-nums">{dueDate ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,g=i(),_=new Date(2026,11,15);function v(t){return(0,g.jsx)(e,{...t,className:`w-64 max-w-full`,label:`Data de entrega`,defaultValue:_})}var y=r({name:`DateField`,title:`Campos de data e hora`,slug:`campos-de-data`,category:`formulario`,summary:'Uma data, um intervalo ou uma hora do dia, digitados na máscara do `locale` ou escolhidos no calendário e na lista de horários, com limites, dias bloqueados e feriados. Servem soltos ou no `FormBuilder`, pelo `type: "date"` e `type: "time"`.',thumbnail:(0,g.jsx)(e,{className:`w-64`,label:`Data de entrega`,defaultValue:_}),thumbnailScale:.75,usage:{component:v,codeProps:{label:`"Data de entrega"`,defaultValue:`new Date(2026, 11, 15)`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`filled`,`underlined`]},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`clearable`,kind:`switch`},{prop:`required`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`DateField`,`TimeField`],members:[{name:`TimeField`,text:'Hora do dia, digitada com máscara ou escolhida na lista de horários. O valor é o texto `"HH:mm"` em 24 horas, o que a API e o `z.iso.time()` esperam; o que a pessoa vê segue o relógio do `locale`. Digite “0915” ou abra a lista.',example:n(`campos-de-data-horario-da-entrega`,{"convencional.tsx":u,"schema.tsx":d}),thumbnail:(0,g.jsx)(t,{className:`w-56`,label:`Horário da entrega`,defaultValue:`14:30`}),thumbnailScale:.75}],guide:{props:[{title:`Solto ou no formulário`,text:'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange`, que recebe o `Date` (e `undefined` ao limpar); no `FormBuilder`, uma entrada `type: "date"`, validada pelo `z.date()`. Digite a data ou abra o calendário.',example:n(`campos-de-data-entrega`,{"convencional.tsx":o,"schema.tsx":s})},{title:`Limites e dias bloqueados`,text:"`min` e `max` param a navegação do calendário; `isDateDisabled` bloqueia dias (aqui, o fim de semana). O dia fora da regra fica desabilitado no calendário e, digitado, mostra o erro.",example:n(`campos-de-data-agendamento`,{"agendamento.tsx":a})},{title:`Intervalo`,text:"Com `range`, o valor vira `{ from, to }`: o primeiro clique marca uma ponta e o segundo fecha o intervalo e o calendário. O intervalo se escolhe só no calendário.",example:n(`campos-de-data-periodo`,{"periodo.tsx":p})},{title:`Feriados`,text:"`holidays` marca o dia, com o nome no tooltip e no nome acessível. Não bloqueia: para isso, `isDateDisabled`.",example:n(`campos-de-data-feriados`,{"feriados.tsx":l})},{title:`Data em texto`,text:'Com `valueFormat="iso"`, o valor é o texto `yyyy-MM-dd`, o que a API e o `z.iso.date()` esperam, sem passar por UTC. Limpe o campo: o valor vira `undefined`.',example:n(`campos-de-data-vencimento`,{"vencimento.tsx":h})},{title:`Hora: faixa, passo e teclado`,text:"`min` e `max` limitam o horário: a lista só traz o que cabe na faixa e o digitado fora dela mostra o limite. `step` é de quantos em quantos minutos a lista anda (30 por padrão); a digitação aceita qualquer minuto. ↑ e ↓ somam e tiram um da parte sob o cursor, e ao sair o campo completa o óbvio (“9” vira 09:00). Aqui, cada ponta limita a outra.",example:n(`campos-de-data-janela-de-atendimento`,{"janela-de-atendimento.tsx":f})},{title:`Hora: relógio de 12 horas e segundos`,text:'Sem `hourCycle`, o relógio é o do `locale` do `KitProvider`: 24 horas em pt-BR, “02:30 PM” em en-US. `hourCycle={12}` ou `{24}` fixa um deles. Muda só o que a pessoa vê e digita: o valor é sempre em 24 horas. `seconds` soma a terceira parte (`"HH:mm:ss"`) e `step={false}` tira a lista.',example:n(`campos-de-data-relogio-e-segundos`,{"relogio-e-segundos.tsx":m})},{title:`Somente leitura, desabilitado e erro`,text:"`readonly` deixa a data à vista e focável, sem abrir o calendário. `disabled` esmaece e tira do Tab: diga o motivo na `hint`. `error` mostra a mensagem com ícone e marca o controle como inválido.",example:n(`campos-de-data-estados`,{"estados.tsx":c})}],examples:[]},a11y:{keys:[{keys:[`←`,`→`],action:`No calendário, anda um dia.`},{keys:[`↑`,`↓`],action:`No calendário, anda uma semana.`},{keys:[`Enter`],action:`Escolhe o dia em foco e fecha o calendário.`},{keys:[`Esc`],action:`Fecha o calendário sem trocar a data.`},{keys:[`↑`,`↓`],action:`No campo de hora, soma e tira um da parte sob o cursor (hora, minuto, período).`},{keys:[`Alt`,`↓`],action:`No campo de hora, abre a lista de horários.`},{keys:[`Home`,`End`],action:`Na lista de horários, vai ao primeiro e ao último; as setas andam um a um.`}],notes:["A data digitada segue a máscara do `locale` (dd/mm/aaaa em pt-BR); o calendário é opcional.",`O nome acessível de cada dia traz a data por extenso e, no feriado, o nome dele.`,"A lista de horários é um `listbox` com o nome do campo: o foco entra no horário do valor, e Enter escolhe e fecha.",`O rótulo, a ajuda e o erro se ligam ao controle; o erro entra na descrição acessível.`]},related:[`FormBuilder`,`TextField`,`SelectField`],whenToUse:`Use para um dia (prazo, entrega, vencimento) ou um período de dias. Para a hora do dia (entrega, abertura, lembrete), o **TimeField**; data e hora juntas são os dois campos lado a lado. Para um mês ou ano soltos, um **SelectField**.`});export{y as default};