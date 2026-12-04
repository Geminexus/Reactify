// Avisos já emitidos: cada mensagem sai uma vez só, não a cada renderização.
const warned = new Set<string>();

/**
 * Avisa no console uma vez por mensagem, só em desenvolvimento. Em produção
 * não faz nada.
 */
export function warnOnce(message: string): void {
  if (process.env.NODE_ENV === "production") return;
  if (warned.has(message)) return;
  warned.add(message);
  console.error(message);
}

/** Avisa que uma prop foi renomeada: "<Componente>: `<antiga>` foi renomeada para `<nova>`." */
export function warnRenamedProp(component: string, from: string, to: string): void {
  warnOnce(`${component}: \`${from}\` foi renomeada para \`${to}\`.`);
}
