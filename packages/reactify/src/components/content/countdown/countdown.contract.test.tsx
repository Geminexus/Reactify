import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Countdown, countdownParts, countdownStates } from "./countdown";

const NOW = new Date("2026-03-09T12:00:00Z").getTime();

describePieceContract({
  name: "Countdown",
  slot: "countdown",
  parts: countdownParts,
  states: countdownStates,
  render: (probe) => (
    <Countdown
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      to={NOW + 90_061_000}
      now={NOW}
    />
  ),
  extra: [() => <Countdown to={NOW - 1000} now={NOW} completed="Promoção encerrada" />],
});
