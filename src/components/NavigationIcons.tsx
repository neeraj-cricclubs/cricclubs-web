import { Image } from "@gluestack-ui/themed";
import React, { ReactNode, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { newDesignColors } from "../styles/colors";

interface IconMapping {
  focused: ReactNode;
  unFocused: ReactNode;
}

interface NavigationIconsProps {
  label: string;
  isFocused: boolean;
}

const NavigationIcons = ({ label, isFocused }: NavigationIconsProps) => {
  const { t } = useTranslation();

  const iconMapping: Record<string, IconMapping> = useMemo(
    () => ({
      [t("HOME")]: {
        focused: require("../../assets/icons/home.png"),
        unFocused: require("../../assets/icons/homeOutlineFilled.png"),
      },
      [t("MY_GAMES")]: {
        focused: require("../../assets/icons/trophy-fill.png"),
        unFocused: require("../../assets/icons/trophyOutlineFilled.png"),
      },
      [t("INTERNATIONAL")]: {
        focused: require("../../assets/icons/flash.png"),
        unFocused: require("../../assets/icons/flashOutlineFilled.png"),
      },
      [t("CHAT")]: {
        focused: require("../../assets/icons/message.png"),
        unFocused: require("../../assets/icons/chatOutlineFilled.png"),
      },
      [t("SCORE")]: {
        focused: require("../../assets/icons/editOutline.png"),
        unFocused: require("../../assets/icons/editOutline.png"),
      },
      [t("STREAM")]: {
        focused: require("../../assets/icons/video.png"),
        unFocused: require("../../assets/icons/video.png"),
      },
    }),
    [t]
  ); // Rerun mapping when language changes

  const iconEntry = iconMapping?.[label];
  if (!iconEntry) return null;

  return isFocused ? (
    <Image
      source={iconMapping[label].focused}
      h={24}
      w={24}
      alt=""
      tintColor={newDesignColors.primaryColor}
    />
  ) : (
    <Image
      source={iconMapping[label].unFocused}
      h={24}
      w={24}
      alt=""
      tintColor={newDesignColors.primaryColor}
    />
  );
};

export default NavigationIcons;
