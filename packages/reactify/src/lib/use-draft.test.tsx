import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDraft } from "./use-draft";

interface Preferences {
  channel: "email" | "sms";
  invoiceReminder: boolean;
  quietUntil?: Date;
}

const saved: Preferences = { channel: "email", invoiceReminder: true };

describe("useDraft", () => {
  it("editar marca dirty e reset volta à base", () => {
    const { result } = renderHook(() => useDraft(saved));
    expect(result.current.dirty).toBe(false);

    act(() => result.current.setDraft((prev) => ({ ...prev, channel: "sms" })));
    expect(result.current.draft.channel).toBe("sms");
    expect(result.current.dirty).toBe(true);

    act(() => result.current.reset());
    expect(result.current.draft).toEqual(saved);
    expect(result.current.dirty).toBe(false);
  });

  it("commit faz do rascunho a nova base", () => {
    const { result } = renderHook(() => useDraft(saved));
    act(() => result.current.setDraft({ ...saved, invoiceReminder: false }));

    act(() => result.current.commit());
    expect(result.current.dirty).toBe(false);

    act(() => result.current.reset());
    expect(result.current.draft.invoiceReminder).toBe(false);
  });

  it("editar durante o envio continua dirty depois do commit do enviado", () => {
    const { result } = renderHook(() => useDraft(saved));
    act(() => result.current.setDraft((prev) => ({ ...prev, channel: "sms" })));
    // O clique em Salvar envia o rascunho deste render.
    const sent = result.current.draft;

    act(() => result.current.setDraft((prev) => ({ ...prev, invoiceReminder: false })));
    act(() => result.current.commit(sent));

    expect(result.current.dirty).toBe(true);
    act(() => result.current.reset());
    expect(result.current.draft).toEqual(sent);
  });

  it("value novo entra quando não há alteração e não apaga a pendente", () => {
    const { result, rerender } = renderHook(({ value }) => useDraft(value), {
      initialProps: { value: saved },
    });

    rerender({ value: { ...saved, channel: "sms" } });
    expect(result.current.draft.channel).toBe("sms");
    expect(result.current.dirty).toBe(false);

    act(() => result.current.setDraft((prev) => ({ ...prev, invoiceReminder: false })));
    rerender({ value: { channel: "email", invoiceReminder: true } });
    expect(result.current.draft).toEqual({ channel: "sms", invoiceReminder: false });
    expect(result.current.dirty).toBe(true);

    act(() => result.current.reset());
    expect(result.current.draft).toEqual({ channel: "email", invoiceReminder: true });
  });

  it("a mesma data num Date novo não conta como alteração", () => {
    const quietUntil = "2026-12-20T08:00:00.000Z";
    const { result } = renderHook(() =>
      useDraft<Preferences>({ ...saved, quietUntil: new Date(quietUntil) }),
    );

    act(() => result.current.setDraft((prev) => ({ ...prev, quietUntil: new Date(quietUntil) })));

    expect(result.current.dirty).toBe(false);
  });
});
