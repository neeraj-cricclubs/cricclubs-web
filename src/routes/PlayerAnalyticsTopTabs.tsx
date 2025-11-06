import { t } from "i18next";
import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { getPlayerActiveYearsThunk } from "../api/thunks/playerAnalyticsThunk";
import { Tabs } from "../components/Tabs";
import { BatterAnalytics } from "../screens/PlayerAnalyticsScreen/BatterAnalytics";
import { BowlerAnalytics } from "../screens/PlayerAnalyticsScreen/BowlerAnalytics";
import { getSelectedPlayerId } from "../store/selector";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";

export const PlayerAnalyticsTopTabs = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);

  useEffect(() => {
    if (selectedPlayerId) {
      dispatch(getPlayerActiveYearsThunk({ playerId: selectedPlayerId }));
    }
  }, [selectedPlayerId]);

  const tabsData = [
    {
      title: t("BATTING"),
      key: "Batting",
      children: <BatterAnalytics />,
    },
    {
      title: t("BOWLING"),
      key: "Bowling",
      children: <BowlerAnalytics />,
    },
  ];

  return (
    <Tabs
      data={tabsData}
      onChangeTab={() => {}}
      defaultTab={"Batting"}
      tabsContainerStyle={{
        paddingHorizontal: 13,
        backgroundColor: newDesignColors.white,
      }}
      tabType="normal"
      activeTextColor={newDesignColors?.primaryColor}
      tabTextVariant="cardText"
    />
  );
};
