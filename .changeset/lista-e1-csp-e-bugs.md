---
"@geminexus/reactify": minor
---

CSP estrita e correções pontuais.

- CSP: a folha do sonner e a regra de rolagem do Base UI vêm no `theme.css`. O `KitProvider` ganha `nonce` (scripts do Base UI e `KitScript`) e desliga os `<style>` do Base UI. O guia traz a regra do SSR (`style-src-attr 'unsafe-inline'`).
- `CodeBlock` sem título nem linguagem: as ações voltam a flutuar sobre o código.
- `DataTable` anuncia "Atualizando" e o `Button` anuncia o sucesso pela região viva única do kit (`useAnnounce`), também quando `success` passa de `undefined` a `true`.
- Plural nas mensagens ("1 caractere", "1 opção", "1 letra"), por `formatPlural`.
- `Tabs` rolam só a faixa das abas, nunca a página, e revelam a aba ativa já ao montar.
- `Markdown`: parte nova `tableFrame`, para onde o `markdownStates` passa a apontar.
- `Skeleton` `list` e `card` seguem a densidade da subárvore.
- Contagem da nav formatada pelo `locale`, com teto "99+".
- `useAppShell().scroll` diz quem rola (`main` ou `document`); `appShellStates` lista o `data-scroll`.

Quebra:

- O `KitProvider` monta o `CSPProvider` do Base UI e substitui um montado por fora: passe o `nonce` ao `KitProvider`.
- A raiz do `CodeBlock` passa a `data-slot="code-block"` (era `kit-code-block`).
- Os `Skeleton` `list` e `card` mudam de tamanho em subárvore `compact`/`comfortable` (antes fixos no `default`).
- `minLength`, `minItems`, `maxLength`, `maxItems` e `searchTooShort` das `messages` recebem a contagem como segundo argumento (a troca com `(min) => …` continua compilando); quem chama a função também passa a contagem crua como segundo argumento.
- `AppShellState` ganhou o campo obrigatório `scroll`: quem monta o estado à mão (testes, stories com `AppShellContext`) precisa passá-lo.
- O `Button` e a `DataTable` não montam mais `role="status"` próprio: o anúncio sai da região do kit (`[data-kit-announcer]` no `body`).
