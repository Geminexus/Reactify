import { Pagination } from "@geminexus/reactify";

export default function PageWindow() {
  return (
    <div className="flex w-full flex-col gap-5">
      <Pagination pageCount={48} defaultPage={20} />
      {/* #region janela */}
      <Pagination pageCount={48} defaultPage={20} siblings={2} boundaries={2} showEdges />
      {/* #endregion */}
    </div>
  );
}
