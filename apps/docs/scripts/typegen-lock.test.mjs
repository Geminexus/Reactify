import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { clearStaleLock, isStale, MAX_AGE_MS } from "./typegen-lock.mjs";

function lockAged(seconds) {
  const dir = mkdtempSync(path.join(tmpdir(), "typegen-lock-"));
  const file = path.join(dir, ".typegen.lock");
  writeFileSync(file, "4242");
  const when = (Date.now() - seconds * 1000) / 1000;
  utimesSync(file, when, when);
  return file;
}

describe("isStale", () => {
  it("o lock recente é de um typegen em curso; o antigo ficou de um processo que caiu", () => {
    expect(isStale(1_000)).toBe(false);
    expect(isStale(MAX_AGE_MS + 1)).toBe(true);
  });
});

describe("clearStaleLock", () => {
  // O servidor de dev que cai no meio do typegen deixa o lock, e o
  // `react-router typegen` do typecheck espera 30 s e falha para todos.
  it("apaga o lock órfão e diz o que fez", () => {
    const file = lockAged(600);
    const message = clearStaleLock(file);
    expect(existsSync(file)).toBe(false);
    expect(message).toContain("4242");
  });

  // Vários `make check:fast` veem o mesmo lock órfão: A o apaga e o typegen de
  // A cria um novo; B, que leu a idade do velho, não pode apagar o novo.
  it("não apaga o lock novo que outro processo criou depois da checagem", () => {
    const file = lockAged(600);
    const message = clearStaleLock(file, Date.now(), {
      afterCheck: () => {
        rmSync(file);
        writeFileSync(file, "9999");
      },
    });
    expect(message).toBeUndefined();
    expect(readFileSync(file, "utf8")).toBe("9999");
    expect(readdirSync(path.dirname(file))).toEqual([".typegen.lock"]);
  });

  it("não toca no lock de um typegen em curso nem acusa lock ausente", () => {
    const file = lockAged(2);
    expect(clearStaleLock(file)).toBeUndefined();
    expect(existsSync(file)).toBe(true);
    expect(clearStaleLock(path.join(path.dirname(file), "nada.lock"))).toBeUndefined();
  });
});
