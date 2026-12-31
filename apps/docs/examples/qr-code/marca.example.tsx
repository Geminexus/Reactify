import { QrCode } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

export default function Marca() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {/* Com `icon`, o nível sobe sozinho para Q: a correção cobre o centro tapado. */}
      <QrCode
        value="https://loja.example.com/cardapio"
        size={176}
        label="Código QR do cardápio da Loja Centro"
        icon={<StoreIcon aria-hidden />}
      />
      {/* As cores da marca: módulo escuro sobre fundo claro, sempre. */}
      <QrCode
        value="https://loja.example.com/cardapio"
        size={176}
        color="#102a5c"
        background="#f4f8ff"
        label="Código QR do cardápio, nas cores da loja"
        icon={<StoreIcon aria-hidden />}
      />
    </div>
  );
}
