type Tracked<T> = Promise<T> & { status?: "pending" | "fulfilled" | "rejected"; value?: T };

/**
 * Marca o estado na promessa (`status` e `value`), como o `use` do React lê:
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
    () => {
      tracked.status = "rejected";
    },
  );
  return tracked;
}
