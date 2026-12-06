import { Button, Col, Row, SelectField, TextField } from "@geminexus/reactify";
import { PlusIcon, SearchIcon } from "lucide-react";

export default function Colunas() {
  return (
    <div className="flex w-full flex-col gap-8">
      {/* Sem span, a busca ocupa o que sobra; `cols="auto"` mede o botão. */}
      <Row gap="sm" align="end">
        <Col>
          <TextField
            label="Buscar pedidos"
            placeholder="Cliente, código ou cidade"
            prependIcon={<SearchIcon aria-hidden />}
          />
        </Col>
        <Col cols="auto">
          <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
            Novo pedido
          </Button>
        </Col>
      </Row>

      {/* A partir de 768px (`md`), rótulo à esquerda (3) e campos à direita (9). */}
      <Row gap="md">
        <Col cols={12} md={3}>
          <p className="m-0 font-semibold">Aviso de entrega</p>
          <p className="m-0 text-meta text-muted-foreground">Quando o cliente recebe o e-mail.</p>
        </Col>
        <Col cols={12} md={9}>
          <Row gap="md">
            <Col cols={12} sm={6}>
              <SelectField
                label="Enviar"
                defaultValue="saida"
                options={[
                  { value: "saida", label: "Na saída do depósito" },
                  { value: "vespera", label: "Na véspera da entrega" },
                ]}
              />
            </Col>
            <Col cols={12} sm={6}>
              <TextField label="Cópia para" defaultValue="logistica@bompreco.example.com" />
            </Col>
          </Row>
        </Col>
        {/* `offset` alinha os botões com os campos, só a partir de `md`. */}
        <Col cols={12} md={9} offset={{ md: 3 }}>
          <div className="flex flex-wrap gap-2">
            <Button variant="flat" color="primary">
              Salvar aviso
            </Button>
            <Button>Enviar um teste</Button>
          </div>
        </Col>
      </Row>
    </div>
  );
}
