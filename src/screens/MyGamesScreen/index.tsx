import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import React, { memo, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { SwiperTabs, SwiperTabsMethods } from "../../components/SwiperTabs";
import { LEAGUES, MATCHES, SCHEDULE, TEAMS } from "../../utils/strings";
import { LeaguesScreen } from "./LeaguesScreen";
import { MatchesScreen } from "./MatchesScreen";
import { ScheduleScreen } from "./ScheduleScreen";
import { TeamsScreen } from "./TeamsScreen";

export type MyGamesTabParamList = {
  [LEAGUES]: undefined;
  [SCHEDULE]: undefined;
  [MATCHES]: undefined;
  [TEAMS]: undefined;
};

const Tab = createMaterialTopTabNavigator<MyGamesTabParamList>();

const screenIndexObj = {
  [LEAGUES]: 0,
  [SCHEDULE]: 1,
  [MATCHES]: 2,
  [TEAMS]: 3,
};

export const MyGamesScreen = memo(({ route }) => {
  const { t, i18n } = useTranslation();

  const swiperTabsRef = useRef<SwiperTabsMethods>();

  const tabs = useMemo(() => {
    return [
      { label: t("LEAGUES"), component: <LeaguesScreen /> },
      { label: t("SCHEDULE"), component: <ScheduleScreen /> },
      { label: t("MATCHES"), component: <MatchesScreen /> },
      { label: t("TEAMS"), component: <TeamsScreen /> },
    ];
  }, [t, i18n]);

  // useEffect(() => {
  //   const screen = route?.params?.screen;
  //   if (screen) {
  //     swiperTabsRef?.current?.changeActiveIndex(screenIndexObj?.[screen]);
  //   }
  // }, [route]);

  return (
    // <Tab.Navigator
    //   tabBar={(props) => <MyTabBar {...props} />}
    //   screenOptions={{
    //     lazy: true,
    //     lazyPreloadDistance: 1, // Preloads one tab ahead to minimize delay
    //   }}
    // >
    //   <Tab.Screen
    //     name={LEAGUES}
    //     component={LeaguesScreen}
    //     options={{ lazy: true }}
    //   />
    //   <Tab.Screen
    //     name={SCHEDULE}
    //     component={ScheduleScreen}
    //     options={{ lazy: true }}
    //   />
    //   <Tab.Screen
    //     name={MATCHES}
    //     component={MatchesScreen}
    //     options={{ lazy: true }}
    //   />
    //   <Tab.Screen
    //     name={TEAMS}
    //     component={TeamsScreen}
    //     options={{ lazy: true }}
    //   />
    // </Tab.Navigator>
    <SwiperTabs
      tabs={tabs}
      ref={swiperTabsRef}
      initialTab={screenIndexObj?.[route?.params?.screen]}
      // Header={<View h={200} w={"100%"} bg={"$red100"}></View>}
    />
  );
});
