import { zodResolver } from "@hookform/resolvers/zod";
import { FormSections, Page, confirm, createKitErrorMap, toast, useKit } from "@geminexus/reactify";
import { SettingsIcon } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import {
  savedSettings,
  settingsSchema,
  settingsSections,
  type StoreSettings,
} from "./configuracoes";
import { OtherPage, StoreShell, useFakeRouter } from "./loja";

function SettingsPage() {
  // #region formulario
  // O mapa de erros do kit dá as mensagens no idioma do provider.
  const { messages, locale } = useKit();
  const error = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  const form = useForm<StoreSettings>({
    resolver: zodResolver(settingsSchema, { error }),
    defaultValues: savedSettings,
  });
  // #endregion
  const save = async (settings: StoreSettings) => {
    // No app, a chamada à API.
    await new Promise((resolve) => setTimeout(resolve, 800));
    // O que foi salvo vira a nova base: a barra some.
    form.reset(settings);
    toast.success("Configurações salvas");
  };
  return (
    <Page
      title="Configurações da loja"
      icon={<SettingsIcon aria-hidden />}
      description="Mude um campo: a barra de salvar aparece no pé da tela."
      width="narrow"
      // #region barra-de-salvar
      saveBar={{
        dirty: form.formState.isDirty,
        // Salvar valida pelo schema; com erro, o foco vai ao primeiro campo.
        onSave: () => form.handleSubmit(save)(),
        onDiscard: async () => {
          const discard = await confirm({
            title: "Descartar as alterações?",
            description: "As configurações voltam ao que estava salvo.",
            confirmLabel: "Descartar",
            destructive: true,
          });
          if (discard) form.reset();
        },
      }}
      // #endregion
    >
      {/* #region secoes */}
      <form noValidate onSubmit={form.handleSubmit(save)}>
        <FormSections form={form} sections={settingsSections} headingLevel={2} />
      </form>
      {/* #endregion */}
    </Page>
  );
}

export default function StoreSettingsRecipe() {
  const { path, linkRenderer } = useFakeRouter("/configuracoes");
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {path === "/configuracoes" ? <SettingsPage /> : <OtherPage path={path} />}
    </StoreShell>
  );
}
