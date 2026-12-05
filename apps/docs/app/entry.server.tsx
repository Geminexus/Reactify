import { renderToReadableStream } from "react-dom/server";
import { ServerRouter, type EntryContext } from "react-router";

/**
 * O HTML de cada rota, no build (pré-renderização) e no dev. O site é
 * estático: a resposta espera o conteúdo inteiro (`allReady`) e sai sem
 * fronteira adiada. O padrão do React move para o fim, escondida, toda
 * fronteira de `Suspense` depois dos primeiros ~12 kB (a página de
 * componente inteira, os exemplos), e só o JS a põe no lugar.
 */
export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  if (request.method.toUpperCase() === "HEAD") {
    return new Response(null, { status: responseStatusCode, headers: responseHeaders });
  }
  let status = responseStatusCode;
  const stream = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} />,
    {
      progressiveChunkSize: Number.POSITIVE_INFINITY,
      onError(error) {
        status = 500;
        console.error(error);
      },
    },
  );
  await stream.allReady;
  responseHeaders.set("Content-Type", "text/html");
  return new Response(stream, { headers: responseHeaders, status });
}
