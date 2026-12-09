import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WithCollisionPadding } from "./with-collision-padding";

describe("WithCollisionPadding", () => {
  it("sem prop do uso, entrega o padding da casca (5px sem casca)", () => {
    render(
      <WithCollisionPadding>
        {(padding) => <i data-testid="p">{JSON.stringify(padding)}</i>}
      </WithCollisionPadding>,
    );
    expect(JSON.parse(screen.getByTestId("p").textContent ?? "")).toMatchObject({
      top: 5,
      left: 5,
    });
  });

  it("a prop do uso vence, inclusive zero", () => {
    render(
      <WithCollisionPadding value={0}>
        {(padding) => <i data-testid="p">{JSON.stringify(padding)}</i>}
      </WithCollisionPadding>,
    );
    expect(screen.getByTestId("p")).toHaveTextContent("0");
    expect(screen.getByTestId("p").textContent).toBe("0");
  });
});
