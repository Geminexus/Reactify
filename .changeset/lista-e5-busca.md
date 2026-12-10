---
"@geminexus/reactify": minor
---

Busca: `SearchField`, variante sublinhada e cabeçalho e rodapé no painel.

- Novo: `SearchField` (e `type: "search"` no `FormBuilder`), a busca de texto livre com sugestões. Enter sem sugestão destacada chama `onSubmit(texto)` (no `FormBuilder`, envia o formulário); a sugestão com `href` é o link, sem `href` vai ao `onSelect(item)` e, sem `onSelect`, preenche o campo e busca. O texto digitado nunca é reescrito ao fechar o painel. Com `onQueryChange` depois da pausa na digitação (`debounce`, padrão `KitDefaults.SearchField.debounce`, 250 ms), `loading`, `clearable` ligado, a lupa de padrão, grupos (`group`), `media`, `description`, `disabled` com motivo, `filter` (o kit filtra sem caixa nem acento), `renderItem`, `itemProps`, `render` (o registro do app vira a sugestão), `popupHeader`/`popupFooter`, `open`/`defaultOpen`/`onOpenChange` e `openOnFocus`. Tipos `SearchItem`, `SearchItemState`, `SearchItemNativeProps`, `FieldPopupControls`, `FieldPopupContent` e `SearchFieldSlotProps`; `searchFieldParts` (com `media`, a casa de 32px da mídia) e `searchFieldStates` (`data-open` na moldura).
- Novo: `Highlight` (o termo em destaque, sem caixa nem acento, na cor de destaque de texto do tema, `--text-highlight`) e `highlightMatch` em `helpers` (os trechos, para outro desenho); tipos `HighlightProps` e `HighlightSegment`, `highlightParts`. As sugestões do `SearchField` já destacam o termo.
- Novo: as chaves `KitDefaults.Highlight` (`className`, `classNames`) e `KitDefaults.SearchField` (`className`, `classNames`, `slotProps` e `debounce`).
- Novo: `variant="underlined"` em todo campo com moldura (texto, número, moeda, senha, select, autocomplete, data, busca e as casas do código): só o fio de baixo, que engrossa no foco, fica tracejado no `readonly` e vermelho no erro. `rounded` não vale nele (aviso em dev).
- `AutocompleteField`: `popupHeader` e `popupFooter` (nó ou função de `{ value, close, clear, focusInput }`), fixos em volta da lista e no Tab depois do campo. O painel passa a se ancorar na moldura inteira (com o ícone e o Limpar), ficando um pouco mais largo com `prependIcon`.
- A moldura dos campos (`FieldBox`) aceita `ref` e expõe `data-open` com o painel aberto, no `SearchField` e no `AutocompleteField` (listado em `searchFieldStates` e `autocompleteFieldStates`).
- `AutocompleteField` e `SearchField`: o `close` que o `popupHeader`/`popupFooter` em função recebe devolve o foco ao input também no clique que não foca o botão (Safari), sem reabrir o painel com `openOnFocus`.

Quebra:

- `KitMessages` ganha duas chaves obrigatórias (`searchNoSuggestions`, `suggestionCount`). Só quebra quem tipa um catálogo completo como `KitMessages`: o `messages` do provider é parcial, e num idioma sem catálogo os dois textos saem em pt-BR até traduzir.
- `FieldVariant` ganha `"underlined"`: um `switch` exaustivo sobre ela precisa do caso novo.
- `FieldType` (o `type` de `FieldConfig`) ganha `"search"`: um `switch` ou um `Record<FieldType, …>` exaustivo precisa do caso novo.
- `autocompleteFieldParts` ganha `popupHeader` e `popupFooter`; quem percorre a lista vê as duas partes a mais.
