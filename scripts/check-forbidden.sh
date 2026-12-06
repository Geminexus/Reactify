#!/usr/bin/env bash
# Gate de texto público: falha se achar termo proibido. A lista fica em base64
# (decodificada na hora) para este script não conter os termos em claro.
# Padrões ERE, sem distinguir maiúsculas.
#
#   check-forbidden.sh             todo arquivo versionável do repo
#   check-forbidden.sh <arquivo>   uma mensagem de commit (o hook `commit-msg`)
#   check-forbidden.sh -           a mensagem pela entrada padrão
#
# Na mensagem, as linhas de comentário do git (`#`) ficam de fora.
set -u

PATTERNS_B64='dnVldGlmeQpza2lsbFsgXy1dP2ZvcmdlCi92YXIvd3d3Cm5vbWUgcHJvdmlzKG98w7MpcmlvCnB1YmxpY2Eow6d8Yykow6N8YSlvLnswLDgwfWRlc2NhcnRhZApwZGZbIF8tXT9tYWtlcgpjb3JkaXgK'

patterns() { printf '%s' "$PATTERNS_B64" | base64 -d; }

if [ $# -gt 0 ]; then
  # Entrada padrão lida pelo descritor, não por /dev/stdin: num socket (o hook
  # chamado por outro processo) o /dev/stdin não abre.
  if [ "$1" = "-" ]; then
    message=$(cat)
  else
    [ -r "$1" ] || { echo "check:forbidden: não leio $1" >&2; exit 2; }
    message=$(cat -- "$1")
  fi
  hits=$(printf '%s\n' "$message" | grep -v '^#' | grep -ciE -f <(patterns))
  if [ "$hits" -gt 0 ]; then
    echo "check:forbidden: termo proibido na mensagem ($hits linhas)." >&2
    exit 1
  fi
  exit 0
fi

cd "$(dirname "$0")/.." || exit 2

# `--exclude=.git`: num `git worktree`, o `.git` é um arquivo com o caminho
# absoluto do clone principal, fora do versionamento.
hits=$(grep -rniIE -f <(patterns) . \
  --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=storybook-static \
  --exclude-dir=.cache --exclude-dir=.pnpm-store --exclude-dir=.superpowers \
  --exclude-dir=test-results --exclude-dir=playwright-report --exclude-dir=.git \
  --exclude=pnpm-lock.yaml --exclude=.git | cut -d: -f1,2)

if [ -n "$hits" ]; then
  echo "$hits"
  echo "check:forbidden: termo proibido nos arquivos acima (arquivo:linha)." >&2
  exit 1
fi
echo "check:forbidden: ok"
