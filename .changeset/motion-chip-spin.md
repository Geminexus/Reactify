---
"@geminexus/reactify": patch
---

Movimento dos controles: o `Chip` clicável troca de cor na duração rápida e afunda no toque, como o `Button` (antes trocava direto). O giro do indicador de espera sai dos tokens do kit: token `--duration-spin` (1000ms) e classe `motion-spin`, no lugar do `animate-spin` do Tailwind, em `Spinner`, `Button`, `Chip`, `ActionMenu`, `TreeView`, `CommandPalette`, `QueryState` e toast.
