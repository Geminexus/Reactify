---
"@geminexus/reactify": minor
---

`DateField` com `range`: `presets` põe atalhos de período ao lado do calendário (acima dele, numa fila que rola de lado, em tela estreita). `true` traz os do kit (Hoje, Últimos 7 dias, Últimos 30 dias, Este mês, Mês passado, Este ano), no idioma do `KitProvider`; uma lista `{ id, label, range(hoje) }` traz os do app. O atalho do valor fica marcado, e o que sai de `min` e `max` ou atravessa um dia bloqueado fica desabilitado. Helper novo `dateRangePreset(id, hoje)` (com `dateRangePresetIds`), puro, para a mesma conta fora do campo. Vale também no filtro de período do `TableFilters`.
