/**
 * `Omit` por membro da união: o `Omit` comum junta a união e perde o
 * discriminante (`onSelect` x `href`). Interno.
 */
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
