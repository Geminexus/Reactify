import { Skeleton } from "@geminexus/reactify";

export default function ProductGridLoading() {
  return (
    // Os blocos saem como irmãos: a grade de fora dá as colunas e o espaço.
    <div
      role="status"
      aria-label="Carregando produtos"
      className="grid w-full max-w-xl grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4"
    >
      <Skeleton count={6} className="h-32 rounded-lg" />
    </div>
  );
}
