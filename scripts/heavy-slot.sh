#!/usr/bin/env bash
# Roda um comando pesado (testes, build, typecheck, capturas) num dos
# HEAVY_SLOTS lugares da máquina (padrão 2). Com vários agentes na mesma
# árvore, cada um chamando `make check:fast` ou `make docs:build`, os
# containers se somavam até a memória do host acabar (cada `check:fast` chega
# a ~6 GB). Aqui o terceiro espera um lugar vagar em vez de derrubar a máquina.
#
# O lugar é um `flock` num arquivo de /tmp (some no reboot e é liberado sozinho
# quando o processo termina, mesmo morto). `HEAVY_SLOTS=0` desliga a fila.
#
# Uso: scripts/heavy-slot.sh <comando> [args…]
set -uo pipefail

slots=${HEAVY_SLOTS:-2}
if [ "$slots" -le 0 ] || ! command -v flock >/dev/null; then
  exec "$@"
fi

dir="${TMPDIR:-/tmp}/reactify-heavy-slots"
mkdir -p "$dir"

waited=0
while :; do
  for i in $(seq 1 "$slots"); do
    exec {fd}>"$dir/$i"
    if flock -n "$fd"; then
      [ "$waited" -eq 1 ] && echo "heavy-slot: lugar $i livre, seguindo" >&2
      # O descritor fica aberto no comando: o lugar vale até ele terminar.
      "$@"
      exit $?
    fi
    exec {fd}>&-
  done
  if [ "$waited" -eq 0 ]; then
    echo "heavy-slot: os $slots lugares de comando pesado estão ocupados; esperando…" >&2
    waited=1
  fi
  sleep 2
done
