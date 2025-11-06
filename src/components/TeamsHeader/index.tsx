import { VStack } from "@gluestack-ui/themed";
import React from "react";
import { useSelector } from "react-redux";
import {
  getSelectedSeries,
  getSelectedTeamDetails,
} from "../../store/selector";
import { ReducerState } from "../../store/store";
import { DetailsHeader } from "../DetailsHeader";
import { Stats } from "../Stats";
import { TeamsHeaderProps } from "./TeamsHeader.interface";

export const TeamsHeader = ({ getLoading }: TeamsHeaderProps) => {
  const teamDetails = useSelector(getSelectedTeamDetails);
  const selectedSeries = useSelector(getSelectedSeries);
  const selectedSeriesId = useSelector(
    (state: ReducerState) => state?.leagueSeries?.selectedSeriesId
  );
  return (
    <DetailsHeader
      title={teamDetails?.teamName ?? ""}
      backGroundImagePath={teamDetails?.backGroundImagePath}
      logoFilePath={teamDetails?.logo_file_path}
      type="team"
      renderEditFlag={!!teamDetails?.canUpdate}
      seriesId={selectedSeriesId}
      teamId={teamDetails?.teamID}
      render={
        <VStack gap={7}>
          <Stats
            title={"Captain: "}
            value={
              teamDetails?.captainName !== "" ? teamDetails?.captainName : "-"
            }
          />
          <Stats
            title={"Vice Captain: "}
            value={
              teamDetails?.viceCaptainName !== ""
                ? teamDetails?.viceCaptainName
                : "-"
            }
          />
        </VStack>
      }
      getLoading={getLoading}
    />
  );
};
