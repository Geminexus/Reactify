import { SecretField } from "@geminexus/reactify";

export default function PortalPassword() {
  return (
    <SecretField
      className="w-full max-w-sm"
      label="Senha do portal do cliente"
      revealable
      hint="Pelo menos 8 caracteres."
    />
  );
}
