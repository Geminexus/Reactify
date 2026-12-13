---
"@geminexus/reactify": patch
---

`RadioField`: o ponto do radio marcado fica no centro geométrico (o miolo ocupava 16px dentro de uma caixa útil de 14px e saía 1px deslocado, também no radio da `DataTable`). Nova parte `control` em `classNames` para o círculo de cada opção, e o ponto ganha `data-slot="radio-group-dot"` (o miolo já tinha `radio-group-indicator`), para trocar o visual marcado só com classes.
