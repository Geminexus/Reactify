import { PassThrough } from "node:stream";
import { createElement, type ComponentType, type ReactNode } from "react";
import { prerenderToNodeStream } from "react-dom/static";

/**
 * Desenha o exemplo no servidor, esperando tudo o que ele suspende, e lança
 * quando ele quebra, dizendo o id e o erro. A rota `/_exemplo/<id>` desenha
 * só no navegador: sem esta conferência no loader (que roda na
 * pré-renderização), um exemplo que quebra ao desenhar passaria pelo build,
 * como um arquivo que a página só mostra em código (o modo schema dos
 * campos). O erro dentro de um `Suspense` conta também: no HTML ele viraria
 * o fallback, calado. `wrap` monta o que o exemplo lê do app (o `KitProvider`).
 *
 * @example
 * await assertExampleRenders("button-acoes-do-pedido", AcoesDoPedido, (node) => <KitProvider>{node}</KitProvider>);
 */
export async function assertExampleRenders(
  id: string,
  component: ComponentType,
  wrap: (node: ReactNode) => ReactNode = (node) => node,
): Promise<void> {
  const errors: unknown[] = [];
  const fail = (error: unknown): never => {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Exemplo "${id}" (examples/<slug>/<nome>.example.tsx) quebra ao desenhar: ${message}`,
      { cause: error },
    );
  };
  try {
    const { prelude } = await prerenderToNodeStream(wrap(createElement(component)), {
      onError: (error) => {
        errors.push(error);
      },
    });
    // O HTML não serve a ninguém: só o desenho importa.
    prelude.pipe(new PassThrough()).resume();
  } catch (error) {
    fail(error);
  }
  if (errors.length > 0) fail(errors[0]);
}
