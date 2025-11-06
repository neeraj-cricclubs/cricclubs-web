import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { ViewStyle } from "react-native";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../../routes/AppStack";
import { getMatchInfo } from "../../store/selector";
import { setSelectedPlayerId } from "../../store/slices/userProfileSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getProfileImageUrl } from "../../utils/common";
import { PLAYER_PERFORMANCE_SCREEN } from "../../utils/strings";
import { CaptainIcon } from "../CaptainIcon";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { WicketIcon } from "../WicketIcon";
import { tableFlexs } from "./ScoreCardBattingStats.helpers";
import { Avatar } from "../Avatar";

const headerLabels = ["R", "B", "4s", "6s", "SR "];

export interface playerDetails {
  logo: string | undefined;
  name: string;
  details: (number | string)[];
  outDetails?: string;
  playerId?: number;
  teamName?: string;
  impactPlayerIn?: boolean;
  impactPlayerOut?: boolean;
}

interface ScoreCardBattingStatsProps {
  showIcon?: boolean;
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  data: playerDetails[] | undefined;
}

export const ScoreCardBattingStats = ({
  data,
  showIcon,
  headerStyle,
  containerStyle,
}: ScoreCardBattingStatsProps) => {
  return (
    <VStack flex={1} bg={newDesignColors.borderColor} style={containerStyle}>
      <HStack py={10} px={13} flex={1} style={headerStyle}>
        <Text flex={0.6} variant="cardText1">
          {t("BATTING")}
        </Text>
        <HStack flex={0.4} alignItems="flex-end" pr={10}>
          {headerLabels.map((label, index) => {
            const isLastColumn = index === headerLabels.length - 1;
            return (
              <Text
                key={index}
                textAlign={isLastColumn ? "right" : "center"}
                flex={tableFlexs[index]}
                variant="cardText1"
                pr={isLastColumn ? 4 : 0}
              >
                {label}
              </Text>
            );
          })}
        </HStack>
      </HStack>
      {data?.map((item, index) => (
        <PlayerStats
          key={index}
          name={item?.name}
          logo={item?.logo}
          details={item?.details}
          outDetails={item?.outDetails}
          showIcon={showIcon}
          playerTotalData={item}
        />
      ))}
    </VStack>
  );
};

interface PlayerStatsProps {
  name: string;
  details: any[];
  logo: string | undefined;
  outDetails?: string;
  showIcon?: boolean;
  playerTotalData?: playerDetails;
}

const PlayerStats = ({
  logo,
  name,
  details,
  outDetails,
  showIcon = true,
  playerTotalData,
}: PlayerStatsProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const matchInfo = useSelector(getMatchInfo);

  return (
    <HStack
      p={10}
      flex={1}
      borderBottomWidth={1}
      bg={newDesignColors.white}
      borderBottomColor={newDesignColors.borderColor}
      alignItems="center"
    >
      <HStack flex={1} alignItems="center" gap={5}>
        <Pressable
          onPress={() => {
            dispatch(setSelectedPlayerId(playerTotalData?.playerId));
            navigation.navigate("UserProfileTabs");
          }}
          flex={0.6}
          gap={10}
          flexDirection="row"
          alignItems="center"
          w={"95%"}
        >
          {showIcon && (
            <Avatar
              logoFilePath={logo ?? ""}
              size={26}
              title={name}
              fontSize={13}
            />
          )}
          <VStack flex={1}>
            <HStack alignItems="center" gap={5} flexWrap="wrap">
              <HtmlEntitiesText
                text={`${name}`}
                variant="mediumText11"
                style={{ maxWidth: "100%" }}
              />
              {(matchInfo?.team1WicketKeeper === playerTotalData?.playerId ||
                matchInfo?.team2WicketKeeper === playerTotalData?.playerId) && (
                <WicketIcon />
              )}
              {(matchInfo?.team1Captain === playerTotalData?.playerId ||
                matchInfo?.team2Captain === playerTotalData?.playerId) && (
                <CaptainIcon />
              )}
              {playerTotalData?.impactPlayerOut && (
                <Image
                  source={require("../../../assets/icons/right-arrow_red.png")}
                  h={12}
                  w={12}
                  alt=""
                />
              )}
              {playerTotalData?.impactPlayerIn && (
                <Image
                  source={require("../../../assets/icons/arrow_left_green.png")}
                  h={12}
                  w={12}
                  alt=""
                />
              )}
            </HStack>

            {outDetails && (
              <HtmlEntitiesText
                text={`${outDetails}`}
                variant="regularText11DotColor"
                style={{ lineHeight: 12, marginTop: 8, flex: 1 }}
              />
            )}
          </VStack>
        </Pressable>

        <HStack flex={0.4} alignItems="center">
          {details?.map((label, index) => {
            const isLastColumn = index === details.length - 1;
            return (
              <Text
                key={index}
                flex={tableFlexs[index]}
                variant={index == 0 ? "boldText12Black" : "mediumText11"}
                textAlign={isLastColumn ? "right" : "center"}
                pr={isLastColumn ? 4 : 0}
              >
                {label}
              </Text>
            );
          })}
        </HStack>
      </HStack>

      <Pressable
        alignItems="center"
        onPress={() =>
          navigation.navigate(PLAYER_PERFORMANCE_SCREEN, {
            selectedPlayerData: playerTotalData,
            playerType: "batter",
          })
        }
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Image
          w={10}
          h={10}
          alt=""
          source={require("../../../assets/icons/stats.png")}
        />
      </Pressable>
    </HStack>
  );
};
