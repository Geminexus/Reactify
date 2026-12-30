---
"@geminexus/reactify": minor
---

Temas prontos: `themePreset(nome)` devolve a marca, o acento, o raio e a fonte de um dos sete temas do kit (`default`, `graphite`, `forest`, `lagoon`, `iris`, `honey`, `rose`), para espalhar no `createKit` e sobrescrever por chave (`createKit({ ...themePreset("forest"), brand: "#166534" })`) ou passar ao `updateConfig`. `themePresets` traz os nomes e os valores como dado, para o seletor do app. Todos passam o contraste do kit no claro e no escuro e só usam fontes do sistema.
