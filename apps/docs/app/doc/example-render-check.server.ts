import { PassThrough } from "node:stream";
import { createElement, type ComponentType, type ReactNode } from "react";
import { prerenderToNodeStream } from "react-dom/static";

/** O exemplo conferido: o id (`<slug>-<nome>`) e o arquivo, para a mensagem. */
export interface CheckedExample {
  id: string;
  /** Relativo a `apps/docs` (`examples/button/acoes-do-pedido.example.tsx`). */
  file: string;
}

export interface ExampleRenderCheckOptions {
  /** Monta o que o exemplo lê do app (o `KitProvider`). */
  wrap?: (node: ReactNode) => ReactNode;
  /** Quanto esperar pelo que o exemplo suspende; padrão 5 s. */
  timeoutMs?: number;
}

/**
 * Desenha o exemplo no servidor, esperando tudo o que ele suspende, e lança
 * quando ele quebra, dizendo o id, o arquivo e o erro. A rota
 * `/_exemplo/<id>` desenha só no navegador: sem esta conferência no loader
 * (que roda na pré-renderização), um exemplo que quebra ao desenhar passaria
 * pelo build, como um arquivo que a página só mostra em código (o modo
 * schema dos campos). O erro dentro de um `Suspense` conta também: no HTML
 * ele viraria o fallback, calado. O que suspende e não resolve em
 * `timeoutMs` também lança, em vez de travar o build.
 *
 * O limite da prova: só o render. O exemplo precisa desenhar no servidor
 * (nada de `window`, `localStorage` ou `matchMedia` no corpo do render); os
 * efeitos (`useEffect`) e os eventos não rodam aqui.
 *
 * @example
 * await assertExampleRenders({ id, file }, AcoesDoPedido, { wrap: (node) => <KitProvider>{node}</KitProvider> });
 */
export async function assertExampleRenders(
  example: CheckedExample,
  component: ComponentType,
  { wrap = (node) => node, timeoutMs = 5000 }: ExampleRenderCheckOptions = {},
): Promise<void> {
  const where = `Exemplo "${example.id}" (${example.file})`;
  const fail = (error: unknown): never => {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${where} quebra ao desenhar: ${message}`, { cause: error });
  };
  const signal = AbortSignal.timeout(timeoutMs);
  const errors: unknown[] = [];
  try {
    const { prelude } = await prerenderToNodeStream(wrap(createElement(component)), {
      signal,
      onError: (error) => {
        errors.push(error);
      },
    });
    // O HTML não serve a ninguém: só o desenho importa.
    prelude.pipe(new PassThrough()).resume();
  } catch (error) {
    if (!signal.aborted) fail(error);
  }
  if (signal.aborted) {
    throw new Error(
      `${where} suspende e não resolve em ${timeoutMs} ms: um dado (\`use\`, \`lazy\`) que nunca chega trava o desenho. Confira as promessas do exemplo.`,
    );
  }
  if (errors.length > 0) fail(errors[0]);
}
