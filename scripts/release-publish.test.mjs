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
  needsOtp,
  releasePlan,
  releasePublish,
} from "./release-publish.mjs";

const TOKEN = "npm_SEGREDO123";
const ready = {
  pkg: { name: "@geminexus/reactify", version: "0.1.0" },
  hasToken: true,
  branch: "main",
  dirty: false,
  untracked: [],
  tagOnOrigin: false,
  head: "h".repeat(40),
  localTagCommit: null,
  ahead: 0,
  behind: 0,
  registry: ["0.0.9"],
  npmUser: "dono",
};

describe("publishProblems", () => {
  it("libera versão nova, na main limpa e sincronizada", () => {
    assert.deepEqual(publishProblems(ready), []);
  });

  it("versão já publicada não é recusa: vira retomada ou nada a fazer", () => {
    const published = { ...ready, registry: ["0.0.9", "0.1.0"] };
    assert.deepEqual(publishProblems(published), []);
    assert.equal(releasePlan(published), "tag-only");
    assert.equal(releasePlan({ ...published, tagOnOrigin: true }), "nothing");
    assert.equal(releasePlan(ready), "publish");
  });

  it("recusa tag no origin sem a versão no npm", () => {
    const [problem] = publishProblems({ ...ready, tagOnOrigin: true });
    assert.match(problem, /tag .* já existe no origin, mas a versão não está no npm/);
  });

  it("recusa arquivo não rastreado em packages/reactify, com a lista", () => {
    const [problem] = publishProblems({
      ...ready,
      untracked: ["packages/reactify/src/a.ts", "packages/reactify/src/b.ts"],
    });
    assert.match(problem, /não rastreados em packages\/reactify.*a\.ts, .*b\.ts/);
  });

  it("recusa sem NPM_TOKEN", () => {
    const [problem] = publishProblems({ ...ready, hasToken: false, npmUser: null });
    assert.match(problem, /falta o NPM_TOKEN: rode `make release:publish`/);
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
    assert.ok(!publishArgs({ ignoreScripts: true }).some((arg) => /token|otp/i.test(arg)));
    assert.ok(publishArgs({ ignoreScripts: true }).includes("--ignore-scripts"));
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

describe("needsOtp e publishFailureMessage", () => {
  it("reconhece o EOTP do npm e a mensagem real do pnpm 11", () => {
    assert.ok(needsOtp("npm error code EOTP"));
    const pnpm =
      "[ERR_PNPM_OTP_NON_INTERACTIVE] This registry requires a classic one-time password (OTP)";
    assert.ok(needsOtp(pnpm));
    assert.ok(!needsOtp("ECONNRESET"));
  });

  it("código ausente e código recusado têm mensagens distintas", () => {
    assert.match(publishFailureMessage("ERR_PNPM_OTP_NON_INTERACTIVE", false), /não foi informado/);
    assert.match(publishFailureMessage("ERR_PNPM_OTP_NON_INTERACTIVE", true), /recusou o código/);
  });

  it("falha comum não afirma que nada foi marcado: a tag local fica até o npm view", () => {
    const message = publishFailureMessage("ECONNRESET", false);
    assert.doesNotMatch(message, /nada foi marcado/);
    assert.match(message, /tag local/);
    assert.match(message, /npm view/);
  });
});

describe("releasePublish", () => {
  const otpFail = { status: 1, output: "[ERR_PNPM_OTP_NON_INTERACTIVE] one-time password (OTP)" };
  const make = (overrides = {}) => {
    const calls = { publish: [], asked: 0, out: [], err: [] };
    const deps = {
      readState: () => ready,
      confirm: async () => true,
      publish: async (options) => (calls.publish.push(options), { status: 0, output: "" }),
      askOtp: async () => (calls.asked++, "654321"),
      isLive: async () => true,
      otp: undefined,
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
    assert.equal(calls.publish.length, 0);
    assert.equal(asked, false);
    assert.match(calls.err.join("\n"), /recusada, nada foi feito/);
  });

  it("sem confirmação não publica e sai com 2 (o make não marca a tag)", async () => {
    const { calls, deps } = make({ confirm: async () => false });
    assert.equal(await releasePublish(deps), 2);
    assert.equal(calls.publish.length, 0);
  });

  it("publica e confere no registry, sem pedir código", async () => {
    const { calls, deps } = make();
    assert.equal(await releasePublish(deps), 0);
    assert.equal(calls.publish.length, 1);
    assert.equal(calls.asked, 0);
  });

  it("conta com 2FA: pede o código só depois da falha e repete sem reconstruir", async () => {
    const results = [otpFail, { status: 0, output: "" }];
    const { calls, deps } = make({
      publish: async (o) => (calls.publish.push(o), results.shift()),
    });
    assert.equal(await releasePublish(deps), 0);
    assert.equal(calls.asked, 1);
    assert.deepEqual(calls.publish, [
      { otp: undefined, ignoreScripts: false },
      { otp: "654321", ignoreScripts: true },
    ]);
  });

  it("código recusado de novo: pergunta outra vez, com limite, e sai com 1", async () => {
    const { calls, deps } = make({ publish: async () => otpFail });
    assert.equal(await releasePublish(deps), 1);
    assert.equal(calls.asked, 3);
  });

  it("falha que não é de 2FA não pede código", async () => {
    const { calls, deps } = make({ publish: async () => ({ status: 1, output: "ECONNRESET" }) });
    assert.equal(await releasePublish(deps), 1);
    assert.equal(calls.asked, 0);
  });

  it("versão que não aparece no registry não libera a tag e orienta a retomada", async () => {
    const { calls, deps } = make({ isLive: async () => false });
    assert.equal(await releasePublish(deps), 1);
    assert.match(calls.err.join("\n"), /só marcar a tag/);
  });

  it("retomada com tag local: só confirma o push e sinaliza tag-only, sem publicar", async () => {
    const signals = [];
    const { calls, deps } = make({
      readState: () => ({ ...ready, registry: ["0.1.0"], localTagCommit: "v".repeat(40) }),
      signal: (word) => signals.push(word),
    });
    assert.equal(await releasePublish(deps), 0);
    assert.equal(calls.publish.length, 0);
    assert.deepEqual(signals, ["tag-only"]);
    assert.match(calls.out.join("\n"), /só enviar a tag/);
  });

  it("retomada sem tag local: recusa, lista os commits e deixa <commit publicado> a preencher", async () => {
    const signals = [];
    const { calls, deps } = make({
      readState: () => ({ ...ready, registry: ["0.1.0"], localTagCommit: null }),
      recentCommits: () => ["abc1234 fix(reactify) b", "def5678 fix(reactify) c"],
      signal: (word) => signals.push(word),
    });
    assert.equal(await releasePublish(deps), 1);
    assert.deepEqual(signals, []);
    const text = calls.err.join("\n");
    assert.match(text, /abc1234 fix\(reactify\) b/);
    assert.match(
      text,
      /git tag -a '@geminexus\/reactify@0\.1\.0' -m '@geminexus\/reactify@0\.1\.0' <commit publicado> && git push origin 'refs\/tags\/@geminexus\/reactify@0\.1\.0'/,
    );
  });

  it("publish normal sinaliza publishing antes e published depois", async () => {
    const order = [];
    const { deps } = make({
      signal: (word) => order.push(word),
      publish: async () => (order.push("publish"), { status: 0, output: "" }),
    });
    assert.equal(await releasePublish(deps), 0);
    assert.deepEqual(order, ["publishing", "publish", "published"]);
  });

  it("falha ao gravar o sinal depois do publish: diz que já publicou e como retomar", async () => {
    const { calls, deps } = make({
      signal: (word) => {
        if (word === "published") throw new Error("EACCES");
      },
    });
    assert.equal(await releasePublish(deps), 1);
    assert.match(calls.err.join("\n"), /foi publicado.*make release:publish/s);
  });

  it("publish que falha por 2FA recusado de vez não deixa sinal de publishing", async () => {
    const signals = [];
    const { deps } = make({ signal: (word) => signals.push(word), publish: async () => otpFail });
    assert.equal(await releasePublish(deps), 1);
    assert.deepEqual(signals, ["publishing", "none"]);
  });

  it("tag local em outro commit recusa antes de publicar", async () => {
    const { calls, deps } = make({
      readState: () => ({ ...ready, localTagCommit: "x".repeat(40) }),
    });
    assert.equal(await releasePublish(deps), 1);
    assert.equal(calls.publish.length, 0);
    assert.match(calls.err.join("\n"), /tag local .* outro commit/);
    assert.match(calls.err.join("\n"), /git tag -d /);
    assert.match(calls.err.join("\n"), /npm view/);
  });

  it("falha de rede no isLive depois do publish diz que já publicou e como retomar", async () => {
    const { calls, deps } = make({
      isLive: async () => {
        throw new Error("npm view falhou: sem resposta do registry");
      },
    });
    assert.equal(await releasePublish(deps), 1);
    assert.match(calls.err.join("\n"), /foi publicado.*make release:publish/s);
  });

  it("NPM_OTP do ambiente recusado: texto próprio, sem mandar rodar de novo", async () => {
    const results = [otpFail, { status: 0, output: "" }];
    const { calls, deps } = make({ otp: "111111", publish: async () => results.shift() });
    assert.equal(await releasePublish(deps), 0);
    assert.match(calls.out.join("\n"), /Código de 2FA recusado: digite outro/);
    assert.equal(calls.err.length, 0);
  });

  it("retomada negada sai com 2", async () => {
    const { deps } = make({
      readState: () => ({ ...ready, registry: ["0.1.0"], localTagCommit: "v".repeat(40) }),
      confirm: async () => false,
    });
    assert.equal(await releasePublish(deps), 2);
  });

  it("versão no npm e tag no origin: nada a fazer, saída 3", async () => {
    const { calls, deps } = make({
      readState: () => ({ ...ready, registry: ["0.1.0"], tagOnOrigin: true }),
    });
    assert.equal(await releasePublish(deps), 3);
    assert.equal(calls.publish.length, 0);
    assert.match(calls.out.join("\n"), /nada a fazer/);
  });
});
