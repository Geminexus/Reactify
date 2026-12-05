type Tracked<T> = Promise<T> & {
  status?: "pending" | "fulfilled" | "rejected";
  value?: T;
  reason?: unknown;
};

/**
 * Marca o estado na promessa (`status`, `value` e `reason`), como o `use` do
 * React lê (na rejeição, ele lança o `reason`):
 * a promessa já resolvida (o loader esperou por ela) não suspende de novo, e
 * a página pré-renderizada sai inteira, sem o conteúdo em streaming.
 */
export function track<T>(promise: Promise<T>): Promise<T> {
  const tracked = promise as Tracked<T>;
  if (tracked.status) return tracked;
  tracked.status = "pending";
  tracked.then(
    (value) => {
      tracked.status = "fulfilled";
      tracked.value = value;
    },
    (reason: unknown) => {
      tracked.status = "rejected";
      tracked.reason = reason;
    },
  );
  return tracked;
}
