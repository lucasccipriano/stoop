"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import {
  translate,
  isLang,
  type Lang,
  type TranslationKey,
} from "@/lib/i18n";
import {
  useStoredValue,
  writeStoredValue,
} from "@/lib/local-storage";

const LANG_KEY = "stoops:lang";
const DEFAULT_LANG: Lang = "en";

type LanguageValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageValue | null>(null);

function parseLang(value: string | null): Lang {
  return isLang(value) ? value : DEFAULT_LANG;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Same pattern as FavoritesContext: `undefined` on the server render,
  // then the stored value once the client hydrates.
  const stored = useStoredValue<Lang>(LANG_KEY, parseLang);
  const lang = stored ?? DEFAULT_LANG;

  // Keep <html lang> in sync so screen readers and the browser
  // use the right language.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      setLang: (next: Lang) => writeStoredValue(LANG_KEY, next),
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) {
    throw new Error("useLanguage must be used inside <LanguageProvider>");
  }
  return value;
}
