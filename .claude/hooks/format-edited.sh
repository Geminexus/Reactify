#!/usr/bin/env bash
# PostToolUse (Edit|Write): formata o arquivo que o agente acabou de escrever.
#
# Barato (~1s) e roda em background, então não atrasa o turno. Evita que a
# formatação se acumule até o commit, onde o hook de pre-commit barraria.
#
# Portável: descobre a raiz pelo git e delega ao Makefile, que resolve imagem e
# usuário. Nada de caminho absoluto desta máquina.
set -euo pipefail

command -v jq >/dev/null || exit 0

raiz=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
arquivo=$(jq -r '.tool_response.filePath // .tool_input.file_path // empty') || exit 0
[ -n "$arquivo" ] || exit 0

rel=${arquivo#"$raiz"/}

# O mesmo recorte do hook de pre-commit: só o pacote, os apps e as extensões
# que o prettier deles cobre.
case "$rel" in
  packages/reactify/* | apps/*) ;;
  *) exit 0 ;;
esac
case "$rel" in
  *.ts|*.tsx|*.js|*.mjs|*.json|*.css) ;;
  *) exit 0 ;;
esac

make -C "$raiz" --no-print-directory fmt-file FILE="$rel" >/dev/null 2>&1 || true
