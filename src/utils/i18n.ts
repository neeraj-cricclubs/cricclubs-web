import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { Platform } from "react-native";
import * as RNLocalize from "react-native-localize";
import en from "./locale/en.json";
import es from "./locale/es.json";
import fi from "./locale/fi.json";
import hi from "./locale/hi.json";

// Add all languages here
const resources = {
  en: { translation: en },
  fi: { translation: fi },
  hi: { translation: hi },
  es: { translation: es },
};

if (Platform.OS !== "web") {
  i18n.use(initReactI18next ?? {}).init({
    resources,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
    lng: RNLocalize.getLocales()[0].languageCode,
  });
}

export default i18n;
