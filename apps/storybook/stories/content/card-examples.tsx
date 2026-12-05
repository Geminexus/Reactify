import { ImageOffIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { cn } from "@geminexus/reactify/helpers";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { productImage } from "./product-card.fixtures";

/*
 * Conteúdo dos exemplos do Card na vitrine (fora do `dist`): o miolo das
 * stories mais longas, para o arquivo de stories ficar só com os casos.
 */

export const summary = (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
    <dt className="text-muted-foreground">Depósito</dt>
    <dd>Centro de distribuição Sul</dd>
    <dt className="text-muted-foreground">Em estoque</dt>
    <dd className="tabular-nums">1.248 unidades</dd>
    <dt className="text-muted-foreground">Valor</dt>
    <dd className="tabular-nums">R$ 86.420,00</dd>
  </dl>
);

export const stockActions = (
  <>
    <Button variant="text">Ver movimentações</Button>
    <Button variant="flat" color="primary">
      Repor estoque
    </Button>
  </>
);

/**
 * Mídia encostada no padding do cartão: segue a regra do raio aninhado, o raio
 * do quadro menos o padding da densidade, com o `xs` como piso.
 */
const insetRadiusClass =
  "rounded-[max(var(--radius-xs),calc(var(--radius-xl)-var(--density-block-padding)))]";

/** Imagem dentro do conteúdo, encostada no padding (story "Com imagem"). */
export const insetImageContent = (
  <div className="flex flex-col gap-3">
    <img
      src={productImage("luminaria")}
      alt="Luminária de mesa com cúpula amarela"
      className={cn("aspect-video w-full object-cover", insetRadiusClass)}
    />
    <p className="text-ui text-pretty">
      Braço de alumínio com duas articulações e cúpula giratória. Lâmpada LED inclusa.
    </p>
    <span className="text-title">R$ 189,00</span>
  </div>
);

/** Quadro neutro no lugar da imagem que falta (story "Sem imagem"). */
export const missingImageContent = (
  <div className="flex flex-col gap-3">
    <div
      aria-hidden
      className={cn(
        "flex aspect-video items-center justify-center bg-linear-to-br from-secondary to-muted text-muted-foreground",
        insetRadiusClass,
      )}
    >
      <ImageOffIcon className="size-10" />
    </div>
    <p className="text-meta text-muted-foreground">Imagem ainda não cadastrada.</p>
    <span className="text-title">R$ 29,90</span>
  </div>
);

/** Texto e ações longos (story "Texto longo"). */
export const longText = {
  children: (
    <p className="max-w-[70ch] text-ui text-pretty">
      A contagem cobre os 14 corredores do depósito, incluindo a área de quarentena. Os lotes com
      validade abaixo de 30 dias saem para a lista de promoção; os avariados seguem para a devolução
      ao fornecedor, com foto e número da nota fiscal de entrada. A divergência acima de 2% em
      qualquer corredor pede uma segunda contagem, feita por outra pessoa da equipe.
    </p>
  ),
  actions: (
    <>
      <Button variant="text">Baixar planilha de contagem</Button>
      <Button variant="outlined" color="neutral">
        Atribuir corredores
      </Button>
      <Button variant="flat" color="primary">
        Iniciar inventário
      </Button>
    </>
  ),
};

/** Conteúdo e ações da fatura (story "Customizado"). */
export const invoice = {
  children: (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
      <dt className="text-muted-foreground">Itens</dt>
      <dd className="tabular-nums">42 produtos</dd>
      <dt className="text-muted-foreground">Total</dt>
      <dd className="tabular-nums">R$ 18.930,40</dd>
      <dt className="text-muted-foreground">Situação</dt>
      <dd>Aguardando pagamento</dd>
    </dl>
  ),
  actions: (
    <>
      <Button variant="text">Baixar PDF</Button>
      <Button variant="outlined" color="neutral">
        Enviar segunda via
      </Button>
      <Button variant="flat" color="primary">
        Registrar pagamento
      </Button>
    </>
  ),
};

/** Duas seções `plain` empilhadas, separadas por fio (story "Plano como seção"). */
export function PlainSections() {
  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <Card
        variant="plain"
        headingLevel={2}
        title="Dados do produto"
        subtitle="Nome, código e categoria que aparecem no catálogo."
        headerActions={
          <Button variant="outlined" color="neutral">
            Editar
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ui">
          <dt className="text-muted-foreground">Nome</dt>
          <dd>Caneca de cerâmica 350 ml</dd>
          <dt className="text-muted-foreground">SKU</dt>
          <dd className="font-mono">CAN-350</dd>
        </dl>
      </Card>
      <Card
        variant="plain"
        headingLevel={2}
        title="Integração com os sistemas financeiros das filiais da região Centro-Oeste e conciliação dos extratos"
        subtitle="Atualizados a cada venda, com conferência diária pela equipe de faturamento das filiais."
        headerActions={
          <>
            <Button variant="text">Exportar histórico</Button>
            <Button variant="outlined" color="neutral">
              Repor estoque
            </Button>
          </>
        }
        className="border-t border-border pt-5"
      >
        <p className="text-body">R$ 39,90 · 214 unidades em 2 depósitos</p>
      </Card>
    </div>
  );
}
