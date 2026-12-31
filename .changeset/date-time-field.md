---
"@geminexus/reactify": minor
---

Campo novo `DateTimeField` (`type: "datetime"` no `FormBuilder`): data e hora num valor só, um `Date`, digitadas na máscara do `locale` ("dd/mm/aaaa hh:mm") ou escolhidas num painel com o calendário e a lista de horários do dia. `min` e `max` valem com a hora, `step` define o passo da lista, `hourCycle` fixa o relógio e `valueFormat="iso"` troca o valor pelo texto local `yyyy-MM-ddTHH:mm`.
