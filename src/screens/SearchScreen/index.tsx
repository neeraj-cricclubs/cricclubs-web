import {
  Center,
  FlatList,
  HStack,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  useToast,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";

import { Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { debounce } from "lodash";
import {
  getConnectionSuggestionsThunk,
  getSearchResultsThunk,
} from "../../api/thunks/searchScreenThunk";
import { followUnFollowThunk } from "../../api/thunks/userProfileThunk";
import { Avatar } from "../../components/Avatar";
import CustomButton from "../../components/CustomButton";
import { EmptyDataComponent } from "../../components/EmptyDataComponent";
import { HorizontalScrollingTabs } from "../../components/HorizontalScrollingTabs";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import LoaderComponent from "../../components/LoaderComponent";
import { SearchComponent } from "../../components/SearchComponent";
import { ConnectionSuggestionsProps } from "../../interfaces/SearchScreenInterface";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getConnectionSuggestionList,
  getSearchResults,
  getSkipLogin,
  getUserLoginDetails,
} from "../../store/selector";
import { setSelectedLeague } from "../../store/slices/leaguesSlice";
import { setSessionExpired } from "../../store/slices/LoginSlice";
import { setIsMultiSportSupportModalOpen } from "../../store/slices/multiSportSupportSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { userProfileNavigationHandler } from "../../utils/common";
import {
  CriteriaType,
  RenderLeaguesListProps,
  RenderSuggestionsListProps,
  SectionHeaderProps,
} from "./SearchScreen.interface";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

const SectionHeader = ({ title }: SectionHeaderProps) => {
  return (
    <Text variant="semiBoldText15Black" mb={10}>
      {title}
    </Text>
  );
};

export const SearchScreen = () => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const toast = useToast();

  const connectionSuggestionList = useSelector(getConnectionSuggestionList);
  const searchResults = useSelector(getSearchResults);
  const loginDetails = useSelector(getUserLoginDetails);
  const skipLogin = useSelector(getSkipLogin);

  const { leaguesList = [], usersList = [] } = searchResults ?? {};

  const [searchQuery, setSearchQuery] = useState("");
  const [follwingPlayers, setFollwingPlayers] = useState<number[]>([]);
  const [selectedTab, setSelectedTab] = useState<number>(0);
  const [searchCriteria, setSearchCriteria] = useState<CriteriaType>();
  const [showValidationError, setShowValidationError] = useState(false);
  const [isSearchBarFocused, setIsSearchBarFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [resultsLoading, setResultsLoading] = useState(false);

  const tabs = useMemo(
    () => [
      { id: 0, value: "All" },
      { id: 1, value: "Leagues" },
      { id: 2, value: "People" },
    ],
    []
  );

  const getConnectionSuggestionsHandler = async () => {
    // This function will still be called on screen load
    // You can choose to add a loader here if needed
    await dispatch(getConnectionSuggestionsThunk({}));
  };

  const getSearchResultsDebounced = useCallback(
    debounce((text: string, criteria?: CriteriaType) => {
      if (text?.length >= 3) {
        setResultsLoading(true);
        dispatch(
          getSearchResultsThunk({
            searchText: text,
            searchCriteria: criteria,
          })
        ).finally(() => {
          setResultsLoading(false);
        });
      }
    }, 500),
    []
  );

  const getSearchResultsHandler = async (
    text: string,
    criteria?: CriteriaType
  ) => {
    if (text?.length < 3) {
      setShowValidationError(true);
      return;
    }

    setShowValidationError(false);
    setResultsLoading(true);
    await dispatch(
      getSearchResultsThunk({
        searchText: text,
        searchCriteria: criteria,
      })
    );
    setResultsLoading(false);
  };

  const updateSearchQuery = (text: string) => {
    setSearchQuery(text);
    setShowValidationError(false);

    if (text?.length >= 3) {
      setShowSuggestions(true);
      getSearchResultsDebounced(text, searchCriteria);
    } else {
      setShowSuggestions(false);
      getSearchResultsDebounced.cancel();
    }
  };

  const followHandler = async (data: ConnectionSuggestionsProps) => {
    if (skipLogin) {
      dispatch(setSessionExpired(true));
    } else {
      setResultsLoading(true);
      if (
        !follwingPlayers?.includes(data?.userId) &&
        data.isFollowing === "0"
      ) {
        const response = await unwrapResult(
          await dispatch(
            followUnFollowThunk({ userId: data?.userId, follow: "FOLLOW" })
          )
        );
        if (response?.responseState) {
          setFollwingPlayers([...follwingPlayers, data?.userId]);
        }
      } else {
        const response = await unwrapResult(
          await dispatch(
            followUnFollowThunk({
              userId: Number(data?.userId),
              follow: "UNFOLLOW",
            })
          )
        );

        if (response?.responseState) {
          setFollwingPlayers((prev) =>
            prev?.filter((item) => item !== data?.userId)
          );
        }
      }
      setResultsLoading(false);
    }
  };

  const renderSuggestionsList = useCallback(
    ({ item, index }: RenderSuggestionsListProps) => {
      return (
        <Pressable
          alignItems="center"
          flexDirection="row"
          justifyContent="space-between"
          p={12}
          bg={newDesignColors.white}
          borderWidth={1}
          borderColor={newDesignColors?.borderColor}
          borderRadius={10}
          onPress={async () => {
            setResultsLoading(true);
            await userProfileNavigationHandler({
              id: String(item?.userId),
              navigation,
              toast,
            });
            setResultsLoading(false);
          }}
        >
          <View flexDirection="row" alignItems="center" gap={10} flex={1}>
            <Avatar
              logoFilePath={item?.profilePicPath.trim() ?? ""}
              size={50}
              title={`${item?.firstName ?? ""} ${item?.lastName ?? ""}`}
              fontSize={13}
            />

            <Text variant="semiBoldMediumText10Black" flex={1}>{`${
              item?.firstName ? item?.firstName?.trim() : ""
            } ${item?.lastName ? item?.lastName?.trim() : ""}`}</Text>
          </View>

          {((!skipLogin &&
            item.isFollowing === "0" &&
            item.userId !== loginDetails?.userId &&
            item.claimStatus === "Verified") ||
            (!skipLogin && item?.isFollowing === "1")) && (
            <CustomButton
              title={
                item?.isFollowing === "1" ||
                follwingPlayers?.includes(item?.userId)
                  ? t("FOLLOWING")
                  : t("FOLLOW")
              }
              pressableStyle={{
                backgroundColor: newDesignColors.white,
                borderRadius: 8,
              }}
              textStyle={{
                color: newDesignColors?.primaryColor,
                fontSize: 11,
              }}
              onPress={() => {
                followHandler(item);
              }}
            />
          )}
        </Pressable>
      );
    },
    [follwingPlayers, userProfileNavigationHandler]
  );

  const renderLeaguesList = useCallback(
    ({ item, index }: RenderLeaguesListProps) => {
      return (
        <Pressable
          flexDirection="row"
          alignItems="center"
          justifyContent="space-between"
          p={12}
          bg={newDesignColors.white}
          borderWidth={1}
          borderColor={newDesignColors?.borderColor}
          borderRadius={10}
          onPress={() => {
            if (item?.sport === "Cricket") {
              // dispatch(setSelectedLeague({ clubId: item?.clubId } as any));
              dispatch(setSelectedLeague(item as any));
              navigation.navigate("LeagueTabs");
            } else {
              dispatch(setIsMultiSportSupportModalOpen(true));
            }
          }}
        >
          <HStack alignItems="center" gap={10} flex={1}>
            <Avatar
              logoFilePath={item?.logoFilePath ?? ""}
              size={50}
              title={item?.clubName}
              fontSize={13}
            />
            <VStack gap={6} flex={1}>
              <HtmlEntitiesText
                text={item?.clubName}
                variant="semiBoldMediumText10Black"
                style={{ flex: 1 }}
              />
              <HStack alignItems="center" gap={2}>
                <Image
                  source={require("../../../assets/icons/location.png")}
                  w={16}
                  h={16}
                  alt=""
                />
                <Text variant="mediumText10DotColor">{item?.location}</Text>
              </HStack>
            </VStack>
          </HStack>
          <Image
            source={require("../../../assets/icons/arrowRight.png")}
            h={24}
            w={21}
            alt=""
          />
        </Pressable>
      );
    },
    []
  );

  const onChangeTabHandler = (id: string) => {
    let criteria: CriteriaType;
    if (id === "0") {
      criteria = undefined;
    } else if (id === "1") {
      criteria = "league";
    } else if (id === "2") {
      criteria = "people";
    }
    setSearchCriteria(criteria);
    if (searchQuery?.length >= 3) {
      getSearchResultsHandler(searchQuery, criteria);
    }
    setSelectedTab(Number(id));
  };

  useEffect(() => {
    !!loginDetails && getConnectionSuggestionsHandler();
  }, []);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: newDesignColors.backgroundColor }}
    >
      <StatusBar
        // barStyle="dark-content"
        backgroundColor={newDesignColors.primaryColor}
        translucent={true}
      />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 13,
          paddingBottom: 20,
          paddingTop: 10,
        }}
      >
        <HStack alignItems="center" gap={10}>
          <Pressable onPress={() => navigation.goBack()}>
            <Image
              source={require("../../../assets/icons/black-arrow-left.png")}
              h={25}
              w={25}
              alt="Back Button"
            />
          </Pressable>
          <SearchComponent
            placeholder={t("SEARCH")}
            setSearchQuery={updateSearchQuery}
            searchQuery={searchQuery}
            onSubmit={() =>
              getSearchResultsHandler(searchQuery, searchCriteria)
            }
            showError={showValidationError}
            onFocus={() => setIsSearchBarFocused(true)}
            onBlur={() => {
              setIsSearchBarFocused(false);
            }}
            autoFocus={true}
            containerStyle={{ width: "90%" }}
          />
        </HStack>
        {showValidationError && (
          <Text
            color="red"
            variant="mediumText10"
            style={{ opacity: showValidationError ? 1 : 0 }}
            py={5}
            pl={40}
          >
            Enter at least 3 characters
          </Text>
        )}
        <HorizontalScrollingTabs data={tabs} onPressTab={onChangeTabHandler} />

        {resultsLoading ? (
          <Center h={200}>
            <LoaderComponent />
          </Center>
        ) : (
          <>
            {!showSuggestions && (
              <VStack mb={10}>
                <SectionHeader title="Suggestions" />
                <FlatList
                  data={connectionSuggestionList}
                  renderItem={renderSuggestionsList}
                  contentContainerStyle={{ gap: 7 }}
                />
              </VStack>
            )}

            {showSuggestions &&
              (selectedTab === 1 || selectedTab === 0) &&
              !!leaguesList && (
                <VStack mb={10}>
                  <SectionHeader title="Leagues" />
                  <FlatList
                    data={leaguesList}
                    renderItem={renderLeaguesList}
                    contentContainerStyle={{ gap: 7 }}
                    ListEmptyComponent={
                      <EmptyDataComponent
                        title={t("SEARCH_NO_LEAGUES_FOUND")}
                      />
                    }
                  />
                </VStack>
              )}

            {showSuggestions &&
              (selectedTab === 2 || selectedTab === 0) &&
              !!usersList && (
                <VStack mb={10}>
                  <SectionHeader title="Peoples" />
                  <FlatList
                    data={usersList}
                    renderItem={renderSuggestionsList}
                    contentContainerStyle={{ gap: 7 }}
                    ListEmptyComponent={
                      <EmptyDataComponent title={t("SEARCH_NO_PEOPLE_FOUND")} />
                    }
                  />
                </VStack>
              )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
