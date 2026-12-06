#!/usr/bin/env bash
# PostToolUse (Edit|Write): formata o arquivo que o agente acabou de escrever.
#
# Barato (~1s) e síncrono: a próxima edição já vê o arquivo formatado. Em
# segundo plano, a formatação corria contra a edição seguinte, que falhava
# porque o texto tinha mudado no disco. Evita também que a formatação se
# acumule até o commit, onde o hook de pre-commit barraria.
#
# Também anota a edição de código feita pela sessão principal (sem `agent_id`),
# para o hook de Stop verificar só quando o turno mexeu em código. Edição de
# subagente não entra: ele verifica o próprio trabalho antes do commit, e a
# árvore pela metade dele não deve reprovar o turno de quem coordena.
#
# Portável: descobre a raiz pelo git e delega ao Makefile, que resolve imagem e
# usuário. Nada de caminho absoluto desta máquina.
set -euo pipefail

command -v jq >/dev/null || exit 0

entrada=$(cat)
raiz=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
arquivo=$(printf '%s' "$entrada" | jq -r '.tool_response.filePath // .tool_input.file_path // empty') || exit 0
[ -n "$arquivo" ] || exit 0

rel=${arquivo#"$raiz"/}

# O mesmo recorte do hook de Stop: código do pacote, dos apps e dos scripts.
agente=$(printf '%s' "$entrada" | jq -r '.agent_id // empty')
if [ -z "$agente" ] && printf '%s' "$rel" | grep -qE '^(packages|apps|scripts)/.*\.(ts|tsx|js|jsx|mjs|cjs)$'; then
  # Absoluto: com o cwd numa subpasta, o `.git` relativo do `--git-dir` não
  # existiria ali, o `>>` falharia e o `set -e` sairia antes de formatar.
  printf '%s\n' "$rel" >> "$(git -C "$raiz" rev-parse --absolute-git-dir)/claude-main-edits"
fi

# O mesmo recorte do hook de pre-commit: só o pacote, os apps e as extensões
# que o prettier deles cobre.
case "$rel" in
  packages/reactify/* | apps/*) ;;
  *) exit 0 ;;
esac
case "$rel" in
  *.ts|*.tsx|*.js|*.mjs|*.json|*.css|*.mdx) ;;
  *) exit 0 ;;
esac

make -C "$raiz" --no-print-directory fmt-file FILE="$rel" >/dev/null 2>&1 || true
