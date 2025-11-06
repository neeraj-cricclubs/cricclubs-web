import {
  Divider,
  HStack,
  Image,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { RouteProp } from "@react-navigation/native";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { useDispatch } from "react-redux";
import { fetchMatchCreationDetailsThunk } from "../api/thunks/createMatchThunk";
import { ConditionalRender } from "../components/ConditionalRender";
import CustomButton from "../components/CustomButton";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { AppStackParamList } from "../routes/AppStack";
import { MyMatch } from "../store/slices/liveScoringSlice";
import { AppDispatch } from "../store/store";
import { colors } from "../styles/colors";
import { getMatchType, getProfileImageUrl, SeriesType } from "../utils/common";
import { CREATE_MATCH_TEAM_SELECTION } from "../utils/strings";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export interface CreateMatchInfoProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: { selectedFixtureDetails: MyMatch } }, "params">;
}

export const CreateMatchInfoScreen = ({
  route,
  navigation,
}: CreateMatchInfoProps<"CreateMatchInfo">) => {
  const { selectedFixtureDetails } = route.params;

  const { t } = useTranslation();

  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    navigation.setOptions({
      title: t("CREATE_MATCH"),
    });

    dispatch(
      fetchMatchCreationDetailsThunk({
        clubId: selectedFixtureDetails?.clubId,
        fixtureId: selectedFixtureDetails?.fixtureId,
      })
    );
  }, []);

  return (
    <ScrollView flex={1} bg={colors.white} pb={20}>
      <HStack alignItems="center" justifyContent="space-around" my={10}>
        <VStack alignItems="center" gap={4}>
          <ConditionalRender
            condition={Platform.OS === "web"}
            ifTrue={
              <Image
                source={{
                  uri: getProfileImageUrl(
                    selectedFixtureDetails?.t1_logo_file_path ?? ""
                  ),
                }}
                style={{ height: 40, width: 40, borderRadius: 20 }}
              />
            }
            ifFalse={
              <FastImage
                source={{
                  uri: getProfileImageUrl(
                    selectedFixtureDetails?.t1_logo_file_path ?? ""
                  ),
                }}
                style={{ height: 40, width: 40, borderRadius: 20 }}
              />
            }
          />

          <Text>{selectedFixtureDetails?.teamOneName}</Text>
        </VStack>
        <Text>V</Text>
        <VStack alignItems="center" gap={4}>
          <ConditionalRender
            condition={Platform.OS === "web"}
            ifTrue={
              <Image
                source={{
                  uri: getProfileImageUrl(
                    selectedFixtureDetails?.t2_logo_file_path ?? ""
                  ),
                }}
                style={{ height: 40, width: 40, borderRadius: 20 }}
              />
            }
            ifFalse={
              <FastImage
                source={{
                  uri: getProfileImageUrl(
                    selectedFixtureDetails?.t2_logo_file_path ?? ""
                  ),
                }}
                style={{ height: 40, width: 40, borderRadius: 20 }}
              />
            }
          />
          <Text>{selectedFixtureDetails?.teamTwoName}</Text>
        </VStack>
      </HStack>

      <Divider />

      <VStack gap={4} py={10} px={20}>
        <Text fontSize={16}>{t("SERIES")}</Text>
        <Text variant="textMediumSemiBold">
          {selectedFixtureDetails?.seriesName}
        </Text>
      </VStack>

      <Divider />

      <VStack gap={4} py={10} px={20}>
        <Text fontSize={16}>{t("MATCH_TYPE")}</Text>
        <Text variant="textMediumSemiBold">
          {getMatchType(selectedFixtureDetails?.matchType)}
        </Text>
      </VStack>

      <Divider />

      <VStack gap={4} py={10} px={20}>
        <Text fontSize={16}>{t("MATCH_DATE")}</Text>
        <Text variant="textMediumSemiBold">{selectedFixtureDetails?.date}</Text>
      </VStack>

      <Divider />

      <VStack gap={4} py={10} px={20}>
        <Text fontSize={16}>{t("MATCH_TIME")}</Text>
        <Text variant="textMediumSemiBold">{selectedFixtureDetails?.time}</Text>
      </VStack>

      <Divider />

      <VStack gap={4} py={10} px={20}>
        <Text fontSize={16}>{t("SERIES_TYPE")}</Text>
        <Text variant="textMediumSemiBold">
          {SeriesType[selectedFixtureDetails?.seriesType]}
        </Text>
      </VStack>

      <Divider />

      <VStack gap={4} py={10} px={20}>
        <Text fontSize={16}>{t("FIXTURE_ID")}</Text>
        <Text variant="textMediumSemiBold">
          {selectedFixtureDetails?.fixtureId}
        </Text>
      </VStack>

      <CustomButton
        title={t("CONTINUE")}
        pressableStyle={{
          marginTop: 20,
        }}
        onPress={() =>
          navigation.navigate(CREATE_MATCH_TEAM_SELECTION, {
            selectedFixtureDetails,
          })
        }
      />
    </ScrollView>
  );
};
