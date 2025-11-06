import { useIsFocused } from "@react-navigation/native";
import React, { forwardRef } from "react";
import { useSelector } from "react-redux";
import { getSelectedSeries } from "../../../../../../../store/selector";
import { PointsTableScreen } from "../../../PointsTableScreen";
import { useTranslation } from "react-i18next";

export const SeriesPointsTableScreen = forwardRef(({}, ref) => {
  const isFocused = useIsFocused();

  const selectedSeriesId = useSelector(getSelectedSeries);

  const { t } = useTranslation();

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={}
    //   ifFalse={<LoaderComponent />}
    // />
    <PointsTableScreen
      showFilters={false}
      ref={ref}
      emptyDataString={t("SERIES_POINTS_EMPTY")}
    />
  );
});
