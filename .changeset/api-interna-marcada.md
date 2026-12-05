---
"@geminexus/reactify": patch
---

Peças que a raiz exporta mas só o kit usa ganham `@internal` no TSDoc: os `*FieldRenderer` (usados pelo `FormBuilder` e pelo `TableFilters`), `CellContent`, `ConfirmHost` e `ToastCard`. Nada muda no código nem nos tipos publicados; o site de docs tira essas peças das listas para agentes (`llms.txt`) e da busca. Para campo solto, use o invólucro convencional (`TextField`, `SelectField`…).
