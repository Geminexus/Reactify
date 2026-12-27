import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { useSingleValue } from "./use-single-value";
import { ButtonToggle } from "../components/actions/button-toggle/button-toggle";

type Period = "7" | "30";

const periods = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
];

function Periods({ onChange }: { onChange: (value: Period | undefined) => void }) {
  const [period, setPeriod] = useState<Period | undefined>("7");
  return (
    <ButtonToggle
      label="Período"
      items={periods}
      {...useSingleValue(period, (next) => {
        setPeriod(next);
        onChange(next);
      })}
    />
  );
}

describe("useSingleValue", () => {
  it("marca o item do valor e entrega o valor simples na troca e undefined ao desmarcar", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Periods onChange={onChange} />);
    expect(screen.getByRole("button", { name: "7 dias" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "30 dias" }));
    expect(onChange).toHaveBeenLastCalledWith("30");
    expect(screen.getByRole("button", { name: "30 dias" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "30 dias" }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });
});
