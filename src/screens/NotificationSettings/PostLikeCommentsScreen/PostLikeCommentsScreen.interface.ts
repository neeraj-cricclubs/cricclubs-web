import { t } from "i18next";
import { PreferenceKey } from "../../../interfaces/NotificationInterface";
import { OptionValueItem } from "../ConnectionsFollowersScreen/ConnectionsFollowersScreen.interface";

export const commonOptions: OptionValueItem[] = [
  { label: t("OFF"), value: "off" },
  { label: t("FROM_PEOPLE_I_AM_CONNECTED_OR_FOLLOWING"), value: "friends" },
  { label: t("FROM_EVERYONE"), value: "all" },
];

export const postOptions: OptionValueItem[] = [
  { label: t("OFF"), value: "off" },
  { label: t("FROM_PEOPLE_I_AM_CONNECTED"), value: "friends" },
  { label: t("FROM_PEOPLE_I_AM_CONNECTED_OR_FOLLOWING"), value: "all" },
];

interface OptionDataItem {
  title: string;
  options: OptionValueItem[];
  key: PreferenceKey;
}

export const optionsData: OptionDataItem[] = [
  { title: t("POSTS"), options: postOptions, key: "posts" },
  { title: t("LIKES"), options: commonOptions, key: "likes" },
  { title: t("COMMENTS"), options: commonOptions, key: "comments" },
  {
    title: t("COMMENTS_LIKES_REPLIES"),
    options: commonOptions,
    key: "commentLikesandReplies",
  },
];
