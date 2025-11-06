import { t } from "i18next";
import { PreferenceKey } from "../../../interfaces/NotificationInterface";

export interface OptionValueItem {
  label: string;
  value: string;
}

export interface OptionDataItem {
  title: string;
  options: OptionValueItem[];
  key: PreferenceKey;
}

export const baseOptions: OptionValueItem[] = [
  { label: t("OFF"), value: "off" },
  { label: t("ON"), value: "on" },
];

export const optionsData: OptionDataItem[] = [
  {
    title: t("CONNECTION_REQUESTS"),
    options: baseOptions,
    key: "connections",
  },
  {
    title: t("FOLLOWING"),
    options: baseOptions,
    key: "followers",
  },
];
