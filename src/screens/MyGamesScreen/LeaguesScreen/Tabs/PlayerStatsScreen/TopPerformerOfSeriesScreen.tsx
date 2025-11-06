import {
  Divider,
  FlatList,
  HStack,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useMemo, useState } from "react";
import { Platform, ViewStyle } from "react-native";
import { useSelector } from "react-redux";
import { getPlayerRankingsThunk } from "../../../../../api/thunks/leaguesThunk";
import { AdBanner } from "../../../../../components/AdComponent/AdBanner";
import { Avatar } from "../../../../../components/Avatar";
import { LeagueFilterComponent } from "../../../../../components/LeagueFilterComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import {
  PlayerRankings,
  SeriesList,
} from "../../../../../interfaces/LeaguesInterface";
import { IdValue } from "../../../../../interfaces/ScoringInterface";
import {
  getLeagueDetails,
  getLeaguesSeriesList,
  getPlayerRankings,
  getSelectedLeague,
} from "../../../../../store/selector";
import { setSelectedPlayerId } from "../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import { stickyFooterAdUnitId } from "../../../../../utils/constants";
import { transformSeriesList } from "../HomeScreen/LeagueHomeScreen.helpers";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const TopPerformerOfSeriesScreen = ({ route }) => {
  const { seriesId, teamId, showFilter = true } = route.params;
  const leagueDetails = useSelector(getLeagueDetails);
  const selectedLeague = useSelector(getSelectedLeague);
  const seriesList = useSelector(getLeaguesSeriesList) || [];
  const playerRankings = useSelector(getPlayerRankings) || [];

  const [isLoading, setIsLoading] = useState(false);
  const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
  const [isSeriesModalOpen, setIsseriesModalOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<IdValue>({
    id: "All Years",
    value: "All Years",
  });
  const [selectedSeries, setSelectedSeries] = useState<IdValue>({
    id: "All Series",
    value: "All Series",
  });

  const matchingSeries = useMemo(
    () =>
      seriesList?.find(
        (series: SeriesList) => Number(series?.seriesID) === Number(seriesId)
      ),
    [seriesList, leagueDetails]
  );

  const filteredSeriesList = useMemo(() => {
    let tempSeriesList = [];

    if (selectedYear?.id === "All Years") {
      tempSeriesList = seriesList;
    } else {
      tempSeriesList = seriesList;
    }

    return tempSeriesList;
  }, [seriesList, selectedYear]);

  const getData = async ({ seriesId }: { seriesId: number }) => {
    setIsLoading(true);

    await dispatch(
      getPlayerRankingsThunk({
        clubId: Number(selectedLeague?.clubId),
        seriesId: seriesId,
        teamId,
      })
    );

    setIsLoading(false);
  };

  useEffect(() => {
    if (selectedLeague && seriesId) getData({ seriesId: Number(seriesId) });

    if (matchingSeries)
      setSelectedSeries({
        id: matchingSeries?.seriesID,
        value: matchingSeries?.parentSeriesName
          ? `${matchingSeries?.seriesName} (${matchingSeries?.parentSeriesName})`
          : matchingSeries?.seriesName,
      });
  }, [selectedLeague, matchingSeries]);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <>
      <VStack mx={13} flex={1}>
        <HStack
          my={showFilter ? 21 : 5}
          gap={10}
          alignItems="center"
          h={showFilter ? 40 : 0}
        >
          {/* <LeagueFilterComponent
          open={isYearsModalOpen}
          value={selectedYear}
          title={"Select Year"}
          onClose={setIsYearsModalOpen}
          onClickSelectedValue={(value) => {
            if (value?.id !== selectedYear?.id) {
              setSelectedYear(value);
            }
          }}
          data={getUniqueYears(seriesList)}
          pressableStyle={{}}
        /> */}
          {showFilter && (
            <LeagueFilterComponent
              value={selectedSeries}
              title={"Select Series"}
              open={isSeriesModalOpen}
              pressableStyle={{ flex: 1 }}
              onClose={setIsseriesModalOpen}
              data={transformSeriesList({
                seriesList: filteredSeriesList,
                includeAllSeries: false,
              })}
              onClickSelectedValue={(value) => {
                if (value?.id !== selectedSeries?.id) {
                  setSelectedSeries(value);
                  getData({
                    seriesId: Number(value?.id),
                  });
                }
              }}
              innerContainerStyle={{ justifyContent: "space-between" }}
            />
          )}
        </HStack>

        {playerRankings?.length > 0 ? (
          <PointsTableComponent data={playerRankings} />
        ) : (
          <VStack flex={1} alignItems="center" justifyContent="center">
            <Text textAlign="center" variant="mediumText12Black">
              No data found
            </Text>
          </VStack>
        )}
      </VStack>
      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};

const headerLabels = ["Bat", "Ball", "Field", "Oth", "Total"];

interface PointsTableComponentProps {
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  data: PlayerRankings[] | undefined;
}

interface TeamStatsProps {
  icon: string;
  playerName: string;
  battingPoints: number;
  bowlingPoints: number;
  fieldingPoints: number;
  otherPoints: number;
  total: number;
  showDivider: boolean;
  index: number;
  playerId: number;
}

export const PointsTableComponent = ({
  data,
  headerStyle,
  containerStyle,
}: PointsTableComponentProps) => {
  return (
    <VStack style={containerStyle}>
      <HStack
        py={10}
        px={13}
        borderTopLeftRadius={15}
        borderTopRightRadius={15}
        bg={newDesignColors.borderColor}
        style={headerStyle}
      >
        <Text flex={0.4} variant="regularText11Black">
          Name
        </Text>
        <HStack flex={0.6}>
          {headerLabels.map((label, index) => (
            <Text
              key={index}
              textAlign={"center"}
              flex={1}
              variant="mediumText11"
            >
              {label}
            </Text>
          ))}
        </HStack>
      </HStack>

      <FlatList
        data={data}
        showsVerticalScrollIndicator={false}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        keyExtractor={(item, index) => index}
        renderItem={({
          item,
          index,
        }: {
          item: PlayerRankings;
          index: number;
        }) => (
          <TeamStats
            key={index}
            index={index}
            total={item?.total}
            otherPoints={item?.otherPoints}
            icon={item?.profilepic_file_path}
            battingPoints={item?.battingPoints}
            bowlingPoints={item?.bowlingPoints}
            fieldingPoints={item?.fieldingPoints}
            showDivider={data && data?.length - 1 === index ? false : true}
            playerName={`${(item?.firstName).trim()} ${(item?.lastName).trim()}`}
            playerId={item?.playerID}
          />
        )}
      />
    </VStack>
  );
};

const TeamStats = ({
  battingPoints,
  bowlingPoints,
  fieldingPoints,
  icon,
  otherPoints,
  playerName,
  total,
  showDivider,
  index,
  playerId,
}: TeamStatsProps) => {
  const navigation = useNavigation();

  return (
    <VStack
      px={13}
      flex={1}
      borderLeftWidth={1}
      borderRightWidth={1}
      pt={index === 0 ? 10 : 0}
      mb={!showDivider ? 130 : 0}
      pb={!showDivider ? 10 : 0}
      borderBottomWidth={!showDivider ? 1 : 0}
      borderColor={newDesignColors.borderColor}
      borderBottomRightRadius={!showDivider ? 15 : 0}
      borderBottomLeftRadius={!showDivider ? 15 : 0}
      bg={newDesignColors.white}
    >
      <HStack flex={1} alignItems="center">
        <Pressable
          flex={0.4}
          onPress={() => {
            dispatch(setSelectedPlayerId(playerId));
            navigation.navigate("UserProfileTabs");
          }}
        >
          <HStack gap={16} flex={1} alignItems="center">
            {/* <FastImage
              source={{ uri: getProfileImageUrl(icon ?? "") }}
              style={{ height: 24, width: 24, borderRadius: 17 }}
            /> */}

            <Avatar
              logoFilePath={icon ?? ""}
              size={24}
              title={playerName}
              fontSize={10}
            />

            <Text
              flexWrap="wrap"
              flex={0.9}
              variant="mediumText12Black"
              numberOfLines={1}
            >
              {playerName}
            </Text>
          </HStack>
        </Pressable>
        <HStack flex={0.6} alignItems="center">
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {battingPoints}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {bowlingPoints}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {fieldingPoints}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {otherPoints}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {total}
          </Text>
        </HStack>
      </HStack>
      {showDivider && (
        <Divider my={10} h={1} borderColor={newDesignColors.borderColor} />
      )}
    </VStack>
  );
};
