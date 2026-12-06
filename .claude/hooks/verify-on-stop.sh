#!/usr/bin/env bash
# Stop: antes de encerrar o turno, roda `make check:fast PATHS=…` (formato,
# lint, tipos, conteúdo do site e testes) só nos arquivos de código que a
# sessão principal editou e ainda não commitou, se mudaram desde a última
# verificação que passou, e devolve o erro ao agente em vez de deixar passar. Subagente não dispara: ele verifica antes do próprio commit.
#
# Complementa os hooks de git: aqueles agem no commit e no push, este age antes,
# dentro do loop do agente. Código já commitado não é reverificado.
#
# Verifica o CONTEÚDO, não o turno: o resumo é o hash desses arquivos, e uma verificação que passou grava o seu. Turno que só leu não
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

# Os arquivos de código alterados, tracked ou não. Vazio = nada a verificar.
# `--untracked-files=all`: sem ele, arquivo novo em pasta nova aparece como
# `pasta/` e escapa da regex. Renomeado (`a -> b`) conta pelo nome novo.
alterados=$(git status --porcelain --untracked-files=all 2>/dev/null \
  | cut -c4- \
  | sed 's/^.* -> //' \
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

# O resumo é só dos pendentes da sessão principal: edição de subagente na
# mesma árvore não refaz a verificação a cada turno.
resumo=$(
  while IFS= read -r arquivo; do
    [ -f "$arquivo" ] || continue
    printf '%s %s\n' "$(git hash-object -- "$arquivo")" "$arquivo"
  done <<< "$pendentes" | sha1sum | cut -d' ' -f1
)

# Fora do versionamento e some junto com o clone.
cache="$raiz/.git/claude-verify-state"
if [ -f "$cache" ] && [ "$(cat "$cache" 2>/dev/null)" = "$resumo" ]; then
  rm -f "$anotacao"
  exit 0
fi

# Só os pendentes da sessão principal (`PATHS`): sem eles, o `check:fast`
# formatava e julgava também o trabalho pela metade dos subagentes.
#
# Prazos, dentro dos 300 s que o `settings.json` dá ao hook: a espera na fila
# da máquina (`HEAVY_WAIT`) é curta, e o ciclo inteiro tem 270 s (`timeout`,
# que derruba o container: o `check:fast` roda com `--init`). Fila ocupada
# (um `gate:full` ou um build de outro agente segura os lugares por minutos)
# não bloqueia o turno: o hook avisa e sai, sem gravar o resumo, então o
# próximo Stop tenta de novo. Bloquear deixaria o agente preso esperando o
# comando de outro, sem nada a corrigir; o pre-commit e o `gate:full` seguem
# conferindo o que este pulou.
caminhos=$(paste -sd' ' <<< "$pendentes")
codigo=0
saida=$(HEAVY_WAIT=60 timeout -k 10 270 make --no-print-directory check:fast PATHS="$caminhos" 2>&1) || codigo=$?
if [ "$codigo" -eq 0 ]; then
  printf '%s' "$resumo" > "$cache"
  rm -f "$anotacao"
  exit 0
fi

aviso() {
  if command -v jq >/dev/null; then
    jq -n --arg m "$1" '{systemMessage: $m}'
  else
    printf '{"systemMessage":"%s"}\n' "$1"
  fi
  exit 0
}
# 75: o `heavy-slot.sh` desistiu da fila (o make devolve 2, mas a mensagem fica).
if grep -q 'heavy-slot: .*desisti sem rodar' <<< "$saida"; then
  aviso "Verificação do turno pulada: a fila de comandos pesados seguiu ocupada por 60 s (outro gate:full, build ou teste). Rode \`make check:fast PATHS=\"$caminhos\"\` quando ela vagar."
fi
if [ "$codigo" -eq 124 ]; then
  aviso "Verificação do turno pulada: \`make check:fast\` passou de 270 s (máquina com carga?). Rode \`make check:fast PATHS=\"$caminhos\"\` à mão."
fi

if command -v jq >/dev/null; then
  printf '%s' "$saida" | tail -40 | jq -Rs \
    --arg c "$caminhos" '{decision:"block", reason:("`make check:fast PATHS=\"" + $c + "\"` falhou; corrija antes de encerrar o turno:\n\n" + .)}'
else
  printf '{"decision":"block","reason":"`make check:fast` falhou; rode e corrija antes de encerrar."}\n'
fi
exit 0
