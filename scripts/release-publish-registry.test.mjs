// Cola do script com o npm (M2): leitura do `npm view`, máscara de segredo e
// ciclo de vida do .npmrc temporário. Sem rede.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, it } from "node:test";
import { maskSecrets, registryVersions, withTempNpmrc } from "./release-publish.mjs";

describe("registryVersions", () => {
  it("lê o array do npm 12, a string única do npm 11 e a saída vazia", () => {
    assert.deepEqual(registryVersions({ status: 0, stdout: '["0.1.0","0.2.0"]', stderr: "" }), [
      "0.1.0",
      "0.2.0",
    ]);
    assert.deepEqual(registryVersions({ status: 0, stdout: '"0.1.0"', stderr: "" }), ["0.1.0"]);
    assert.deepEqual(registryVersions({ status: 0, stdout: "", stderr: "" }), []);
  });

  it("E404 é pacote novo (null)", () => {
    assert.equal(registryVersions({ status: 1, stdout: "", stderr: "npm error code E404" }), null);
  });

  it("outro erro aborta, sem vazar o token na mensagem", () => {
    assert.throws(
      () =>
        registryVersions({ status: 1, stdout: "", stderr: "ECONNRESET npm_SEGREDO" }, [
          "npm_SEGREDO",
        ]),
      (error) =>
        /sem resposta do registry/.test(error.message) && !error.message.includes("npm_SEGREDO"),
    );
  });
});

describe("maskSecrets", () => {
  it("troca cada ocorrência do token e do código", () => {
    assert.equal(
      maskSecrets("a npm_X b npm_X 123456", ["npm_X", "123456", undefined]),
      "a *** b *** ***",
    );
  });
});

describe("withTempNpmrc", () => {
  it("grava o token em modo 600 e apaga o arquivo no fim, mesmo com erro", async () => {
    let path;
    await assert.rejects(
      withTempNpmrc("npm_X", async (npmrc) => {
        path = npmrc;
        assert.equal(readFileSync(npmrc, "utf8"), "//registry.npmjs.org/:_authToken=npm_X\n");
        assert.equal(statSync(npmrc).mode & 0o777, 0o600);
        throw new Error("falhou no meio");
      }),
      /falhou no meio/,
    );
    assert.equal(existsSync(path), false);
  });
});
