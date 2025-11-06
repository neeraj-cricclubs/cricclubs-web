// import { useIsFocused, useNavigation } from "@react-navigation/native";
import { FlatList, RefreshControl, VStack } from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { getleaguesThunk } from "../../../api/thunks/leaguesThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../components/EmptyDataComponent";
import { LeagueCard } from "../../../components/LeagueCard";
import { Role } from "../../../components/LeagueCard/LeagueCard.helpers";
import LoaderComponent from "../../../components/LoaderComponent";
import { LeaguesTabParamsList } from "../../../interfaces/NavigationInterface";
import { getClubsList, getSkipLogin } from "../../../store/selector";
import {
  clearLeaguesData,
  setClubsList,
  setSelectedLeague,
} from "../../../store/slices/leaguesSlice";
import { storeClubDetails } from "../../../store/slices/liveScoringSlice";
import { setIsMultiSportSupportModalOpen } from "../../../store/slices/multiSportSupportSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import {
  getStoredValueForKey,
  storeValueForKey,
} from "../../../utils/LocalStorage";
import { associationName, customClubId } from "../../../utils/customAppUtils";
import { glDispatch } from "../../../utils/perf-improvement/gl-redux/gl-redux";

export interface Club {
  clubId: number;
  clubName: string;
  logo_file_path?: string;
  location: string;
  status: any;
  role: string;
  isAcademy: number;
  allowPlayerCustomId: number;
  sport: string;
}

export const LeaguesScreen = ({}: LeaguesTabParamsList<"Leagues">) => {
  const navigation = useNavigation();

  const { t } = useTranslation();

  const skipLogin = useSelector(getSkipLogin);
  const clubsList = useSelector(getClubsList);

  const [isLoading, setIsLoading] = useState(false);
  const initialRender = useRef(true);
  // const [clubsList, setClubsList] = useState<Club[]>([]);
  const isFocused = useIsFocused();

  const isCustomApp = useMemo(
    () => customClubId > 0 || associationName,
    [customClubId, associationName]
  );

  const getLeaguesData = async () => {
    initialRender.current && !clubsList && setIsLoading(true);

    const storedLeagues = await getStoredValueForKey("recentLeagues");
    let recentLeagues = storedLeagues ? storedLeagues : [];

    if (!Array.isArray(recentLeagues)) {
      recentLeagues = [];
    }

    const tempArray: Club[] = [];

    if (skipLogin && !isCustomApp) {
      // Add "Recent" leagues from storedLeagues
      recentLeagues.forEach((recentLeague: any) => {
        tempArray.push({ ...recentLeague, role: "Recent" });
      });
    }

    if (customClubId > 0 || associationName || (!skipLogin && !isCustomApp)) {
      const response = unwrapResult(await dispatch(getleaguesThunk()));

      // Add "Recent" leagues first
      recentLeagues.forEach((recentLeague: any) => {
        const existingLeague = response?.data?.find(
          (league: Club) => league?.clubId === recentLeague?.clubId
        );
        if (existingLeague) {
          tempArray.push(existingLeague);
        }
        if (!existingLeague) {
          tempArray.push({ ...recentLeague, role: "Recent" });
        }
      });

      // Add remaining unique leagues from the response
      response?.data?.forEach((league: Club) => {
        const isAlreadyInTemp = tempArray.some(
          (item) => item.clubId === league.clubId
        );
        if (!isAlreadyInTemp) {
          tempArray.push(league);
        }
      });
    }

    dispatch(setClubsList(tempArray));

    initialRender.current = false;

    setIsLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      getLeaguesData();
      // dispatch(
      //   setMatchesResultFilter({
      //     clubId: undefined,
      //     teamId: "All Teams",
      //     year: "All Years",
      //     seriesId: "All Series",
      //   })
      // );
      // dispatch(setLeagueTeamFilter({ seriesId: undefined }));
    }
  }, [isFocused]);

  const onClickLeagueCard = useCallback((league: Club) => {
    dispatch(setSelectedLeague(league));

    if (league?.sport === "Cricket") {
      navigation?.navigate("LeagueTabs");
      storeValueForKey("clubId", JSON.stringify(league));
      glDispatch(storeClubDetails(league));
    } else {
      dispatch(setIsMultiSportSupportModalOpen(true));
    }

    setTimeout(async () => {
      dispatch(clearLeaguesData({}));
      const storedLeagues = await getStoredValueForKey("recentLeagues");
      let recentLeagues: Club[] = [];
      if (storedLeagues) {
        try {
          recentLeagues = storedLeagues;
        } catch (parseError) {
          console.error("Error parsing recentLeagues JSON:", parseError);
          recentLeagues = [];
        }
      }
      // Remove any existing entry with the same `clubId`
      const filteredLeagues = recentLeagues.filter(
        (existingLeague: Club) => existingLeague?.clubId !== league?.clubId
      );
      filteredLeagues.unshift(league);
      storeValueForKey("recentLeagues", JSON.stringify(filteredLeagues));
    }, 50);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: Club; index: number }) => {
      return (
        <LeagueCard
          item={item}
          role={item?.role as Role}
          location={item?.location}
          leagueName={item?.clubName}
          logo={item?.logo_file_path}
          onClickLeagueCard={onClickLeagueCard}
          key={index}
        />
      );
    },
    []
  );

  const keyExtractor = useCallback((_, index: number) => index?.toString(), []);

  // if (skipLogin) {
  //   return <SkipLoginComponent />;
  // }

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1} flexGrow={1} key={1}>
          <FlatList
            // flex={1}
            scrollEnabled
            data={clubsList}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            contentContainerStyle={{
              paddingBottom: 120,
              paddingHorizontal: 13,
              flexGrow: 1,
            }}
            initialNumToRender={7}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={getLeaguesData}
                colors={[newDesignColors.primaryColor]}
              />
            }
            ListEmptyComponent={
              <EmptyDataComponent title={t("MY_GAMES_LEAGUES_EMPTY")} />
            }
            // estimatedItemSize={83}
          />
        </VStack>
      }
    />
  );
};
