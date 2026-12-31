import { QrCode } from "@geminexus/reactify";

export default function SemCodigo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      {/* O endereço ainda não chegou: sai o aviso, não um quadro em branco. */}
      <QrCode value="" />
      {/* 1.440 bytes não cabem no nível H (até 1.273). */}
      <QrCode value={"Fatura 318; ".repeat(120)} level="H" />
    </div>
  );
}
