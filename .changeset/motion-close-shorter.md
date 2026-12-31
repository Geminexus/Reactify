---
"@geminexus/reactify": patch
---

Saída mais curta que a entrada onde faltava: a seta do `Accordion` volta na duração rápida ao fechar, e o rail da `Drawer` recolhe na rápida, com a curva de saída. O sheet fechado por gesto não passa mais do teto de 320 ms (ia a 360 ms no gesto fraco).
