---
"@geminexus/reactify": minor
---

Peça nova `Calendar`: o calendário solto na página, fora do campo de data. `selection` escolhe o modo (`single`, `multiple`, `range` ou `none`), cada um com o próprio par de props, controlado ou não (`value`, `values`, `range`). `min`, `max` e `isDateDisabled` (com motivo), mês controlado (`month`, `onMonthChange`), `numberOfMonths` lado a lado quando cabem no contêiner, `getDayMarker` para a agenda do mês (ponto no tom do kit, contagem no `size="lg"`, rótulo no nome do dia), `renderDay`, `loading`, `readonly`, `disabled` e `fullWidth`. O primitivo `Calendar` (`./primitives`) passa a aceitar `month` e `onMonthChange`.
