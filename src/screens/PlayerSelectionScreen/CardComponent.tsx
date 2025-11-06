import {
  HStack,
  Image,
  Pressable,
  Switch,
  Text,
  View,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Dimensions, Platform } from "react-native";
import { useSelector } from "react-redux";
import { Avatar } from "../../components/Avatar";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import { AppStackParamList } from "../../routes/AppStack";
import { getSelectedFixtureDetails } from "../../store/selector";
import { setShowClubPlayers } from "../../store/slices/createMatchSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { formatTimeTo12Hour, getMatchType } from "../../utils/common";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

const deviceWidth = Dimensions.get("window").width;

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const CardComponent = () => {
  const { t } = useTranslation();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);

  const matchDetails = useSelector(
    (state: ReducerState) => state.createMatch?.matchDetails
  );

  return (
    <View px={13} py={10} gap={10}>
      {matchDetails?.clubStructure && (
        <HStack alignItems="center" justifyContent="space-between" py={10}>
          <HtmlEntitiesText
            text={selectedFixtureDetails?.seriesName as string}
            variant="mediumText12Black"
          />
          <Pressable
            alignSelf="flex-end"
            onPress={() => {
              navigation.navigate("AddPlayersFromClub", {
                type: "match creation",
              });
            }}
          >
            <HStack gap={5} alignItems="center">
              <Image
                w={11}
                h={11}
                alt=""
                source={require("../../../assets/icons/add-circle.png")}
                tintColor={newDesignColors.primaryColor}
              />
              <Text variant="mediumText12Primary">
                {t("ADD_PLAYERS_FROM_CLUB")}
              </Text>
            </HStack>
          </Pressable>
        </HStack>
      )}
      <View
        p={15}
        borderWidth={1}
        borderRadius={15}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
      >
        <HStack justifyContent="space-between">
          <View gap={8}>
            {/* <Text variant="mediumText12Orange">
            {selectedFixtureDetails?.seriesName}
          </Text> */}
            <HtmlEntitiesText
              text={selectedFixtureDetails?.seriesName as string}
              variant="mediumText12Orange"
            />

            <Text variant="mediumText11DotColor">
              {getMatchType(selectedFixtureDetails?.matchType)}
            </Text>
          </View>
          <View gap={3}>
            <Text textAlign="right" variant="semiBoldText11Black">
              {formatTimeTo12Hour(selectedFixtureDetails?.time ?? "")}
            </Text>
            <Text textAlign="right" variant="semiBoldText11Black">
              {selectedFixtureDetails?.date}
            </Text>
          </View>
        </HStack>

        <HStack mt={10} alignItems="center" justifyContent="space-between">
          <View gap={2} alignItems="center">
            {/* <FastImage
              source={{
                uri: getProfileImageUrl(
                  selectedFixtureDetails?.t1_logo_file_path ?? ""
                ),
              }}
              style={{ height: 32, width: 32 }}
            /> */}

            <Avatar
              logoFilePath={selectedFixtureDetails?.t1_logo_file_path ?? ""}
              size={32}
              title={selectedFixtureDetails?.teamOneName}
              fontSize={13}
            />

            <Text
              textAlign="center"
              variant="semiBoldText12Black"
              maxWidth={(deviceWidth - 104) / 2}
            >
              {selectedFixtureDetails?.teamOneName}
            </Text>
          </View>

          <Text variant="textSmallSemiBold">Vs</Text>

          <View gap={2} alignItems="center">
            {/* <FastImage
              source={{
                uri: getProfileImageUrl(
                  selectedFixtureDetails?.t2_logo_file_path ?? ""
                ),
              }}
              style={{ height: 32, width: 32 }}
            /> */}

            <Avatar
              logoFilePath={selectedFixtureDetails?.t2_logo_file_path ?? ""}
              size={32}
              title={selectedFixtureDetails?.teamTwoName}
              fontSize={13}
            />

            <Text
              textAlign="center"
              variant="semiBoldText12Black"
              maxWidth={(deviceWidth - 104) / 2}
            >
              {selectedFixtureDetails?.teamTwoName}
            </Text>
          </View>
        </HStack>
      </View>
      {matchDetails?.clubStructure && (
        <HStack alignItems="center" justifyContent="space-between">
          <Text variant="semiBoldText12Black">{t("CLUB_PLAYERS")}</Text>
          <Switch
            size="sm"
            onValueChange={(value) => {
              dispatch(setShowClubPlayers(value));
            }}
          />
        </HStack>
      )}
    </View>
  );
};
