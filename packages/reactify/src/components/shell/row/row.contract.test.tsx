import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Col, Container, containerStates, Row } from "./row";

// `Row`, `Col` e `Container` não têm partes: a guarda cobre a raiz.
describePieceContract({
  name: "Row",
  slot: "row",
  parts: [],
  // As `Col` de dentro têm a guarda delas.
  subpieceSlots: ["col"],
  render: (probe) => (
    <Row
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      gap={{ base: "sm", md: "lg" }}
      align="center"
      justify="between"
    >
      <Col cols={6}>Pedidos</Col>
      <Col cols={6}>Clientes</Col>
    </Row>
  ),
});

describePieceContract({
  name: "Col",
  slot: "col",
  parts: [],
  render: (probe) => (
    <Row>
      <Col
        {...probe}
        ref={probe.ref as RefObject<HTMLDivElement | null>}
        cols={{ base: 12, md: 6 }}
        offset={1}
        order="last"
        alignSelf="center"
      >
        Pedidos
      </Col>
    </Row>
  ),
});

describePieceContract({
  name: "Container",
  slot: "container",
  parts: [],
  states: containerStates,
  render: (probe) => (
    <Container {...probe} ref={probe.ref as RefObject<HTMLDivElement | null>} width="narrow">
      Pedidos
    </Container>
  ),
});
