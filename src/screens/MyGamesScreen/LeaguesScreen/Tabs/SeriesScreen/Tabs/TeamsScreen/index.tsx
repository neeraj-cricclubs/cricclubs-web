import { useNavigation } from "@react-navigation/native";
import React, { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { IdValue } from "../../../../../../../interfaces/ScoringInterface";
import { getCanCreateTeam } from "../../../../../../../store/selector";
import { TeamsScreen } from "../../../TeamsScreen";

export const SeriesTeamsScreen = forwardRef(
  (
    {
      seriesId,
      getCreateTeamProps,
    }: {
      seriesId: number;
      getCreateTeamProps?: ({
        seriesDetails,
        teamName,
      }: {
        seriesDetails: IdValue;
        teamName: string;
      }) => void;
    },
    ref
  ) => {
    const navigation = useNavigation();
    const { t } = useTranslation();
    const canCreateTeam = useSelector(getCanCreateTeam);

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      <TeamsScreen
        navigation={navigation}
        seriesId={seriesId}
        showFilter={false}
        getCreateTeamProps={getCreateTeamProps}
        ref={ref}
        emptyDataString={
          canCreateTeam === 1
            ? t("SERIES_TEAMS_EMPTY")
            : t("SERIES_TEAMS_EMPTY_NORMAL")
        }
      />
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
