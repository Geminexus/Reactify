import { describePieceContract } from "../../../test/piece-contract";
import { Avatar, avatarParts, avatarStates } from "./avatar";

describePieceContract({
  name: "Avatar",
  slot: "avatar",
  parts: avatarParts,
  states: avatarStates,
  render: (probe) => (
    <Avatar
      {...probe}
      name="Maria da Silva"
      src="/fotos/maria.jpg"
      ring
      badge={<span className="block size-2.5 rounded-full bg-state-success-solid" />}
    />
  ),
  extra: [
    () => <Avatar alt="" rounded="md" />,
    () => <Avatar name="Ana Souza" href="/clientes/ana" size={56} />,
  ],
});
