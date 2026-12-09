---
"@geminexus/reactify": minor
---

Fundações do programa Lista: mecanismos públicos que as próximas peças usam.

- `helpers`: `formatPlural` (e `useFormat().formatPlural`), `useDebouncedValue`, `useDebouncedCallback`, `useAnnounce` e os tipos `PluralForms`, `DebouncedFunction`, `Announce` e `AnnouncePoliteness`.
- `lib/customization`: `SlotProps` e `mergeSlotProps`, o formato das props de subpeça (`slotProps`); o `KitDefaults` soma `slotProps` subpeça a subpeça.
- `KitDefaults` ganha a chave `Timing`: só os hooks de espera leem `debounce` (padrão 300 ms); `success` (padrão 2000 ms) fica reservado, ainda sem leitor.
- O `KitProvider` da raiz monta a região viva única do `useAnnounce`.

Quebra:

- `CustomizationKey` ganhou `"slotProps"`.
- `KitFormat` ganhou o membro obrigatório `formatPlural`: quem implementa ou simula `KitFormat` precisa acrescentá-lo.
