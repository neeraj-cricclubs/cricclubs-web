import { ScrollView } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  approveRejectProfileClaimThunk,
  getProfileClaimsThunk,
} from "../../../../../api/thunks/leagueControlPanelThunk";
import { ApprovePlayersComponent } from "../../../../../components/ApprovePlayersComponent/ApprovePlayersComponent";
import { EmptyDataComponent } from "../../../../../components/EmptyDataComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import {
  getLeagueDetails,
  getProfileClaims,
  getSelectedLeague,
} from "../../../../../store/selector";
import { updateLeagueDetails } from "../../../../../store/slices/leaguesSlice";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";

export const PlayerProfileClaimScreen = ({}) => {
  const selectedLeague = useSelector(getSelectedLeague);
  const profileClaims = useSelector(getProfileClaims);
  const leagueDetails = useSelector(getLeagueDetails);

  const [isLoading, setIsLoading] = useState(true);

  const data = useMemo(
    () =>
      profileClaims?.map((item) => ({
        playerName: item?.playerName,
        playerId: item?.playerId,
        icon: item?.profilepic_file_path,
        dynamicData: [
          [
            { label: "Email", value: item?.email },
            { label: "Registered on", value: item.createdDate },
          ],
        ],
      })),
    [profileClaims]
  );

  const getData = async () => {
    setIsLoading(true);

    await dispatch(
      getProfileClaimsThunk({ clubId: Number(selectedLeague?.clubId) })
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

    const response = await unwrapResult(
      await dispatch(
        approveRejectProfileClaimThunk({
          clubId: Number(selectedLeague?.clubId),
          action,
          playerId,
        })
      )
    );

    if (response?.responseState) {
      dispatch(
        updateLeagueDetails({
          profileClaimsCount: leagueDetails?.profileClaimsCount - 1,
        })
      );
    }

    getData();
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <ScrollView
      contentContainerStyle={{
        gap: 15,
        paddingTop: profileClaims && profileClaims?.length > 0 ? 20 : 0,
        alignItems: "center",
        paddingHorizontal: 13,
        backgroundColor: newDesignColors.backgroundColor,
        flexGrow: 1,
      }}
    >
      {profileClaims && profileClaims?.length > 0 ? (
        <ApprovePlayersComponent
          data={data}
          approveRejectCallBack={onClickApproveReject}
        />
      ) : (
        <EmptyDataComponent title={t("NO_PROFILE_CLAIMS")} />
      )}
    </ScrollView>
  );
};
