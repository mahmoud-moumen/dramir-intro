import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { dict } from "./dictionary";

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState("ar");

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo(() => {
    const t = (key, vars) => {
      let s = dict[lang]?.[key] ?? dict.ar[key] ?? key;
      if (vars) {
        Object.keys(vars).forEach((k) => {
          s = String(s).replace(new RegExp(`\\{${k}\\}`, "g"), vars[k]);
        });
      }
      return s;
    };
    const pick = (obj) => (obj ? obj[lang] ?? obj.ar : "");
    return { lang, setLang, toggle: () => setLang((l) => (l === "ar" ? "en" : "ar")), t, pick, dir: lang === "ar" ? "rtl" : "ltr" };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}