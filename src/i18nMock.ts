import en from "./utils/locale/en.json";

export function useTranslation() {
  function t(key: string): string {
    const keys = key.split(".");
    let result: any = en;

    for (const k of keys) {
      if (result && k in result) {
        result = result[k];
      } else {
        return key; // fallback to the key itself
      }
    }

    return typeof result === "string" ? result : key;
  }

  return {
    t,
    i18n: {
      changeLanguage: () => Promise.resolve(), // dummy placeholder
    },
  };
}
