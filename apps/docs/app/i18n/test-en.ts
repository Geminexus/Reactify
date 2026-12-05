import { ptBR, type SiteMessages } from "./pt-BR";

/**
 * O dicionário do idioma de teste (`en`, ligado só no build do e2e): o do
 * pt-BR com o nome do idioma, o seletor e o aviso de página sem tradução em
 * inglês, o bastante para a troca de idioma se ver. A tradução de verdade
 * troca este arquivo pelo dicionário inteiro.
 */
export const testEn: SiteMessages = {
  ...ptBR,
  languageName: "English",
  language: "Language",
  fallbackTitle: "This page has not been translated yet",
  fallbackBody: "You are reading the Portuguese version.",
};
