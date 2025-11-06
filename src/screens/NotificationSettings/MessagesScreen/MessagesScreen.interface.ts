import { t } from "i18next";
import {
  baseOptions,
  OptionDataItem,
} from "../ConnectionsFollowersScreen/ConnectionsFollowersScreen.interface";

export const optionsData: OptionDataItem[] = [
  { title: t("MESSAGES"), options: baseOptions, key: "messages" },
  { title: t("GROUP_MESSAGES"), options: baseOptions, key: "groupMessages" },
  {
    title: t("GROUP_NOTIFICATIONS"),
    options: baseOptions,
    key: "groupNotifications",
  },
];
