import { Card, Col, Row } from "@geminexus/reactify";

import { ConventionalSignup } from "./convencional";
import { SchemaSignup } from "./por-schema";

// O mesmo cadastro, o mesmo schema e o mesmo desenho de campo nos dois modos.
export default function SideBySide() {
  return (
    <Row gap="md" className="p-4">
      <Col cols={{ base: 12, md: 6 }}>
        <Card title="Por schema" subtitle="FormBuilder">
          <SchemaSignup />
        </Card>
      </Col>
      <Col cols={{ base: 12, md: 6 }}>
        <Card title="Convencional" subtitle="Campos soltos e useForm">
          <ConventionalSignup />
        </Card>
      </Col>
    </Row>
  );
}
