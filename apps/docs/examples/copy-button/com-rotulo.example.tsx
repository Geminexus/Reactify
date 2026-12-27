import { CopyButton } from "@geminexus/reactify";

export default function WithLabel() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton value="BR482715930PT">Copiar código</CopyButton>
      <CopyButton value="BR482715930PT" variant="outlined" size="md">
        Copiar código
      </CopyButton>
      <CopyButton value="BR482715930PT" variant="flat" color="primary" size="lg">
        Copiar código
      </CopyButton>
    </div>
  );
}
