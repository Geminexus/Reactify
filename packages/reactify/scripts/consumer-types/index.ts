// Consumidor mínimo dos tipos publicados: importa pelo nome do pacote, que o
// `exports` resolve para o `dist`. Compila com `moduleResolution` `nodenext` e
// `bundler` (`make test:types-consumer`), sem `skipLibCheck`.
import { Button, type ButtonProps } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { Badge } from "@geminexus/reactify/primitives/badge";
import { applyMask, cn } from "@geminexus/reactify/helpers";
import { KitProvider, useKit } from "@geminexus/reactify/lib/kit-provider";
import { ThemedDocsContainer } from "@geminexus/reactify/storybook/docs-container";

export const masked: string = applyMask("52998224725", "cpf");
export const classes: string = cn("px-2", "px-4");
export const props: ButtonProps = { children: "Salvar" };
export const button: typeof Button = Button;
export const provider: typeof KitProvider = KitProvider;
export const kit: typeof useKit = useKit;

// Tipo resolvido de verdade, não `any`: o erro abaixo precisa acontecer.
// @ts-expect-error applyMask devolve string.
export const wrong: number = applyMask("52998224725", "cpf");

// Os mesmos componentes que o playground usa (apps/playground).
export const card: typeof Card = Card;
export const formBuilder: typeof FormBuilder = FormBuilder;
export const badge: typeof Badge = Badge;

// Bloco da vitrine com CSS de efeito no JS: o `.d.ts` não pode importar o `.css`.
export const docsContainer: typeof ThemedDocsContainer = ThemedDocsContainer;
