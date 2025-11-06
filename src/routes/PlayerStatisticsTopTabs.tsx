import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useIsFocused } from "@react-navigation/native";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  getPlayerBattingStatsThunk,
  getPlayerBowlingStatsThunk,
  getStatsThunk,
} from "../api/thunks/playerStatisticsThunk";
import { Tabs } from "../components/Tabs";
import { PlayerBattingStatistics } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/StatisticsScreen/PlayerBattingStatistics";
import { PlayerBowlingStatistics } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/StatisticsScreen/PlayerBowlingStatistics";
import { getSelectedPlayerId, getUserDetails } from "../store/selector";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";
import { BATTING, BOWLING } from "../utils/strings";

export type PlayerStatisticsTopTabsParamList = {
  [BATTING]: {};
  [BOWLING]: {};
};

const Tab = createMaterialTopTabNavigator<PlayerStatisticsTopTabsParamList>();

export const PlayerStatisticsTopTabs = () => {
  const isFocused = useIsFocused();
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const userDetails = useSelector(getUserDetails);

  const initialRender = useRef(true);

  const [isLoading, setIsLoading] = useState(true);

  const getData = async () => {
    initialRender.current && setIsLoading(true);

    await Promise.all([
      dispatch(
        getPlayerBattingStatsThunk({ playerId: Number(selectedPlayerId) })
      ),
      dispatch(
        getPlayerBowlingStatsThunk({ playerId: Number(selectedPlayerId) })
      ),
      dispatch(getStatsThunk({ playerId: Number(selectedPlayerId) })),
    ]);

    initialRender.current = false;

    setIsLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      getData();
    }
  }, [isFocused]);

  const tabsData = [
    {
      title: t("BATTING"),
      key: "Batting",
      children: <PlayerBattingStatistics />,
    },
    {
      title: t("BOWLING"),
      key: "Bowling",
      children: <PlayerBowlingStatistics />,
    },
  ];

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={
    // <ConditionalRender
    //   condition={isLoading}
    //   ifTrue={
    //     <View h={200}>
    //       <LoaderComponent />
    //     </View>
    //   }
    //   ifFalse={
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
    //   }
    // />
    //   }
    //   ifFalse={<></>}
    // />
  );
};
