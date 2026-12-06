import { ButtonToggle, KitDefaults } from "@geminexus/reactify";
import { useState } from "react";

import { appDefaults } from "./padroes";
import { OrdersScreen } from "./tela";

const choices = [
  { value: "kit", label: "Padrões do kit" },
  { value: "app", label: "Padrões do app" },
];

const kitOnly: KitDefaults = {};

export default function AppDefaults() {
  const [choice, setChoice] = useState(["app"]);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Padrões em vigor"
        items={choices}
        value={choice}
        onValueChange={setChoice}
        mandatory
      />
      {/* A tela é a mesma: só os padrões em volta mudam. */}
      <KitDefaults value={choice[0] === "app" ? appDefaults : kitOnly}>
        <OrdersScreen />
      </KitDefaults>
    </div>
  );
}
