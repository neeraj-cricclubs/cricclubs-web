import { HStack, Image, Text, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import { default as React, useEffect, useState } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { HtmlEntitiesText } from "../../../components/HtmlEntitiesText";
import LoaderComponent from "../../../components/LoaderComponent";
import { StringOrNumber } from "../../../interfaces/ScoringInterface";
import {
  getChartDataSetsData,
  getChartDataSetsDataLoading,
  getSelectedMatch,
} from "../../../store/selector";
import { newDesignColors } from "../../../styles/colors";
import { getProfileImageUrl } from "../../../utils/common";
import { TeamPatnershipProps } from "./Patnership.interfaces";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const Patnership = () => {
  const chartDataSetsData = useSelector(getChartDataSetsData);
  const chartDataSetsLoading = useSelector(getChartDataSetsDataLoading);
  const [initialRender, setInitialRender] = useState(true);

  const selectedMatch = useSelector(getSelectedMatch);
  const [selectedTeam, setSelectedTeam] = useState<StringOrNumber>("1");

  const TeamPatnership = ({ team }: TeamPatnershipProps) => {
    const teamKey = team === "1" ? "team1Partnership" : "team2Partnership";
    const teamNameKey = team === "1" ? "team1Name" : "team2Name";
    const logo =
      team === "1"
        ? selectedMatch?.t1_logo_file_path
        : selectedMatch?.t2_logo_file_path;

    return (
      <VStack px={4} gap={10} alignItems="center">
        <HStack alignItems="center" gap={5} mb={10}>
          {Platform.OS === "web" ? (
            <Image
              source={{ uri: getProfileImageUrl(logo ?? "") }}
              style={{ height: 20, width: 20, borderRadius: 38 }}
            />
          ) : (
            <FastImage
              source={{ uri: getProfileImageUrl(logo ?? "") }}
              style={{ height: 20, width: 20, borderRadius: 38 }}
            />
          )}

          <Text variant="mediumText12Black">
            {chartDataSetsData?.partnershipResponse?.[teamNameKey]}
          </Text>
        </HStack>
        {chartDataSetsData?.partnershipResponse?.[teamKey]?.map(
          (item, index) => {
            const runs1 = (item?.player1Runs ?? 0) / (item?.total ?? 0);
            const runs2 = (item?.player2Runs ?? 0) / (item?.total ?? 0);

            const player1Percentage = runs1 > 1 ? 1 : runs1;
            const player2Percentage = runs2 > 1 ? 1 : runs2;

            return (
              <HStack
                key={index}
                alignItems="center"
                justifyContent="space-between"
                gap={10}
              >
                <VStack flex={1} alignItems="center" gap={3}>
                  <HtmlEntitiesText
                    text={item?.player1Name}
                    variant="mediumText12DotColor"
                    style={{ textAlign: "center" }}
                  />
                  <HStack>
                    <Text variant="mediumText11">{item?.player1Runs}</Text>
                    <Text
                      variant="mediumText11"
                      fontWeight={300}
                      color={newDesignColors.black}
                    >
                      {`(${item?.player1Balls})`}
                    </Text>
                  </HStack>
                </VStack>

                <VStack flex={1} alignItems="center" gap={5}>
                  <HStack>
                    <Text variant="mediumText11">{item?.total}</Text>
                    <Text
                      variant="mediumText11"
                      fontWeight={300}
                      color={newDesignColors.black}
                    >
                      {` (${
                        (item?.player1Balls ?? 0) + (item?.player2Balls ?? 0)
                      })`}
                    </Text>
                  </HStack>
                  <HStack gap={3} h={7}>
                    <View
                      h={7}
                      bg={newDesignColors.borderColor}
                      flex={1}
                      borderRadius={2}
                      alignItems="flex-end"
                    >
                      <View
                        h="100%"
                        borderRadius={2}
                        w={`${Math.max((player1Percentage ?? 0) * 100, 1)}%`}
                        bg={newDesignColors.primaryColor}
                      />
                    </View>
                    <View
                      h={7}
                      bg={newDesignColors.borderColor}
                      flex={1}
                      borderRadius={2}
                    >
                      <View
                        h="100%"
                        borderRadius={2}
                        w={`${Math.max((player2Percentage ?? 0) * 100, 1)}%`}
                        bg={newDesignColors.orange}
                      />
                    </View>
                  </HStack>
                </VStack>

                <VStack flex={1} alignItems="center" gap={3}>
                  <HtmlEntitiesText
                    text={item?.player2Name}
                    variant="mediumText12DotColor"
                    style={{ textAlign: "center" }}
                  />
                  <HStack>
                    <Text variant="mediumText11">{item?.player2Runs}</Text>
                    <Text
                      variant="mediumText11"
                      fontWeight={300}
                      color={newDesignColors.black}
                    >
                      {`(${item?.player2Balls})`}
                    </Text>
                  </HStack>
                </VStack>
              </HStack>
            );
          }
        )}
      </VStack>
    );
  };

  useEffect(() => {
    if (!chartDataSetsLoading) setInitialRender(false);
  }, [chartDataSetsLoading]);

  return (
    <AnalyticsHeader
      title={t("PATNERSHIP")}
      showBothTeamInFilter={false}
      getSelectedTeam={(team) => setSelectedTeam(team?.id)}
      enableFilter={true}
    >
      <ConditionalRender
        condition={chartDataSetsLoading && initialRender}
        ifTrue={
          <View minHeight={380}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <View py={10} gap={10}>
            {(selectedTeam === "1" || selectedTeam === "both") && (
              <TeamPatnership team="1" />
            )}
            {(selectedTeam === "2" || selectedTeam === "both") && (
              <TeamPatnership team="2" />
            )}
          </View>
        }
      />
    </AnalyticsHeader>
  );
};
