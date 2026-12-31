import { describeFieldContract } from "../../../test/field-contract";
import { mentionsFieldParts, mentionsFieldStates } from "../field-types";
import { MentionsField } from "./mentions-field";

const team = [
  { value: "ana", label: "Ana Lima" },
  { value: "bruno", label: "Bruno Costa" },
];

describeFieldContract({
  name: "MentionsField",
  slot: "mentions-field",
  parts: mentionsFieldParts,
  states: mentionsFieldStates,
  render: (probe) => (
    <MentionsField
      {...probe}
      label="Comentário"
      options={team}
      defaultValue="Oi, @[Ana Lima](ana), pode conferir?"
      clearable
      counter={200}
      hint="Use @ para chamar alguém"
    />
  ),
  extra: [
    () => (
      <MentionsField label="Comentário" options={team} defaultValue="@[Ana Lima](ana)" readonly />
    ),
  ],
});
