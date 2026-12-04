---
"@geminexus/reactify": minor
---

Feedback: `QueryState` com o resultado do TanStack Query, avisos e toasts mais completos, confirmação assíncrona, `SaveBar` com `onDiscard` e `submit()` no `formRef`, e correções nos campos de opção e na base do formulário.

- **Quebra:** `ToastAction.onClick` virou `onSelect`, e a ação tem o formato do `ActionConfig` sem `id` (aceita `href`, motivo do desabilitado e ícone). Migração: `action: { label, onClick }` vira `action: { label, onSelect }`.
- **Quebra:** `ToastTone` ganha `"neutral"`. Um `Record<ToastTone, …>` ou `switch` exaustivo do app precisa do caso novo.
- **Quebra:** `Alert.onDismiss` saiu. Migração: `onDismiss={remover}` vira `closable onExited={remover}` (tire da lista ao fim da saída); o controlado usa `open` e `onOpenChange`. Sem `closable` não há X nem arrasto.
- **Quebra:** `SaveBar.onReset` virou `onDiscard` (obrigatório), também na `saveBar` da `Page` (`PageSaveBarProps`). Migração: `onReset={…}` vira `onDiscard={…}`.
- **Quebra:** `EmptyConfig.action` (vazio do `QueryState` e dos que o usam) passa a ser desenhada como a da `ActionBar`: `href` vira link, o desabilitado com motivo o descreve e a destrutiva ganha o ícone de alerta.
- **Quebra:** o esqueleto em nó do `QueryState` ganha uma região `role="status"` "Carregando"; quem já punha a sua anuncia duas vezes. Migração: passe o preset por objeto (`skeleton={{ preset: "list" }}`) ou tire o `role` do seu nó.
- **Quebra:** a região de carregando da `DataTable` vem do `QueryState`, e a região "Atualizando" do `QueryState` fica sempre montada (`sr-only`). Teste do app que busca `getByRole("status")` único ou `getByText("Atualizando")` pode achar a região vazia: busque pelo nome.
- **Quebra:** o `Toaster` de `./primitives` dentro de um `KitProvider` que já monta o seu não desenha e avisa no console. Migração: tire-o, ou passe `toaster={false}` ao provider.
- **Quebra:** `Messages` ganha as chaves `emptyTitle`, `actionFailed` e `notifications`. Quem tipa um objeto `Messages` completo à mão precisa delas.
- **Quebra:** `FormBuilderHandle` ganha `submit()`. Quem o implementa à mão (um mock de teste) precisa do método novo.
- Mudança visual: o esqueleto `card` (e o cartão da tabela estreita) passa ao respiro do `Card` (24 px no padrão) em vez dos 12 px fixos, e o item do esqueleto `list` tem a altura do `ListItem`.
- Mudança visual: o `Alert` passa a ler a `density` global do `KitDefaults`.
- Mudança de comportamento: o toast com ação fica 8 s, ou o `duration` do `Toaster` se for maior; o `duration` da chamada sempre vence.
- Correções:
  - as opções `42` e `"42"` do select, do radio, do checkbox e do autocomplete são distintas (antes, escolher "42" gravava o número 42);
  - o grupo de checkbox mantém no valor o que está fora das opções, em vez de apagá-lo ao marcar outra opção;
  - o `AutocompleteField` com opções fixas e sem `allowCreate` avisa, em dev, o valor guardado fora delas;
  - `confirm()` funciona na montagem de um filho do provider, também no `useLayoutEffect`;
  - a base do formulário depois do envio sai do estado vivo, e a cópia do enviado é funda: o id gravado com `setValues(…, { dirty: false })` no `onSubmit` não suja o formulário, e uma edição aninhada durante o envio não vira base;
  - o esqueleto da `List` recebe a classe do app;
  - `Progress` com `value` acima do `max` é limitado ao `max`, com aviso;
  - o aviso "nenhum Toaster montado" só sai quando falta de fato (não com o `Toaster` depois dos filhos);
  - um `confirm()` feito durante o envio de outro espera na fila, em vez de derrubar o pedido em andamento.
- `errorStatus` e `errorDetail` em `helpers`: o status HTTP e o detalhe do servidor lidos por estrutura de um erro.
- `useDraft(valorSalvo, { isEqual? })` em `helpers`: rascunho de um valor salvo com `draft`, `setDraft`, `dirty`, `reset` e `commit`, para a `SaveBar` fora do `FormBuilder`.
- `formRef.current?.submit()` no `FormBuilder` e no `FormDialog`: o envio do botão, devolve `true` só se deu certo. A receita da `saveBar` passa a `onSave: () => formRef.current?.submit()`.
- `SaveBar`: `onSave` pode devolver uma `Promise` e a barra fica em "salvando" até ela terminar.
- `QueryState`: `query` aceita `DataStateInput` (só `status` obrigatório), `empty` é opcional, vazio padrão do idioma, `isEmpty` padrão, `skeleton` por preset em objeto, `slots` (`loading`, `empty`, `error`, `forbidden`) e erro sem "Tentar de novo" quando falta `refetch`.
- `Skeleton` envoltório (`loading` e `children`) e `density` nos presets `table`, `list` e `card`.
- `Progress`: `size` (`sm`, `md`, `lg` ou px), `max` e `formatValue`; `label` deixa de ser obrigatório.
- `Alert`: `closable`, `open`/`onOpenChange`, `onExited`, `actions({ close })`, `density`, `rounded` e `border="start"`.
- Toast: tom neutro, `toast(título, opções)` chamável, `onClose(motivo)`, `toast.loading`, `icon`, `dismissible` e ação com `href`.
- `Confirmation`: `loading` e `error`, parte `error`; `confirm({ onConfirm })` assíncrono com erro e nova tentativa.
