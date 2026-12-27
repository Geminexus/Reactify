import { Suspense } from "react";
import type { z } from "zod";

import { lazyView, useDeferredView, type ViewOpener } from "../../lib/deferred-view";
import type { FormDialogProps } from "./form-dialog";

/**
 * As opções do `openFormDialog`: as props do `FormDialog` sem as de abrir
 * (`open`, `defaultOpen`, `onOpenChange`, `trigger`), que são da chamada. O
 * `onSubmit` é opcional: sem ele, os valores voltam pela promessa.
 */
export type OpenFormDialogOptions<S extends z.ZodObject> = Omit<
  FormDialogProps<S>,
  "open" | "defaultOpen" | "onOpenChange" | "trigger" | "onSubmit" | "ref"
> & {
  /**
   * Grava os valores com o diálogo ainda aberto: o botão fica em andamento e
   * um `FormSubmitError` lançado aqui mostra o erro do servidor nos campos.
   * Sem ele, o diálogo fecha ao validar e quem chamou grava depois.
   */
  onSubmit?: (values: z.infer<S>) => void | Promise<void>;
};

/** Um pedido de abertura, com o tipo dos valores já apagado. @internal */
export interface FormDialogRequest {
  options: OpenFormDialogOptions<z.ZodObject>;
  resolve: (values: unknown) => void;
}

// Hosts montados, na ordem de montagem; o `openFormDialog` fala com o último,
// como o `confirm()`.
const hosts: ViewOpener<FormDialogRequest>[] = [];

/**
 * Abre um `FormDialog` sem estado no app e resolve com os valores enviados,
 * ou `undefined` se a pessoa cancelar (Cancelar, X, Esc ou clique fora). É o
 * `confirm()` dos formulários: serve ao `onSelect` de uma ação, a um atalho,
 * a qualquer função. O host vem com o `KitProvider` da raiz; sem ele
 * montado, a promessa rejeita. As props são as da chamada (o diálogo aberto não acompanha
 * estado do app) e só o contexto acima do provider chega ao conteúdo: para
 * um formulário que lê contexto do app, use o `<FormDialog>` na árvore.
 *
 * @example
 * const values = await openFormDialog({
 *   title: "Novo cliente",
 *   submitLabel: "Criar cliente",
 *   schema,
 *   fields,
 *   onSubmit: (values) => api.createCustomer(values),
 * });
 * if (values) toast.success(`Cliente ${values.name} criado`);
 */
export function openFormDialog<S extends z.ZodObject>(
  options: OpenFormDialogOptions<S>,
): Promise<z.infer<S> | undefined> {
  return new Promise((resolve) => {
    const open = hosts.at(-1);
    if (!open) {
      throw new Error("openFormDialog() exige o <KitProvider> montado na raiz do app.");
    }
    open({
      options: options as unknown as OpenFormDialogOptions<z.ZodObject>,
      resolve: resolve as (values: unknown) => void,
    });
  });
}

function registerHost(open: ViewOpener<FormDialogRequest>): () => void {
  hosts.push(open);
  return () => {
    hosts.splice(hosts.indexOf(open), 1);
  };
}

// Pedido que não chega a abrir (host desmontado, módulo que não baixou):
// resolve como um cancelar, para quem aguarda não ficar pendurado.
function cancel(request: FormDialogRequest): void {
  request.resolve(undefined);
}

// O formulário (com o `Dialog`, o react-hook-form e os campos) fica num módulo
// à parte, baixado só na primeira abertura.
const FormDialogView = lazyView<FormDialogRequest>(
  () => import("./open-form-dialog-view").then((module) => module.OpenFormDialogView),
  "openFormDialog(): o formulário não carregou; o pedido resolve undefined.",
  cancel,
);

/**
 * Host do `openFormDialog()`. Quem monta é o `KitProvider` da raiz; o app
 * não monta outro. Não desenha nada até a primeira abertura.
 *
 * @internal
 */
export function FormDialogHost() {
  const { requested, connect } = useDeferredView(registerHost, cancel);
  if (!requested) return null;
  return (
    <Suspense fallback={null}>
      <FormDialogView connect={connect} />
    </Suspense>
  );
}
