// Ponte interna entre o `toast` do kit e o sonner. O sonner (~15 KB gzip) só
// é baixado, por `import()`, no primeiro toast: quem importa o `KitProvider`
// ou o `toast` não o leva no pacote inicial. Enquanto ele não chega, os
// pedidos esperam aqui e são entregues na ordem; o sonner os reaplica ao
// `Toaster` que se inscrever depois (`Observer.subscribe`).
import type { ReactElement } from "react";

type SonnerModule = typeof import("sonner");

/** Id de um toast: o do chamador ou o que a ponte gerou. */
export type BridgeToastId = string | number;

/** O que o kit entrega ao `toast.custom` do sonner, já com o id decidido. */
export interface BridgeToastData {
  id: BridgeToastId;
  duration?: number;
  dismissible: boolean;
  className?: string;
  onAutoClose: () => void;
  onDismiss: () => void;
}

interface PendingToast {
  render: (id: BridgeToastId) => ReactElement;
  data: BridgeToastData;
}

let sonner: SonnerModule | undefined;
let loading: Promise<void> | undefined;
// Pedidos feitos antes de o sonner chegar, na ordem; um por id (o mesmo id
// troca o conteúdo no lugar, como o sonner faria).
const pending: PendingToast[] = [];
let requested = false;
const requestListeners = new Set<() => void>();
let lastId = 0;

function flush(module: SonnerModule) {
  for (const { render, data } of pending.splice(0)) module.toast.custom(render, data);
}

function load(): Promise<void> {
  loading ??= import("sonner").then(
    (module) => {
      sonner = module;
      flush(module);
    },
    (error: unknown) => {
      // A falha não derruba o app: avisa, larga os pedidos e deixa o próximo
      // `toast()` tentar de novo (a rede pode ter voltado).
      loading = undefined;
      pending.splice(0);
      console.error("toast: não foi possível baixar o sonner; o toast não aparece.", error);
    },
  );
  return loading;
}

function markRequested() {
  if (requested) return;
  requested = true;
  for (const listener of requestListeners) listener();
}

/**
 * Baixa o sonner antes do primeiro toast; depois dele, as chamadas vão direto
 * ao sonner, sem fila. Os testes chamam no `beforeAll` (pelo `preloadToaster`).
 */
export function preloadSonner(): Promise<void> {
  return sonner ? Promise.resolve() : load();
}

/** Já houve algum pedido de toast? É quando o host passa a desenhar o `Toaster`. */
export function isToastRequested(): boolean {
  return requested;
}

/** Avisa quando chega o primeiro pedido de toast; devolve a função que cancela. */
export function subscribeToastRequest(listener: () => void): () => void {
  requestListeners.add(listener);
  return () => {
    requestListeners.delete(listener);
  };
}

/**
 * O `toast.custom` do sonner, com o id devolvido na hora: sem `id`, a ponte
 * gera um (único e estável) e o envia ao sonner. Antes de o sonner chegar, o
 * pedido espera na fila e é entregue na ordem; a duração conta a partir de
 * quando o toast aparece (o cronômetro é do cartão do sonner, montado no host).
 */
export function showSonnerToast(
  render: (id: BridgeToastId) => ReactElement,
  data: Omit<BridgeToastData, "id"> & { id?: BridgeToastId },
): BridgeToastId {
  const id = data.id ?? `kit-toast-${++lastId}`;
  const full: BridgeToastData = { ...data, id };
  markRequested();
  if (sonner) return sonner.toast.custom(render, full);
  const index = pending.findIndex((entry) => entry.data.id === id);
  if (index >= 0) pending[index] = { render, data: full };
  else pending.push({ render, data: full });
  void load();
  return id;
}

/**
 * O `toast.dismiss` do sonner. Antes de ele chegar, o toast ainda não existe
 * lá: sai da fila e dá o `onDismiss` dele, como se tivesse sido dispensado na
 * tela. Sem id, vale para todos.
 */
export function dismissSonnerToast(id?: BridgeToastId): BridgeToastId {
  if (sonner) return sonner.toast.dismiss(id) as BridgeToastId;
  const index = id === undefined ? 0 : pending.findIndex((entry) => entry.data.id === id);
  const count = id === undefined ? pending.length : index >= 0 ? 1 : 0;
  for (const { data } of pending.splice(Math.max(index, 0), count)) data.onDismiss();
  return id as BridgeToastId;
}
