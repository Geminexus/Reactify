// A hora do dia em partes e a leitura e a escrita dela, guardada (24 horas) e
// mostrada (o relógio em vigor). Puro, dividido entre o campo de hora e o de
// data e hora. Interno.

/** A hora do dia em partes; o campo só fala isto por dentro. */
export interface Clock {
  hour: number;
  minute: number;
  second: number;
}

/** Como a hora aparece e se digita: o relógio (12 ou 24 horas) e os segundos. */
export interface ClockFormat {
  hour12: boolean;
  seconds: boolean;
}

export const DAY_SECONDS = 24 * 60 * 60;

export const storedPattern = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

/** Lê o valor guardado (`"HH:mm"` ou `"HH:mm:ss"`, 24 horas); outro texto não é hora. */
export function readStored(value: unknown): Clock | undefined {
  if (typeof value !== "string") return undefined;
  const match = storedPattern.exec(value);
  if (!match) return undefined;
  return { hour: Number(match[1]), minute: Number(match[2]), second: Number(match[3] ?? 0) };
}

export const pad = (part: number) => String(part).padStart(2, "0");

/** Grava a hora como o valor do campo: sempre 24 horas, com segundos só se pedidos. */
export function writeStored(clock: Clock, seconds: boolean): string {
  const base = `${pad(clock.hour)}:${pad(clock.minute)}`;
  return seconds ? `${base}:${pad(clock.second)}` : base;
}

export const secondsOf = (clock: Clock) => clock.hour * 3600 + clock.minute * 60 + clock.second;

export function clockOf(total: number): Clock {
  const wrapped = ((total % DAY_SECONDS) + DAY_SECONDS) % DAY_SECONDS;
  return {
    hour: Math.floor(wrapped / 3600),
    minute: Math.floor((wrapped % 3600) / 60),
    second: wrapped % 60,
  };
}

/** A hora como a pessoa a vê e digita: "14:30" ou "02:30 PM". */
export function writeShown(clock: Clock, format: ClockFormat): string {
  const hour = format.hour12 ? clock.hour % 12 || 12 : clock.hour;
  const base = `${pad(hour)}:${pad(clock.minute)}${format.seconds ? `:${pad(clock.second)}` : ""}`;
  return format.hour12 ? `${base} ${clock.hour < 12 ? "AM" : "PM"}` : base;
}

/**
 * Lê o texto digitado. Aceita o que falta por óbvio: só a hora ("14" é
 * 14:00), os segundos ("14:30" com `seconds` é 14:30:00) e a segunda letra
 * do período ("02:30 P" é PM). No relógio de 12 horas, sem período não é
 * hora: 02:30 pode ser da manhã ou da tarde.
 */
export function parseShown(text: string, format: ClockFormat): Clock | undefined {
  const match = /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*([AP])?M?$/i.exec(text.trim());
  if (!match) return undefined;
  const [, hourText, minuteText, secondText, period] = match;
  // Minuto sem os dois algarismos ("14:3") não fecha a hora.
  if (secondText !== undefined && !format.seconds) return undefined;
  let hour = Number(hourText);
  const minute = Number(minuteText ?? 0);
  const second = Number(secondText ?? 0);
  if (minute > 59 || second > 59) return undefined;
  if (format.hour12) {
    if (!period || hour < 1 || hour > 12) return undefined;
    hour = (hour % 12) + (period.toUpperCase() === "P" ? 12 : 0);
  } else if (period || hour > 23) {
    return undefined;
  }
  return { hour, minute, second };
}

/** O texto tem todas as partes do relógio em vigor (o "M" do período pode faltar). */
export function isComplete(text: string, format: ClockFormat): boolean {
  const seconds = format.seconds ? ":\\d{2}" : "";
  const period = format.hour12 ? " [AP]M?" : "";
  return new RegExp(`^\\d{2}:\\d{2}${seconds}${period}$`).test(text);
}

export const DEFAULT_STEP_MINUTES = 30;

/**
 * Os horários de uma lista: de `from` a `to` (em segundos do dia, incluídos),
 * de `stepMinutes` em `stepMinutes` minutos.
 */
export function clockTimes(from: number, to: number, stepMinutes: number | undefined): Clock[] {
  const size =
    (stepMinutes !== undefined && stepMinutes > 0 ? stepMinutes : DEFAULT_STEP_MINUTES) * 60;
  const times: Clock[] = [];
  for (let at = from; at <= to; at += size) times.push(clockOf(at));
  return times;
}
