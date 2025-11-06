import React, { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { PlayerStatsScreen } from "../../../PlayerStatsScreen";

export const SeriesPlayerStatsScreen = forwardRef(
  (
    { seriesId, fromDeepLink }: { seriesId: number; fromDeepLink?: boolean },
    ref
  ) => {
    const { t } = useTranslation();
    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      <PlayerStatsScreen
        seriesId={seriesId}
        otherStats={true}
        showSeriesDropdown={false}
        ref={ref}
        showFilterInTopPerformersList={false}
        emptyDataString={t("SERIES_PLAYER_STATS_EMPTY")}
        fromDeepLink={fromDeepLink}
      />
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
