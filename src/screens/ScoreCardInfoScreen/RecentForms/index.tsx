import { HStack, Text, View, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getRecentFormsThunk } from "../../../api/thunks/scoreCardsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getMatchInfo,
  getMatchInfoHeaders,
  getRecentForms,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { TeamForms } from "./TeamForms";

export const RecentForms = () => {
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfo = useSelector(getMatchInfo);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);
  const recentFormsData = useSelector(getRecentForms);
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation();

  const getDataHandler = async () => {
    if (matchInfo) {
      setLoading(true);
      await dispatch(
        getRecentFormsThunk({
          clubId: Number(selectedMatch?.clubId),
          fixtureId: Number(matchInfo?.fixtureId),
        })
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, [matchInfo]);

  return (
    <VStack pt={15}>
      <Text variant="bold15Black">{t("RECENT_FORM")}</Text>
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View h={100}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <>
            <HStack justifyContent="space-between" pt={3}>
              <Text variant="mediumText11DotColor">{t("IN_THIS_SERIES")}</Text>
              <Text variant="mediumText11DotColor">{t("LATEST_FIRST")}</Text>
            </HStack>
            <VStack
              borderWidth={1}
              borderRadius={15}
              borderColor={newDesignColors.borderColor}
              mt={10}
              bg={newDesignColors.white}
            >
              <TeamForms
                {...{
                  teamName: matchInfoHeaders?.teamOneName ?? "",
                  teamImage: matchInfoHeaders?.t1_logo_file_path ?? "",
                  forms:
                    recentFormsData?.[
                      matchInfoHeaders?.teamOneName as string
                    ] ?? [],
                  onPressTeam: () => {
                    // dispatch(setSelectedTeam(Number(selectedMatch?.teamOne)));
                    // dispatch(setSelectedLeague({
                    //   clubId: selectedMatch?.clubId,
                    //   clubName: selectedMatch?.clubName,
                    //   logo_file_path: '',
                    //   location: selectedMatch?.location,
                    //   status: selectedMatch?.status,
                    //   role: '',
                    //   isAcademy: 0,
                    //   allowPlayerCustomId: 0,
                    //   sport: 'Cricket',
                    // }));
                    // navigation.navigate("LeagueTeamTabs", {
                    //   seriesId: Number(selectedMatch?.seriesId),
                    // });
                  },
                  showBottomBorder: true,
                }}
              />
              <TeamForms
                {...{
                  teamName: matchInfoHeaders?.teamTwoName ?? "",
                  teamImage: matchInfoHeaders?.t2_logo_file_path ?? "",
                  forms:
                    recentFormsData?.[
                      matchInfoHeaders?.teamTwoName as string
                    ] ?? [],
                  onPressTeam: () => {
                    // dispatch(setSelectedTeam(Number(selectedMatch?.teamTwo)));
                    // dispatch(
                    //   setSelectedLeague({
                    //     clubId: selectedMatch?.clubId,
                    //     clubName: selectedMatch?.clubName,
                    //     logo_file_path: "",
                    //     location: selectedMatch?.location,
                    //     status: selectedMatch?.status,
                    //     role: "",
                    //     isAcademy: 0,
                    //     allowPlayerCustomId: 0,
                    //     sport: "Cricket",
                    //   })
                    // );
                    // navigation.navigate("LeagueTeamTabs", {
                    //   seriesId: Number(selectedMatch?.seriesId),
                    // });
                  },
                }}
              />
            </VStack>
          </>
        }
      />
    </VStack>
  );
};
