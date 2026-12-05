# Changesets

Toda mudança em `packages/reactify` que chega ao consumidor precisa de um
changeset: um `.md` curto que diz o tipo do bump (patch, minor ou major) e o
que mudou, em pt-BR.

- Crie com `make release:changeset` e commite o `.md` gerado.
- Veja o que está pendente com `make release:status`.
- O `make gate:changeset` (parte do `make gate:full`, no `pre-push`) reprova a
  branch que mexe no pacote sem changeset novo. O `changeset-check.yml` faz o
  mesmo no PR quando a CI está ligada (`CI_ENABLED`).
- No merge na `main`, o release abre o PR "Version Packages"; mergeá-lo publica.

`apps/storybook` e `apps/playground` não são publicados e ficam fora (`ignore`).
