#!/usr/bin/env bash
# Gate de texto público: falha se achar termo proibido em qualquer arquivo
# versionável. A lista fica em base64 (decodificada na hora) para este script
# não conter os termos em claro. Padrões ERE, sem distinguir maiúsculas.
set -u

PATTERNS_B64='dnVldGlmeQpza2lsbFsgXy1dP2ZvcmdlCi92YXIvd3d3Cm5vbWUgcHJvdmlzKG98w7MpcmlvCnB1YmxpY2Eow6d8Yykow6N8YSlvLnswLDgwfWRlc2NhcnRhZAo='

cd "$(dirname "$0")/.." || exit 2

hits=$(grep -rniIE -f <(printf '%s' "$PATTERNS_B64" | base64 -d) . \
  --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=storybook-static \
  --exclude-dir=.cache --exclude-dir=.pnpm-store --exclude-dir=.superpowers \
  --exclude-dir=test-results --exclude-dir=playwright-report --exclude-dir=.git \
  --exclude=pnpm-lock.yaml | cut -d: -f1,2)

if [ -n "$hits" ]; then
  echo "$hits"
  echo "check:forbidden: termo proibido nos arquivos acima (arquivo:linha)." >&2
  exit 1
fi
echo "check:forbidden: ok"
