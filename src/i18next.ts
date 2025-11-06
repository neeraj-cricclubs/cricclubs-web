import en from "../src/utils/locale/en.json";

function translate(key: string): string {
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

export const t = translate;

export const i18n = {
  changeLanguage: () => Promise.resolve(), // placeholder
  language: "en",
};

export default {
  t,
  i18n,
};
