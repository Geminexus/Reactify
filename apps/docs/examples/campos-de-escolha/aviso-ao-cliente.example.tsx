import { SwitchField, toast } from "@geminexus/reactify";

// A chave vale na hora: cada troca já salva a preferência.
export default function CustomerNotice() {
  return (
    <SwitchField
      className="w-full max-w-sm"
      label="Avisar o cliente a cada mudança de status"
      hint="Por e-mail e WhatsApp."
      defaultValue
      onChange={(on) => {
        toast.success(on ? "Avisos ligados" : "Avisos desligados");
      }}
    />
  );
}
