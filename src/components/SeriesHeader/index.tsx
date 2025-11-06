import { VStack } from "@gluestack-ui/themed";
import React from "react";
import { useSelector } from "react-redux";
import {
  getSelectedSeries,
  getSelectedSeriesDetails,
} from "../../store/selector";
import { ReducerState } from "../../store/store";
import { DetailsHeader } from "../DetailsHeader";
import { Stats } from "../Stats";
import { SeriesHeaderProps } from "./SeriesHeader.interface";
import { formatDateMonth } from "../../utils/common";

export const SeriesHeader = ({ getLoading }: SeriesHeaderProps) => {
  const seriesDetails = useSelector(getSelectedSeriesDetails);
  const selectedSeries = useSelector(getSelectedSeries);
  const selectedSeriesId = useSelector(
    (state: ReducerState) => state?.leagueSeries?.selectedSeriesId
  );

  return (
    <DetailsHeader
      title={seriesDetails?.name ?? ""}
      backGroundImagePath={seriesDetails?.backGroundImagePath}
      logoFilePath={seriesDetails?.logoPath}
      type="series"
      renderEditFlag={!!seriesDetails?.canChangeBGImage}
      seriesId={selectedSeriesId}
      render={
        <VStack gap={7}>
          <Stats
            title={"Series Type: "}
            value={seriesDetails?.seriesType ?? "-"}
          />
          <Stats
            title={"Series Date: "}
            value={formatDateMonth(seriesDetails?.startDate) ?? "-"}
          />
          <Stats title={"Ball Type: "} value={seriesDetails?.ballType ?? "-"} />
        </VStack>
      }
      getLoading={getLoading}
    />
  );
};
