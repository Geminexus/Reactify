// Antes do `react-router typegen`: apaga o `.react-router/.typegen.lock` que
// ficou de um processo que caiu (o servidor de dev morto no meio do typegen).
// Sem isso, todo typegen espera 30 s pelo lock e falha, e o `make check:fast`
// de todos trava nos tipos.
//
// O lock é do React Router: o typegen o cria (com o pid dentro) só enquanto
// gera os tipos, em segundos, e o apaga ao terminar. Lock mais velho que
// `MAX_AGE_MS` não é de processo vivo. O pid não serve para conferir: cada
// `make` roda num container próprio, com pids próprios, e o do servidor de
// dev não aparece no do typecheck.
import { readFileSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Acima disso o lock é órfão: o typegen o segura por segundos, e quem espera desiste em 30 s. */
export const MAX_AGE_MS = 60_000;

/** O lock com essa idade (em ms) ficou de um processo que caiu. */
export function isStale(ageMs, maxAgeMs = MAX_AGE_MS) {
  return ageMs > maxAgeMs;
}

/**
 * Apaga o lock órfão e devolve a mensagem do que fez; lock ausente ou de um
 * typegen em curso fica, e devolve `undefined`.
 */
export function clearStaleLock(lockPath, now = Date.now()) {
  let stat;
  try {
    stat = statSync(lockPath);
  } catch {
    return undefined;
  }
  const age = now - stat.mtimeMs;
  if (!isStale(age)) return undefined;
  let pid = "?";
  try {
    pid = readFileSync(lockPath, "utf8").trim() || "?";
  } catch {
    // Sem o pid, a mensagem diz só a idade.
  }
  rmSync(lockPath, { force: true });
  return `typegen: lock órfão removido (${path.basename(lockPath)}, pid ${pid}, de ${Math.round(age / 1000)} s atrás; o processo que o criou caiu).`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lock = path.resolve(import.meta.dirname, "..", ".react-router", ".typegen.lock");
  const message = clearStaleLock(lock);
  if (message) console.warn(message);
}
