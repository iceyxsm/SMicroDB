import { createSignal } from "solid-js";
import en from "./locales/en";

type Locale = typeof en;
type LocaleKey = keyof Locale;

const [currentLocale, setCurrentLocale] = createSignal<Locale>(en);
const [localeName, setLocaleName] = createSignal("en");

export function t(key: LocaleKey): string {
  return currentLocale()[key] ?? key;
}

export async function setLocale(locale: string) {
  try {
    const mod = await import(`./locales/${locale}.ts`);
    setCurrentLocale(mod.default);
    setLocaleName(locale);
  } catch {
    console.warn(`Locale "${locale}" not found, falling back to English`);
  }
}

export { localeName };
