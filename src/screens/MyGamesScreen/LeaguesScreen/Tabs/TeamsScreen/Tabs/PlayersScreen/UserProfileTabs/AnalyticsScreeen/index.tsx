import { useIsFocused } from "@react-navigation/native";
import React from "react";
import { PlayerAnalyticsTopTabs } from "../../../../../../../../../routes/PlayerAnalyticsTopTabs";

export const AnalyticsScreeen = () => {
  const isFocused = useIsFocused();

  return (
    // <ConditionalRender
    //   condition={isFocused}
    // ifTrue={
    <PlayerAnalyticsTopTabs />
    // }
    //   ifFalse={<LoaderComponent />}
    // />
  );
};
