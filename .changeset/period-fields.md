---
"@geminexus/reactify": minor
---

Campos novos `MonthField`, `YearField` e `WeekField` (`type: "month"`, `"year"` e `"week"`), para o período inteiro, sem dia. O mês guarda `"2026-12"` e a semana, `"2026-W53"` (os formatos do ISO 8601, os do `<input type="month">` e `type="week"`); o ano guarda o número. O mês e o ano se digitam com máscara ou se escolhem numa grade (setas nas quatro direções, PageUp e PageDown trocam de ano ou de página); a semana se escolhe no calendário, que mostra as semanas do ISO, de segunda a domingo, com o número na margem. `min` e `max` no formato do valor. Helpers novos: `monthRange`, `yearRange` e `weekRange` devolvem o primeiro e o último dia do período, e `toMonthValue` e `toWeekValue` escrevem o mês e a semana de uma data. O `formatDate` ganhou o formato `"month"` (“dezembro de 2026”).
