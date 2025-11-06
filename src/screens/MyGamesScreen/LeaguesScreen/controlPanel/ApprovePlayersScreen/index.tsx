import { ScrollView } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  approvePlayerThunk,
  getUnApprovedPlayersThunk,
  removePlayerThunk,
} from "../../../../../api/thunks/leagueControlPanelThunk";
import { ApprovePlayersComponent } from "../../../../../components/ApprovePlayersComponent/ApprovePlayersComponent";
import { EmptyDataComponent } from "../../../../../components/EmptyDataComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import {
  getLeagueDetails,
  getSelectedLeague,
  getUnApproverPlayers,
} from "../../../../../store/selector";
import { updateLeagueDetails } from "../../../../../store/slices/leaguesSlice";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";

export const ApprovePlayersScreen = () => {
  const selectedLeague = useSelector(getSelectedLeague);
  const unApproverPlayers = useSelector(getUnApproverPlayers);
  const leagueDetails = useSelector(getLeagueDetails);

  const [isLoading, setIsLoading] = useState(true);

  const data = useMemo(
    () =>
      unApproverPlayers?.map((item) => ({
        playerName: item?.fullName,
        playerId: item?.playerID,
        icon: item?.profilepic_file_path,
        dynamicData: [
          [
            { label: "Series Name", value: item?.latestLeagueName },
            { label: "Joining Team", value: item?.teamName },
          ],
          [
            { label: "Date of birth", value: item?.dateOfBirth },
            { label: "Playing role", value: item?.playingRole },
          ],
          [
            { label: "Batting style", value: item?.battingStyle },
            { label: "Bowling style", value: item?.bowlingStyle },
          ],
          [
            { label: "Registered on", value: item?.createDate },
            { label: "Phone No", value: item.contactNo },
          ],
          [{ label: "Email", value: item.email }],
        ],
      })),
    [unApproverPlayers]
  );

  const getData = async () => {
    setIsLoading(true);

    await dispatch(
      getUnApprovedPlayersThunk({ clubId: Number(selectedLeague?.clubId) })
    );

    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const onClickApproveReject = async ({
    playerId,
    action,
  }: {
    playerId: number;
    action: "approve" | "reject";
  }) => {
    setIsLoading(true);

    if (action === "approve") {
      const response = await unwrapResult(
        await dispatch(
          approvePlayerThunk({
            clubId: Number(selectedLeague?.clubId),
            playerId,
          })
        )
      );

      if (response?.responseState) {
        dispatch(
          updateLeagueDetails({
            approvePlayersCount: leagueDetails?.approvePlayersCount - 1,
          })
        );
      }
    } else {
      const response = await unwrapResult(
        await dispatch(
          removePlayerThunk({
            clubId: Number(selectedLeague?.clubId),
            playerId,
          })
        )
      );

      if (response?.responseState) {
        dispatch(
          updateLeagueDetails({
            approvePlayersCount: leagueDetails?.approvePlayersCount - 1,
          })
        );
      }
    }

    getData();
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <ScrollView
      contentContainerStyle={{
        gap: 15,
        paddingTop: unApproverPlayers && unApproverPlayers?.length > 0 ? 20 : 0,
        alignItems: "center",
        paddingHorizontal: 13,
        backgroundColor: newDesignColors.backgroundColor,
        flexGrow: 1,
      }}
    >
      {unApproverPlayers && unApproverPlayers?.length > 0 ? (
        <ApprovePlayersComponent
          data={data}
          approveRejectCallBack={onClickApproveReject}
        />
      ) : (
        <EmptyDataComponent title={t("PLAYER_APPROVAL_EMPTY")} />
      )}
    </ScrollView>
  );
};
