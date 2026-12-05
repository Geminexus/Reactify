---
"@geminexus/reactify": patch
---

Correção: a lista do `AutocompleteField` (e do campo `autocomplete` do `FormBuilder`) tem o rótulo do campo como nome acessível, ligado por `aria-labelledby`. Antes, ela ficava sem nome no fechamento animado, quando o `aria-controls` do input já tinha saído e ela seguia montada. O `<label>` dos campos com rótulo ligado ao controle passa a ter `id` (`<id do campo>-label`).
