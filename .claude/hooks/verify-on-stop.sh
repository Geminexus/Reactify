#!/usr/bin/env bash
# Stop: antes de encerrar o turno, roda `make check:fast` (formato, lint,
# tipos, conteúdo do site e testes do que não foi commitado) se a sessão
# principal editou código desde a última verificação que passou e há
# código alterado ainda não commitado, e devolve o erro ao agente em vez de
# deixar passar. Subagente não dispara: ele verifica antes do próprio commit.
#
# Complementa os hooks de git: aqueles agem no commit e no push, este age antes,
# dentro do loop do agente. Código já commitado não é reverificado.
#
# Verifica o CONTEÚDO, não o turno: o resumo é o hash dos arquivos de código
# alterados, e uma verificação que passou grava o seu. Turno que só leu não
# muda o resumo e sai sem custo.
#
# Portável: raiz pelo git, verificação pelo Makefile. Sem caminho absoluto.
set -euo pipefail

entrada=$(cat 2>/dev/null || echo '{}')

# stop_hook_active = este Stop já veio de um bloqueio nosso. Não bloquear de
# novo, ou o turno nunca termina.
if printf '%s' "$entrada" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

raiz=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
cd "$raiz" || exit 0

# Só verifica se a sessão principal editou código desde a última verificação
# que passou (anotado pelo `format-edited.sh`). Edição de subagente não conta:
# ele verifica o próprio trabalho antes do commit, e o trabalho pela metade
# dele na mesma árvore não deve reprovar o turno de quem coordena. Edição da
# sessão principal feita por Bash (sem Edit/Write) também não é anotada, de
# propósito: o pre-commit confere formato e lint, e o `make gate:full` verifica
# tudo antes do push.
anotacao="$(git rev-parse --git-dir)/claude-main-edits"
[ -s "$anotacao" ] || exit 0

# Um par "hash caminho" por arquivo de código alterado, tracked ou não.
# Vazio = nada a verificar.
alterados=$(git status --porcelain 2>/dev/null \
  | cut -c4- \
  | grep -E '^(packages|apps|scripts)/.*\.(ts|tsx|js|jsx|mjs|cjs)$' \
  | sort || true)
if [ -z "$alterados" ]; then
  rm -f "$anotacao"
  exit 0
fi

# Só verifica se algum arquivo editado pela sessão principal ainda está sem
# commit. Se ela já commitou tudo o que editou, o que sobra na árvore é
# trabalho pela metade de subagente (teste vermelho de TDD, por exemplo), que
# não deve reprovar o turno de quem coordena.
pendentes=$(grep -Fxf "$anotacao" <<< "$alterados" || true)
if [ -z "$pendentes" ]; then
  rm -f "$anotacao"
  exit 0
fi

resumo=$(
  while IFS= read -r arquivo; do
    [ -f "$arquivo" ] || continue
    printf '%s %s\n' "$(git hash-object -- "$arquivo")" "$arquivo"
  done <<< "$alterados" | sha1sum | cut -d' ' -f1
)

# Fora do versionamento e some junto com o clone.
cache="$raiz/.git/claude-verify-state"
if [ -f "$cache" ] && [ "$(cat "$cache" 2>/dev/null)" = "$resumo" ]; then
  rm -f "$anotacao"
  exit 0
fi

if saida=$(make --no-print-directory check:fast 2>&1); then
  printf '%s' "$resumo" > "$cache"
  rm -f "$anotacao"
  exit 0
fi

if command -v jq >/dev/null; then
  printf '%s' "$saida" | tail -40 | jq -Rs \
    '{decision:"block", reason:("`make check:fast` falhou; corrija antes de encerrar o turno:\n\n" + .)}'
else
  printf '{"decision":"block","reason":"`make check:fast` falhou; rode e corrija antes de encerrar."}\n'
fi
exit 0
