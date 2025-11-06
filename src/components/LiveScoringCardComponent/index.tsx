import { HStack, Image, Pressable, Text, View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { Linking, Platform, TextStyle, ViewStyle } from "react-native";
import { setSelectedFixtureDetails } from "../../store/slices/liveScoringSlice";
import { newDesignColors } from "../../styles/colors";
import {
  formatDate,
  formatDateMonth,
  formatTimeTo12Hour,
  getMatchType,
} from "../../utils/common";
import {
  glDispatch,
  glReduxMeta,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import { PICK_FROM_WHERE_YOU_LEFT, UPCOMING_GAMES } from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { TeamComponent } from "../TeamComponent";

type CardType = "Pick from where you left" | "Upcoming games" | "Live games";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

interface LiveScoringCardComponentProps {
  item: any;
  type?: CardType;
  style?: ViewStyle;
  onPress: (data: any) => void;
  seriesTextStyle?: TextStyle;
  showMore?: boolean;
}

export const LiveScoringCardComponent = ({
  item,
  style,
  onPress,
  showMore = false,
  seriesTextStyle,
  type = PICK_FROM_WHERE_YOU_LEFT,
}: LiveScoringCardComponentProps) => {
  return (
    <Pressable
      px={13}
      py={10}
      borderWidth={1}
      borderRadius={15}
      position={"relative"}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      style={style}
      onPress={() => {
        glDispatch(setSelectedFixtureDetails(item));
        onPress?.(item);
      }}
      w={"100%"}
    >
      <Text variant="mediumText11Orange" style={seriesTextStyle}>
        {item?.seriesName}
      </Text>
      <HStack>
        {type !== UPCOMING_GAMES && (
          <>
            {/* {type === LIVE_GAMES && (
              <Text variant="mediumText11DotColor" mt={8} mr={6}>
                {getMatchType(item?.matchType)}
              </Text>
            )} */}
            {item?.date && (
              <HStack mt={8} alignItems="center">
                {/* {type === LIVE_GAMES && (
                  <View
                    w={3}
                    h={3}
                    mr={6}
                    borderRadius={'$full'}
                    bg={newDesignColors.dotColor}
                  />
                )} */}
                <Text variant="mediumText11DotColor">
                  {formatDate({
                    dateString: item?.date,
                    format: "MMM DD, YYYY",
                  })}
                </Text>
              </HStack>
            )}
            {item?.time && (
              <HStack mt={8} alignItems="center" mx={6}>
                <View
                  w={3}
                  h={3}
                  mr={6}
                  borderRadius={"$full"}
                  bg={newDesignColors.dotColor}
                />
                <Text variant="mediumText11DotColor">
                  {formatTimeTo12Hour(item?.time)}
                </Text>
              </HStack>
            )}
          </>
        )}
        {type === UPCOMING_GAMES && item?.ground && (
          <HStack alignItems="center" pt={7}>
            <View
              w={3}
              h={3}
              mr={6}
              borderRadius={"$full"}
              bg={newDesignColors.dotColor}
            />
            <Text variant="mediumText11DotColor">{item?.ground}</Text>
          </HStack>
        )}
        {/* TODO Add Gorund Name */}
        {/* <HStack alignItems="center">
          {type !== UPCOMING_GAMES && (
            <View
              w={3}
              h={3}
              mr={6}
              borderRadius={'$full'}
              bg={newDesignColors.dotColor}
            />
          )}
          <Text variant="mediumText11DotColor">Ground Name</Text>
        </HStack> */}
      </HStack>
      <HStack alignItems="center" justifyContent="space-between" gap={10}>
        <View flex={1}>
          <TeamComponent
            overs={20}
            score={346}
            wickets={7}
            inningsNumber={1}
            teamName={item?.teamOneName}
            matchType={item?.seriesType === "100b" ? "b" : "ov"}
            logo={item?.t1_logo_file_path}
            // showScores={type === 'Upcoming games' ? false : true}
            showScores={false}
            meta={glReduxMeta}
          />
          <TeamComponent
            overs={20}
            score={346}
            wickets={7}
            inningsNumber={2}
            teamName={item?.teamTwoName}
            matchType={item?.seriesType === "100b" ? "b" : "ov"}
            logo={item?.t2_logo_file_path}
            // showScores={type === 'Upcoming games' ? false : true}
            showScores={false}
            meta={glReduxMeta}
          />
        </View>
        {type === UPCOMING_GAMES && (
          <View>
            <Text variant="mediumText11" textAlign="right">
              {formatTimeTo12Hour(item?.time)}
            </Text>
            <Text variant="mediumText11" textAlign="right">
              {formatDateMonth(item?.date)}
            </Text>
          </View>
        )}
      </HStack>
      {/* <HStack flex={1} alignItems="center" justifyContent="space-between"> */}
      {/* TODO ADD LAST SCORED */}
      {/* <Text variant="mediumText">Last scored </Text> */}
      {
        <HStack mt={10} alignItems="center" justifyContent="space-between">
          {item?.streamerName ? (
            <HStack alignItems="center">
              <Text variant="mediumText10Orange">{item?.streamerName}</Text>
              <Text variant="mediumText">{` ${t(
                "IS_STREAMING_THE_GAME"
              )}`}</Text>
            </HStack>
          ) : (
            <Text>{""}</Text>
          )}

          <Text variant="mediumText">{getMatchType(item?.matchType)}</Text>
        </HStack>
      }
      {/* </HStack> */}
      {type !== UPCOMING_GAMES && (
        <HStack
          top={10}
          right={15}
          alignItems="center"
          gap={10}
          position="absolute"
        >
          {item?.youtubePublicUrl && (
            <Pressable
              onPress={() => {
                if (item?.youtubePublicUrl)
                  try {
                    Linking.openURL(item?.youtubePublicUrl);
                  } catch (err) {
                    console.log({ err });
                  }
              }}
            >
              <Image
                w={27}
                h={27}
                alt=""
                source={require("../../../assets/icons/youtube_icon.png")}
              />
            </Pressable>
          )}
          <ConditionalRender
            condition={item?.isComplete === 1}
            ifTrue={<Text variant="mediumText11Green">{t("COMPLETED")}</Text>}
            ifFalse={
              <HStack alignItems="center">
                <View
                  w={3}
                  h={3}
                  mr={6}
                  borderRadius={"$full"}
                  bg={newDesignColors.red}
                />
                <Text textTransform="capitalize" variant="semiBoldText11Red">
                  {item?.status ? item?.status : t("LIVE")}
                </Text>
              </HStack>
            }
          />
        </HStack>
      )}

      {showMore && (
        <Image
          source={require("../../../assets/icons/more.png")}
          style={{
            height: 18,
            width: 16,
            top: 10,
            right: 15,
            position: "absolute",
          }}
        />
      )}
    </Pressable>
  );
};
