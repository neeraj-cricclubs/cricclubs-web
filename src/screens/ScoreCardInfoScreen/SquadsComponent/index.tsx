import {
  Card,
  Divider,
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { InlineAdBanner } from "../../../components/AdComponent/AdBanner";
import { Avatar } from "../../../components/Avatar";
import { CaptainIcon } from "../../../components/CaptainIcon";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { HtmlEntitiesText } from "../../../components/HtmlEntitiesText";
import LoaderComponent from "../../../components/LoaderComponent";
import { WicketIcon } from "../../../components/WicketIcon";
import { Player } from "../../../interfaces/ScoreCardInterface";
import {
  getMatchInfo,
  getMatchInfoHeaders,
  getSelectedMatch,
} from "../../../store/selector";
import { setSelectedPlayerId } from "../../../store/slices/userProfileSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { getMatchType } from "../../../utils/common";
import { scorecardAdUnitIds } from "../../../utils/constants";
import { PARSCORE_CHART } from "../../../utils/strings";
import { RenderPlayerProps, TeamDataProps } from "./SquadsComponent.interfaces";
import { PlayerDetailsCard } from "../../MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/AboutScreen/components/MyInfo";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const SquadsComponent = () => {
  const { t } = useTranslation();

  const navigation = useNavigation();

  const matchInfo = useSelector(getMatchInfo);
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);
  const [showFullSquad, setShowFullSquad] = useState(false);
  const [team1Players, setTeam1Players] = useState<Player[]>();
  const [team2Players, setTeam2Players] = useState<Player[]>();
  const [loading, setLoading] = useState(false);

  const renderPlayer = useCallback(
    ({ item, index, side, dataLength }: RenderPlayerProps) => {
      return (
        <Pressable
          gap={15}
          borderBottomWidth={index !== (dataLength ?? 0) - 1 ? 1 : 0}
          borderColor={newDesignColors.borderColor}
          py={8}
          px={10}
          flexDirection={side === "right" ? "row-reverse" : "row"}
          alignItems="center"
          bg={newDesignColors.white}
          flex={1}
          onPress={() => {
            dispatch(setSelectedPlayerId(item?.playerID));
            navigation.navigate("UserProfileTabs");
          }}
          height={50}
        >
          {/* <FastImage
            source={{
              uri: getProfileImageUrl(item?.profilepic_file_path ?? ""),
            }}
            style={{ height: 30, width: 30, borderRadius: 150 }}
          /> */}

          <Avatar
            logoFilePath={item?.profilepic_file_path ?? ""}
            size={30}
            title={item?.playerName}
            fontSize={13}
          />

          <VStack
            alignItems={side === "left" ? "flex-start" : "flex-end"}
            flex={1}
          >
            <HStack
              alignItems="center"
              flex={1}
              justifyContent={side === "left" ? "flex-start" : "flex-end"}
              gap={3}
            >
              <HtmlEntitiesText
                text={`${item?.playerName}`}
                variant="mediumText9"
                style={{
                  flexShrink: 1,
                }}
                numberOfLines={1}
              />
              <HStack alignItems="center">
                {(matchInfo?.team1WicketKeeper === item?.playerID ||
                  matchInfo?.team2WicketKeeper === item?.playerID) && (
                  <WicketIcon style={{ fontSize: 9 }} />
                )}
                {(matchInfo?.team1Captain === item?.playerID ||
                  matchInfo?.team2Captain === item?.playerID) && (
                  <CaptainIcon style={{ fontSize: 9 }} />
                )}
              </HStack>
            </HStack>
            <Text variant="mediumText9DotColor" textAlign={side} flex={1}>
              {item?.role}
            </Text>
          </VStack>
        </Pressable>
      );
    },
    []
  );

  const TeamData = ({ players, team, side }: TeamDataProps) => {
    const teamName = team === "1" ? "teamOneName" : "teamTwoName";
    const logoPath = team === "1" ? "t1_logo_file_path" : "t2_logo_file_path";
    const teamId = team === "1" ? "teamOne" : "teamTwo";

    return (
      <VStack
        flex={1}
        borderRightWidth={side === "right" ? 0 : 1}
        borderColor={newDesignColors.borderColor}
      >
        <Pressable
          alignItems="center"
          gap={9}
          px={10}
          py={4}
          flexDirection={side === "right" ? "row-reverse" : "row"}
          borderTopLeftRadius={side === "left" ? 20 : 0}
          borderTopRightRadius={side === "right" ? 20 : 0}
          bg={newDesignColors.secondaryColor2}
          onPress={() => {
            // dispatch(setSelectedSeries(selectedMatch?.seriesId));
            // dispatch(setSelectedSeriesId(selectedMatch?.seriesId));
            // dispatch(
            //   setSelectedClubId(
            //     !!Number(selectedMatch?.clubId)
            //       ? Number(selectedMatch?.clubId)
            //       : selectedMatch?.clubId
            //   )
            // );
            // dispatch(setSelectedTeam(Number(selectedMatch?.[teamId])));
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
            // console.log(
            //   Number(selectedMatch?.seriesId),
            //   "seriesId",
            //   selectedMatch
            // );
            // navigation.navigate("LeagueTeamTabs", {
            //   seriesId: Number(selectedMatch?.seriesId),
            // });
          }}
        >
          {/* <FastImage
            source={{
              uri: getProfileImageUrl(matchInfoHeaders?.[logoPath] ?? ""),
            }}
            style={{ height: 30, width: 30, borderRadius: 150 }}
          /> */}

          <Avatar
            logoFilePath={matchInfoHeaders?.[logoPath] ?? ""}
            size={30}
            title={selectedMatch?.[teamName] ?? matchInfo?.[teamName]}
            fontSize={13}
          />

          <Text variant="cardText1" numberOfLines={1} flex={1} textAlign={side}>
            {selectedMatch?.[teamName] ?? matchInfo?.[teamName]}
          </Text>
        </Pressable>
        <FlatList
          data={players as Player[]}
          renderItem={({ item, index }) =>
            renderPlayer({ item, index, side, dataLength: players.length })
          }
          keyExtractor={(_, index) => index.toString()}
        />
      </VStack>
    );
  };

  useEffect(() => {
    if (matchInfo) {
      setShowFullSquad(
        !(
          matchInfo.team1Players?.length > 4 ||
          matchInfo.team2Players?.length > 4
        )
      );
    }
  }, [matchInfo]);

  useEffect(() => {
    if (showFullSquad) {
      setTeam1Players(matchInfo?.team1Players);
      setTeam2Players(matchInfo?.team2Players);
    } else {
      setTeam1Players(matchInfo?.team1Players?.slice(0, 4));
      setTeam2Players(matchInfo?.team2Players?.slice(0, 4));
    }
  }, [showFullSquad, matchInfo]);

  // useEffect(() => {
  //   selectedMatch && getMatchInfoDataHandler();
  // }, []);

  return (
    <VStack>
      <Text variant="semiBoldText15Black" pb={15}>
        {t("SQUADS")}
      </Text>
      <ConditionalRender
        condition={loading}
        ifTrue={
          <View h={100}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <>
            <HStack
              flex={1}
              borderWidth={1}
              borderColor={newDesignColors.borderColor}
              borderTopLeftRadius={20}
              borderTopRightRadius={20}
            >
              <TeamData team="1" players={team1Players ?? []} side="left" />
              <TeamData team="2" players={team2Players ?? []} side="right" />
            </HStack>
            {!showFullSquad && (
              <Pressable onPress={() => setShowFullSquad(true)}>
                <Image
                  source={require("../../../../assets/icons/full-squad-shadow-button.png")}
                  w={"100%"}
                  alt=""
                  position="absolute"
                  bottom={-10}
                  h={50}
                />
              </Pressable>
            )}

            {/* <AdScreen
              adUnitId={scorecardAdUnitIds[1].id}
              sizes={scorecardAdUnitIds[1].sizes}
              style={{ marginTop: 20 }}
            /> */}

            <View maxHeight={300}>
              <InlineAdBanner
                style={{
                  marginTop: 15,
                }}
                adUnitId={scorecardAdUnitIds[0].id}
              />
            </View>

            <Text
              variant="bold15Black"
              pt={showFullSquad ? 15 : 30}
              pb={15}
              mt={10}
            >
              {t("MATCH_DETAILS")}
            </Text>
            <Card p={13} mx={2}>
              <HStack
                flex={1}
                alignItems="center"
                justifyContent="space-between"
              >
                <PlayerDetailsCard
                  title={t("MATCH_ID")}
                  value={matchInfoHeaders?.matchID ?? ""}
                />
                <PlayerDetailsCard
                  title={t("MATCH_TYPE")}
                  value={getMatchType(matchInfo?.matchType) ?? ""}
                />
              </HStack>
              <Divider h={1} my={12} bg={newDesignColors.borderColor} />
              <HStack
                flex={1}
                alignItems="center"
                justifyContent="space-between"
              >
                <PlayerDetailsCard
                  title={t("TOSS")}
                  value={matchInfoHeaders?.tossDetails ?? ""}
                />
                <PlayerDetailsCard
                  title={t("SERIES")}
                  value={matchInfo?.seriesName ?? ""}
                />
              </HStack>
              <Divider h={1} my={12} bg={newDesignColors.borderColor} />
              <HStack
                flex={1}
                alignItems="center"
                justifyContent="space-between"
              >
                <PlayerDetailsCard
                  title={t("TIMINGS")}
                  value={matchInfo?.timings ?? ""}
                />
                <PlayerDetailsCard
                  title={t("MATCH_DATE")}
                  value={
                    moment(matchInfoHeaders?.matchDate, "MM/DD/YYYY").format(
                      "MMM DD, YYYY"
                    ) ?? ""
                  }
                />
              </HStack>
              <Divider h={1} my={12} bg={newDesignColors.borderColor} />
              <HStack
                flex={1}
                alignItems="center"
                justifyContent="space-between"
              >
                <PlayerDetailsCard
                  title={t("UMPIRES")}
                  value={matchInfo?.umpires ?? ""}
                />
              </HStack>
            </Card>
          </>
        }
      />
    </VStack>
  );
};
