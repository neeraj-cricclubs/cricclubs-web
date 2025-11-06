import { HStack, Image, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  getLeagueSocialThunk,
  getleaguesThunk,
} from "../../api/thunks/leaguesThunk";
import { Club } from "../../screens/MyGamesScreen/LeaguesScreen";
import {
  getLeagueDetails,
  getLeagueSocialData,
  getSelectedLeague,
  getSkipLogin,
} from "../../store/selector";
import {
  setIsControlPanelOpen,
  setSelectedLeague,
} from "../../store/slices/leaguesSlice";
import { storeClubDetails } from "../../store/slices/liveScoringSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { associationName, customClubId } from "../../utils/customAppUtils";
import {
  getStoredValueForKey,
  storeValueForKey,
} from "../../utils/LocalStorage";
import { glDispatch } from "../../utils/perf-improvement/gl-redux/gl-redux";
import CustomButton from "../CustomButton";
import { DetailsHeader } from "../DetailsHeader";
import { playersCount } from "./leagueHeader.helpers";
import { LeagueHeaderProps } from "./LeagueHeader.interface";

export const LeagueHeader = ({ getLoading }: LeagueHeaderProps) => {
  const { t } = useTranslation();

  const leagueDetails = useSelector(getLeagueDetails);
  const leagueSocialData = useSelector(getLeagueSocialData);
  const selectedLeague = useSelector(getSelectedLeague);
  const skipLogin = useSelector(getSkipLogin);

  const navigation = useNavigation();

  const isCustomApp = useMemo(() => customClubId > 0 || associationName, []);

  const getLeaguesData = async () => {
    const isCustomApp = customClubId > 0 || associationName;

    const storedLeagues = await getStoredValueForKey("recentLeagues");

    let recentLeagues = storedLeagues ? storedLeagues : [];

    if (!Array.isArray(recentLeagues)) {
      recentLeagues = [];
    }

    const tempArray: Club[] = [];

    if (skipLogin && !isCustomApp) {
      // Add "Recent" leagues from storedLeagues
      recentLeagues.forEach((recentLeague: any) => {
        tempArray.push({ ...recentLeague, role: "Recent" });
      });
    }

    if (customClubId > 0 || associationName || (!skipLogin && !isCustomApp)) {
      const response = unwrapResult(await dispatch(getleaguesThunk()));

      // Add "Recent" leagues first
      recentLeagues.forEach((recentLeague: any) => {
        const existingLeague = response?.data?.find(
          (league: Club) => league?.clubId === recentLeague?.clubId
        );
        if (existingLeague) {
          tempArray.push(existingLeague);
        }
        if (!existingLeague) {
          tempArray.push({ ...recentLeague, role: "Recent" });
        }
      });

      // Add remaining unique leagues from the response
      response?.data?.forEach((league: Club) => {
        const isAlreadyInTemp = tempArray.some(
          (item) => item.clubId === league.clubId
        );
        if (!isAlreadyInTemp) {
          tempArray.push(league);
        }
      });
    }

    if (tempArray.length > 0) {
      tempArray?.map((item: Club) => {
        if (
          item?.sport === "Cricket" &&
          item?.clubId == selectedLeague?.clubId
        ) {
          storeValueForKey("clubId", JSON.stringify(item));
          glDispatch(storeClubDetails(item));
          dispatch(setSelectedLeague(item));
        }
      });
    }
  };

  useEffect(() => {
    (async () => {
      if (selectedLeague) {
        dispatch(getLeagueSocialThunk({ clubId: selectedLeague?.clubId }));

        await getLeaguesData();
      }
    })();
  }, []);

  return (
    <DetailsHeader
      title={leagueDetails?.clubName ?? ""}
      backGroundImagePath={leagueDetails?.backGroundImagePath ?? ""}
      logoFilePath={leagueDetails?.logoFilePath ?? ""}
      renderEditFlag={leagueDetails?.canApprovePlayers === 1}
      type="league"
      render={
        <VStack gap={5}>
          <Text variant="mediumText11DotColor">
            {leagueDetails?.location ?? ""}
          </Text>
          <HStack alignItems="center" gap={5}>
            <Text variant="cardTextPrimary">
              {leagueSocialData?.followersCount}
            </Text>
            <Text variant="mediumTextDotColor">{t("FOLLOWERS")}</Text>
          </HStack>

          <HStack mt={10} gap={10} alignItems="center">
            {((selectedLeague?.role === "Playing" && !skipLogin) ||
              (isCustomApp && !skipLogin)) && (
              <CustomButton
                title={t("LIVE_SCORING")}
                textVariant="semiBoldText12White"
                onPress={() =>
                  navigation.navigate("liveScoringScreen", {
                    type: "scoring",
                  })
                }
                prefix={
                  <Image
                    source={require("../../../assets/icons/edit-white.png")}
                    h={20}
                    w={20}
                    alt=""
                  />
                }
                pressableStyle={{
                  paddingHorizontal: 10,
                  paddingVertical: 7,
                }}
              />
            )}
            {leagueDetails &&
              !skipLogin &&
              (leagueDetails?.canApprovePlayers === 1 ||
                leagueDetails?.canApproveProfileClaims === 1) && (
                <VStack position="relative">
                  <CustomButton
                    title={t("CONTROL_PANEL")}
                    textVariant="semiBoldText12White"
                    onPress={() => {
                      dispatch(setIsControlPanelOpen(true));
                    }}
                    prefix={
                      <Image
                        source={require("../../../assets/icons/dashboard-white.png")}
                        h={20}
                        w={20}
                        alt=""
                      />
                    }
                    pressableStyle={{
                      paddingHorizontal: 10,
                      paddingVertical: 7,
                    }}
                  />
                  {playersCount({
                    approvePlayersCount:
                      leagueDetails?.approvePlayersCount ?? 0,
                    profileClaimsCount: leagueDetails?.profileClaimsCount ?? 0,
                  }) > 0 && (
                    <VStack
                      w={15}
                      h={15}
                      top={0}
                      left={20}
                      borderRadius={10}
                      alignItems="center"
                      position="absolute"
                      justifyContent="center"
                      bg={newDesignColors.red}
                    >
                      <Text variant="mediumText10White">
                        {playersCount({
                          approvePlayersCount:
                            leagueDetails?.approvePlayersCount ?? 0,
                          profileClaimsCount:
                            leagueDetails?.profileClaimsCount ?? 0,
                        })}
                      </Text>
                    </VStack>
                  )}
                </VStack>
              )}
          </HStack>
        </VStack>
      }
      // renderNextToFollowButton={
      //   <HStack gap={15} alignItems="center">
      //     {selectedLeague?.role === "Playing" && !skipLogin && (
      //       <Pressable
      //         onPress={() =>
      //           navigation.navigate("liveScoringScreen", {
      //             type: "scoring",
      //           })
      //         }
      //       >
      //         <Image
      //           source={require("../../../assets/icons/editOutline.png")}
      //           h={23}
      //           w={23}
      //           alt=""
      //         />
      //       </Pressable>
      //     )}
      //     {leagueDetails &&
      //       !skipLogin &&
      //       (leagueDetails?.canApprovePlayers === 1 ||
      //         leagueDetails?.canApproveProfileClaims === 1) && (
      //         <VStack position="relative">
      //           <Pressable
      //             onPress={() => dispatch(setIsControlPanelOpen(true))}
      //           >
      //             <Image
      //               source={require("../../../assets/icons/controls.png")}
      //               h={23}
      //               w={23}
      //               alt=""
      //             />
      //           </Pressable>
      //           {playersCount({
      //             approvePlayersCount: leagueDetails?.approvePlayersCount ?? 0,
      //             profileClaimsCount: leagueDetails?.profileClaimsCount ?? 0,
      //           }) > 0 && (
      //             <VStack
      //               w={15}
      //               h={15}
      //               top={-6}
      //               right={-6}
      //               borderRadius={10}
      //               alignItems="center"
      //               position="absolute"
      //               justifyContent="center"
      //               bg={newDesignColors.red}
      //             >
      //               <Text variant="mediumText10White">
      //                 {playersCount({
      //                   approvePlayersCount:
      //                     leagueDetails?.approvePlayersCount ?? 0,
      //                   profileClaimsCount:
      //                     leagueDetails?.profileClaimsCount ?? 0,
      //                 })}
      //               </Text>
      //             </VStack>
      //           )}
      //         </VStack>
      //       )}
      //   </HStack>
      // }
      getLoading={getLoading}
    />
  );
};
