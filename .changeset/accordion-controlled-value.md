---
"@geminexus/reactify": patch
---

`Accordion`: controlado pelo id em texto (`value="prazo"`), o acordeão entrava em laço de renderização quando o app trocava o valor ("Too many re-renders"). A lista interna agora é a mesma enquanto o valor de fora não muda.
