import { t } from "i18next";

export const availablityData = [
  {
    title: t("AVAILABLE"),
    value: "A",
    image: require("../../../assets/icons/tickGreen.png"),
    imageHeight: 7,
    imageWidth: 11,
  },
  {
    title: t("NOT_AVAILABLE"),
    value: "NA",
    image: require("../../../assets/icons/crossInnerIcon.png"),
    imageHeight: 7,
    imageWidth: 7,
  },
  {
    title: t("NOT_SURE"),
    value: "NS",
    image: require("../../../assets/icons/questionMarkInner.png"),
    imageHeight: 12,
    imageWidth: 7,
  },
];
