---
"@geminexus/reactify": minor
---

Campo do `FormBuilder`: `required` na config, fixo ou por condição (`(values) => boolean | string`, como o `show`). Quando vale, o campo ganha o `aria-required` e a marca do rótulo (com `requiredMark` ligado), e o envio reprova o vazio com a mensagem dada ou a do kit, sem `superRefine` no schema. No `FormSections`, liga a marca.
