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
import { getTotalBalls } from "../FixtureCardComponent";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { WicketIcon } from "../WicketIcon";
import { tableFlexs, liveTableFlexs } from "./ScoreCardBowlingStats.interface";
import { Avatar } from "../Avatar";

const headerLabels = ["O", "M", "R", "W", "ER", "WD", "NB"];

interface playerDetails {
  name: string;
  details: any[];
  logo: string | undefined;
  playerId?: number;
  teamName?: string | null;
  impactPlayerIn?: boolean;
  impactPlayerOut?: boolean;
}

interface ScoreCardBowlingStatsProps {
  showIcon?: boolean;
  seriesType?: string;
  headerStyle?: ViewStyle;
  containerStyle?: ViewStyle;
  data: playerDetails[] | undefined;
  customHeaderLabels?: string[];
  customFlexValues?: number[];
}

export const ScoreCardBowlingStats = ({
  data,
  showIcon,
  seriesType,
  headerStyle,
  containerStyle,
  customHeaderLabels,
  customFlexValues,
}: ScoreCardBowlingStatsProps) => {
 
  const isLiveLayout = !!customFlexValues;
  const leftHeaderFlex = isLiveLayout ? 0.6 : 0.5;
  const rightHeaderFlex = isLiveLayout ? 0.4 : 0.5;
  return (
    <VStack flex={1} bg={newDesignColors.borderColor} style={containerStyle}>
      <HStack py={10} px={13} flex={1} style={headerStyle}>
        <Text flex={leftHeaderFlex} variant="cardText1">
          {t("BOWLING")}
        </Text>
        <HStack flex={rightHeaderFlex} pr={10}>
          {(customHeaderLabels || headerLabels).map((label, index) => {
            const isLastColumn =
              index === (customHeaderLabels || headerLabels).length - 1;
            return (
              <Text
                key={index}
                flex={(customFlexValues || tableFlexs)[index]}
                textAlign={isLastColumn ? "right" : "center"}
                variant="cardText1"
                pr={isLastColumn ? (isLiveLayout ? 6 : 6) : 0}
              >
                {seriesType === "100b" && index === 0 ? "B" : label}
              </Text>
            );
          })}
        </HStack>
      </HStack>
      {data?.map((player, index) => (
        <PlayerStats
          key={index}
          showIcon={showIcon}
          name={player?.name}
          logo={player?.logo}
          seriesType={seriesType}
          details={player?.details}
          playerTotalData={player}
          customFlexValues={customFlexValues}
          isLiveLayout={isLiveLayout}
        />
      ))}
    </VStack>
  );
};

interface PlayerStatsProps {
  name: string;
  details: any[];
  seriesType?: string;
  showIcon?: boolean;
  logo: string | undefined;
  playerTotalData: playerDetails;
  customFlexValues?: number[];
  isLiveLayout?: boolean;
}

const PlayerStats = ({
  logo,
  name,
  details,
  seriesType,
  showIcon = true,
  playerTotalData,
  customFlexValues,
  isLiveLayout,
}: PlayerStatsProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const matchInfo = useSelector(getMatchInfo);

  return (
    <HStack
      p={10}
      flex={1}
      alignItems="center"
      borderBottomWidth={1}
      bg={newDesignColors.white}
      borderBottomColor={newDesignColors.borderColor}
    >
      <HStack flex={1} alignItems="center">
        <HStack flex={isLiveLayout ? 0.6 : 0.5} alignItems="center">
          <Pressable
            onPress={() => {
              dispatch(setSelectedPlayerId(playerTotalData?.playerId));
              navigation.navigate("UserProfileTabs");
            }}
            flex={1}
          >
            <HStack gap={10} flex={0.4} alignItems="center">
              {showIcon && (
                <Avatar
                  logoFilePath={logo ?? ""}
                  size={26}
                  title={name}
                  fontSize={13}
                />
              )}
              <HStack alignItems="center" gap={5} flex={0.8}>
                <HtmlEntitiesText
                  text={name}
                  variant="mediumText11"
                  style={
                    {
                      // flex: 0.9,
                    }
                  }
                  // numberOfLines={1}
                />
                {(matchInfo?.team1WicketKeeper === playerTotalData?.playerId ||
                  matchInfo?.team2WicketKeeper ===
                    playerTotalData?.playerId) && <WicketIcon />}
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
            </HStack>
          </Pressable>
        </HStack>

        <HStack flex={isLiveLayout ? 0.4 : 0.5} gap={1} alignItems="center">
          {details?.map((label, index) => {
            const isLastColumn = index === details.length - 1;
            const isEconomyColumn = index === 4;
            let renderedValue: any = label;
            if (seriesType === "100b" && index === 0) {
              renderedValue = getTotalBalls(label, 5);
            } else if (isEconomyColumn) {
              const num =
                typeof label === "number" ? label : parseFloat(String(label));
              renderedValue = isNaN(num) ? label : num.toFixed(2);
            }
            return (
              <Text
                key={index}
                flex={(customFlexValues || tableFlexs)[index]}
                textAlign={isLastColumn ? "right" : "center"}
                variant={index === 3 ? "boldText12Black" : "mediumText11"}
                pr={isLastColumn ? (isLiveLayout ? 8 : 10) : 0}
              >
                {/* {seriesType === "100b" && index === 0
                  ? getTotalBalls(label, 5)
                  : label} */}
                {renderedValue}
              </Text>
            );
          })}
        </HStack>
      </HStack>

      <Pressable
        onPress={() =>
          navigation.navigate(PLAYER_PERFORMANCE_SCREEN, {
            selectedPlayerData: playerTotalData,
            playerType: "bowler",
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
