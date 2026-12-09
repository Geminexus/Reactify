---
"@geminexus/reactify": minor
---

Fundações do programa Lista: mecanismos públicos que as próximas peças usam.

- `helpers`: `formatPlural` (e `useFormat().formatPlural`), `useDebouncedValue`, `useDebouncedCallback`, `useAnnounce` e os tipos `PluralForms`, `DebouncedFunction`, `Announce` e `AnnouncePoliteness`.
- `lib/customization`: `SlotProps` e `mergeSlotProps`, o formato das props de subpeça (`slotProps`); o `KitDefaults` soma `slotProps` subpeça a subpeça.
- `KitDefaults` ganha a chave `Timing` (`debounce`, padrão 300 ms; `success`, padrão 2000 ms).
- O `KitProvider` da raiz monta a região viva única do `useAnnounce`.
