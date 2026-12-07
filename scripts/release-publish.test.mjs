// Lógica da publicação local sem rede nem git: o estado vem pronto e o publish
// é um dublê. Roda com o test runner do Node, em container:
// `node --test scripts/release-publish.test.mjs`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  npmrcFor,
  publishArgs,
  publishEnv,
  publishFailureMessage,
  publishProblems,
  releasePublish,
} from "./release-publish.mjs";

const TOKEN = "npm_SEGREDO123";
const ready = {
  pkg: { name: "@geminexus/reactify", version: "0.1.0" },
  hasToken: true,
  branch: "main",
  dirty: false,
  ahead: 0,
  behind: 0,
  registry: ["0.0.9"],
  npmUser: "dono",
};

describe("publishProblems", () => {
  it("libera versão nova, na main limpa e sincronizada", () => {
    assert.deepEqual(publishProblems(ready), []);
  });

  it("recusa versão já publicada", () => {
    const [problem] = publishProblems({ ...ready, registry: ["0.0.9", "0.1.0"] });
    assert.match(problem, /@geminexus\/reactify@0\.1\.0 já está publicado/);
  });

  it("recusa sem NPM_TOKEN", () => {
    const [problem] = publishProblems({ ...ready, hasToken: false, npmUser: null });
    assert.match(problem, /falta o NPM_TOKEN/);
  });

  it("pacote novo no npm segue como primeira publicação", () => {
    assert.deepEqual(publishProblems({ ...ready, registry: null }), []);
  });

  it("recusa fora da main, com árvore suja ou fora de sincronia com origin/main", () => {
    const problems = publishProblems({ ...ready, branch: "x", dirty: true, ahead: 1, behind: 2 });
    assert.equal(problems.length, 3);
    assert.match(problems[0], /branch atual: x/);
    assert.match(problems[1], /não commitadas/);
    assert.match(problems[2], /1 à frente, 2 atrás/);
  });

  it("recusa pacote privado, versão 0.0.0 e token recusado pelo npm", () => {
    const problems = publishProblems({
      ...ready,
      pkg: { private: true, version: "0.0.0" },
      npmUser: null,
    });
    assert.equal(problems.length, 3);
    assert.match(problems[0], /é privado/);
    assert.match(problems[1], /0\.0\.0/);
    assert.match(problems[2], /recusado pelo npm/);
  });
});

describe("o segredo não vai para a linha de comando", () => {
  it("o token não aparece no argv do publish", () => {
    assert.ok(publishArgs().every((arg) => !arg.includes(TOKEN)));
    assert.ok(!publishArgs().some((arg) => /token|otp|authToken/i.test(arg)));
  });

  it("token e código viajam só por ambiente: .npmrc e variáveis, sem NPM_TOKEN", () => {
    const env = publishEnv(
      { NPM_TOKEN: TOKEN, NPM_OTP: "123456", PATH: "/bin" },
      { npmrc: "/tmp/x/.npmrc", otp: "123456" },
    );
    assert.equal(env.npm_config_userconfig, "/tmp/x/.npmrc");
    assert.equal(env.pnpm_config_provenance, "false");
    assert.equal(env.pnpm_config_otp, "123456");
    assert.equal(env.NPM_TOKEN, undefined);
    assert.equal(env.NPM_OTP, undefined);
    assert.equal(npmrcFor(TOKEN), `//registry.npmjs.org/:_authToken=${TOKEN}\n`);
  });
});

describe("publishFailureMessage", () => {
  it("publish com 2FA sem NPM_OTP diz como passar o código", () => {
    const message = publishFailureMessage("npm error code EOTP", false);
    assert.match(message, /NPM_OTP=<código do autenticador> make release:publish/);
  });

  it("código recusado pede outro", () => {
    assert.match(publishFailureMessage("EOTP", true), /gere outro/);
  });
});

describe("releasePublish", () => {
  const make = (overrides = {}) => {
    const calls = { publish: 0, out: [], err: [] };
    const deps = {
      readState: () => ready,
      confirm: async () => true,
      publish: () => (calls.publish++, { status: 0, output: "" }),
      isLive: async () => true,
      hasOtp: false,
      log: (m) => calls.out.push(m),
      error: (m) => calls.err.push(m),
      ...overrides,
    };
    return { calls, deps };
  };

  it("recusa antes de qualquer efeito: não confirma nem publica", async () => {
    let asked = false;
    const { calls, deps } = make({
      readState: () => ({ ...ready, dirty: true }),
      confirm: async () => ((asked = true), true),
    });
    assert.equal(await releasePublish(deps), 1);
    assert.equal(calls.publish, 0);
    assert.equal(asked, false);
    assert.match(calls.err.join("\n"), /recusada, nada foi feito/);
  });

  it("sem confirmação não publica e sai com 2 (o make não marca a tag)", async () => {
    const { calls, deps } = make({ confirm: async () => false });
    assert.equal(await releasePublish(deps), 2);
    assert.equal(calls.publish, 0);
  });

  it("publica e confere no registry", async () => {
    const { calls, deps } = make();
    assert.equal(await releasePublish(deps), 0);
    assert.equal(calls.publish, 1);
  });

  it("2FA sem NPM_OTP: falha do publish diz como passar o código e sai com 1", async () => {
    const { calls, deps } = make({ publish: () => ({ status: 1, output: "npm error code EOTP" }) });
    assert.equal(await releasePublish(deps), 1);
    assert.match(calls.err.join("\n"), /falta o NPM_OTP/);
  });

  it("versão que não aparece no registry não libera a tag", async () => {
    const { deps } = make({ isLive: async () => false });
    assert.equal(await releasePublish(deps), 1);
  });
});
