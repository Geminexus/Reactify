# Scripts, hooks, release e extração

Guia sob demanda do `AGENTS.md` da raiz: leia ao mexer nos scripts da raiz,
nos hooks de git, na publicação ou na reextração do histórico.

## Scripts da raiz

| Script                      | O que faz                                                                                                          | Alvo                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `check-forbidden.sh`        | Gate de termos proibidos no repo ou numa mensagem de commit                                                        | `make gate:forbidden`, `make check-forbidden-msg` (hook `commit-msg`) |
| `check-staged-format.sh`    | Confere o prettier do conteúdo staged, sem reescrever                                                              | `make fmt-check-staged` (hook `pre-commit`)                           |
| `lint-files.sh`             | ESLint só nos arquivos dados, cada um com o config do pacote dele                                                  | `make lint-files` (hook `pre-commit`), `make check:fast PATHS=…`      |
| `heavy-slot.sh`             | Fila da máquina para comando pesado (`HEAVY_SLOTS`, `HEAVY_WAIT`); lugar que não abre diz a causa                  | `HRUN`/`HPNPM` do `Makefile` (alvos pesados)                          |
| `release-guard.mjs`         | Antes do `changeset publish`: pacote inexistente no npm reprova com orientação                                     | `pnpm ci:publish` (no `release.yml`)                                  |
| `bootstrap-npm-package.mjs` | Primeira publicação do pacote, com token, e os comandos da tag para o host                                         | `make release:npm-bootstrap`                                          |
| `extract-from-monorepo.sh`  | Reextrai o histórico do pacote do monorepo de origem                                                               | à mão (seção abaixo)                                                  |
| `check-changeset.mjs`       | Branch que muda `packages/reactify` sem `.changeset/*.md` novo reprova                                             | `make gate:changeset` (fora do `gate:full` até a publicação)          |
| `.gitleaks.toml`            | Configuração do gitleaks: regras padrão e exceção de falso positivo, cada uma com o motivo                         | `make gate:secrets` (no `gate:full`, depois do `gate:forbidden`)      |
| `test-durations.mjs`        | Lista os arquivos de unitário mais lentos, do reporter JSON do Vitest                                              | `make test-durations`                                                 |
| `*.test.mjs`                | Testes de `check-forbidden.sh`, `check-changeset.mjs`, `release-guard.mjs` e `bootstrap-npm-package.mjs`, sem rede | `make test:scripts`                                                   |

Fora da raiz, `apps/docs/scripts/typegen-lock.mjs` roda antes do typegen do
site (`dev` e typecheck) e apaga o lock órfão de um processo que caiu (detalhes
em [`site-de-docs.md`](site-de-docs.md)).

## Commits, changesets e release

- Commits em pt-BR, no formato `tipo(escopo) descrição`, até 72 caracteres,
  sem atribuição de coautoria. `git add` por caminho; nunca `--no-verify`.
- Depois da primeira publicação, todo PR que muda `packages/reactify` leva um
  changeset (Changesets). Sem node no host, crie-o com `make release:changeset`
  (interativo, em container). Até lá não há versão a contar: o
  `gate:changeset` fica fora do `gate:full` e se religa na publicação.
- `make setup:hooks` liga os hooks: o `pre-commit` confere a formatação dos staged
  (sem reescrever: se algum precisar, aborta e pede `make fmt-file FILE=…` e um
  novo stage) e roda o lint só neles, cada um com o config do pacote dele
  (`scripts/lint-files.sh`): o arquivo pela metade de outro agente na mesma
  árvore não reprova o seu commit; o `commit-msg` passa a mensagem pelo gate de
  termos; o `pre-push` roda `make gate:full`, que inclui a varredura de
  segredos no histórico (`make gate:secrets`, gitleaks em container com a
  imagem de versão fixa; `SECRETS_SOURCE=<caminho>` aponta outro repositório).
  Falso positivo vai para o `.gitleaks.toml`, com o motivo; achado real não se
  esconde: o dono decide o que fazer com o histórico.
- O hook de Stop do agente (`.claude/hooks/verify-on-stop.sh`) roda
  `make check:fast PATHS=…` só nos arquivos que a sessão principal editou e não
  commitou. Espera a fila no máximo 60 s e o ciclo 270 s (o hook tem 300 s);
  fila ocupada ou prazo estourado avisam sem bloquear o turno, e o próximo Stop
  tenta de novo.
- Não há CI: o `ci.yml` e o `changeset-check.yml` só rodam com a variável
  `CI_ENABLED` em `true` (desligada; o dono não tem orçamento de Actions). O
  gate é o `make gate:full` local, no `pre-push`.
- A publicação inicial no npm é manual, do dono, uma vez:
  `NPM_TOKEN=<token> make release:npm-bootstrap` (em container, sem `~/.ssh`). O script
  não faz fetch, tag nem push: rode `git fetch origin main` no host antes, e ele
  imprime os comandos da tag para o host no fim. Depois o `release.yml` assume.
  Ao publicar pela primeira vez, volte `gate:changeset` ao `GATE_STEPS` do
  `Makefile`. Os 15 changesets em `.changeset/` são de antes da pausa da
  regra: o primeiro CHANGELOG não lista o que veio depois (como a saída do
  `FormBody` da API pública).
- O `release.yml` e o `pages.yml` só rodam com as variáveis do repositório
  `RELEASE_ENABLED` e `PAGES_ENABLED` em `true`: o dono liga cada uma quando
  publicar.
- Termo proibido em texto público é barrado por `make gate:forbidden` (e, na
  mensagem de commit, pelo hook `commit-msg`).

## Extração do monorepo de origem

O histórico do pacote vem do monorepo de origem, extraído por
`scripts/extract-from-monorepo.sh <ref> <destino> --source <caminho>`: clone
novo, `git filter-repo` (versão fixa) num container descartável, limpeza dos
termos proibidos e das linhas `Co-authored-by:` das mensagens. O trabalho fica
num diretório temporário, apagado na saída; com `--force`, o destino só é
trocado depois de o filtro dar certo. É reaplicável: depois de o monorepo de origem mudar, rode de novo e
reaplique os commits daqui com `git rebase --onto <base-nova> <base-velha>`.
A origem nunca é alterada pelo script.
