import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "@gluestack-ui/themed";
import { RouteProp, useFocusEffect } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { decode } from "html-entities";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Dimensions, Platform } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { fetchClubsListThunk } from "../../api/thunks/liveScoringThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import LoaderComponent from "../../components/LoaderComponent";
import { Mode } from "../../interfaces/commonInterfaces";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";
import { getIsConnected } from "../../store/selector";
import { Club, storeClubDetails } from "../../store/slices/liveScoringSlice";
import { setSelectedLeague } from "../../store/slices/leaguesSlice";
import { AppDispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getProfileImageUrl } from "../../utils/common";
import {
  getStoredValueForKey,
  storeValueForKey,
} from "../../utils/LocalStorage";
import { LastScored } from "./LastScored";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

interface LeagueSelectionsScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: { type: Mode } }, "params">;
}

const windowWidth = Dimensions.get("window").width;
const cardSize = (windowWidth - 39) / 2;

export const LeagueSelectionsScreen = ({
  navigation,
  route,
}: LeagueSelectionsScreenProps<"leagueSelectionsScreen">) => {
  const { type } = route.params;

  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [leagues, setLeagues] = useState<Club[] | undefined>();
  const [previouslySelectedLeague, setPreviouslySelectedLeague] = useState();
  const isConnected = useSelector(getIsConnected);

  const dispatch = useDispatch<AppDispatch>();

  const getLeaguesData = async () => {
    setRefreshing(true);

    const clubsResponse = unwrapResult(await dispatch(fetchClubsListThunk()));
    setLeagues(clubsResponse?.data);

    setRefreshing(false);
  };

  useEffect(() => {
    (async () => {
      if (isConnected) {
        setIsLoading(true);
        await getLeaguesData();
        setIsLoading(false);
      } else {
        setIsLoading(false);
      }
    })();
  }, [isConnected]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const clubIdFromLocalStorage = await getStoredValueForKey("clubId");
        setPreviouslySelectedLeague(clubIdFromLocalStorage);
      })();
    }, [])
  );

  const clubsData = useMemo(
    () => leagues?.filter((item) => item?.role === "Playing"),
    [leagues]
  );

  const renderItem = useCallback(
    ({ item, index }) => (
      <View
        mb={14}
        alignItems="center"
        position="relative"
        mx={index % 2 === 0 ? 13 : 0}
      >
        <Pressable
          w={cardSize}
          h={cardSize}
          borderWidth={1}
          borderRadius={15}
          alignItems="center"
          justifyContent="center"
          bg={newDesignColors.white}
          borderColor={newDesignColors.borderColor}
          onPress={() => {
            // Update both global and local state
            dispatch(setSelectedLeague(item));
            storeValueForKey("clubId", JSON.stringify(item));
            dispatch(storeClubDetails(item));
            navigation.navigate("liveScoringScreen", {
              selectedLeague: item,
              type,
            });
          }}
        >
          <ConditionalRender
            condition={Platform.OS === "web"}
            ifTrue={
              <Image
                source={{ uri: getProfileImageUrl(item?.logo_file_path ?? "") }}
                style={{ height: 120, width: 120 }}
              />
            }
            ifFalse={
              <FastImage
                source={{ uri: getProfileImageUrl(item?.logo_file_path ?? "") }}
                style={{ height: 120, width: 120 }}
              />
            }
          />
        </Pressable>
        <Text
          mt={10}
          variant="cardText"
          isTruncated={true}
          ellipsizeMode="tail"
          maxWidth={(windowWidth - 39) / 2 - 16}
        >
          {decode(item?.clubName)}
        </Text>
        {item?.clubId == previouslySelectedLeague?.clubId && <LastScored />}
      </View>
    ),
    [clubsData, previouslySelectedLeague, type]
  );

  return isLoading ? (
    <LoaderComponent />
  ) : (
    clubsData && clubsData?.length > 0 && (
      <FlatList
        bg={newDesignColors.backgroundColor}
        pt={10}
        numColumns={2}
        data={clubsData}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={getLeaguesData}
            colors={[newDesignColors.primaryColor]}
          />
        }
      />
    )
  );
};
