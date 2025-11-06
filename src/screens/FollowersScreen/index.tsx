import {
  FlatList,
  HStack,
  Image,
  Input,
  InputField,
  InputIcon,
  InputSlot,
  Pressable,
  SearchIcon,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import _ from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";

import { useNavigation } from "@react-navigation/native";
import { Platform } from "react-native";
import { getFollowersListThunk } from "../../api/thunks/userProfileThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import CustomButton from "../../components/CustomButton";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import LoaderComponent from "../../components/LoaderComponent";
import { Followers } from "../../interfaces/UserProfileInterface";
import { getFollowersList, getUserDetails } from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  getProfileImageUrl,
  userProfileNavigationHandler,
} from "../../utils/common";
import { hideChat } from "../../utils/customAppUtils";
import { FOLLOW } from "../../utils/strings";
import { followConnectText } from "../ConnectionsScreen/ConnectionsScreen.helpers";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const FollowersScreen = () => {
  const navigation = useNavigation();
  const toast = useToast();

  const userDetails = useSelector(getUserDetails);
  const followersList = useSelector(getFollowersList) || [];

  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredFollowers, setFilteredFollowers] = useState(
    followersList || []
  );

  const memoizedFollowersList = useMemo(() => followersList, [followersList]);

  useEffect(() => {
    const fetchFollowers = async () => {
      if (userDetails?.userId) {
        setIsLoading(true);
        await dispatch(
          getFollowersListThunk({ playerId: Number(userDetails.userId) })
        );
        setIsLoading(false);
      }
    };

    fetchFollowers();
  }, [userDetails?.userId]);

  const debouncedSearch = useCallback(
    _.debounce((query) => {
      const filtered = memoizedFollowersList.filter((item) =>
        `${item?.firstName} ${item?.lastName}`
          .toLowerCase()
          .includes(query.toLowerCase())
      );
      setFilteredFollowers(filtered);
    }, 300),
    [memoizedFollowersList]
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery, debouncedSearch]);

  const renderFollowerItem = useCallback(
    ({ item, index }: { item: Followers; index: number }) => {
      const isFollow =
        followConnectText(
          Number(item?.isConnected),
          Number(item?.isFollowing)
        ) === FOLLOW;

      return (
        <HStack
          p={13}
          mb={10}
          key={index}
          borderWidth={1}
          borderRadius={10}
          alignItems="center"
          bg={newDesignColors.white}
          justifyContent="space-between"
          borderColor={newDesignColors.borderColor}
        >
          <Pressable
            gap={10}
            alignItems="center"
            flexDirection="row"
            onPress={async () => {
              await userProfileNavigationHandler({
                id: String(item?.userId),
                navigation,
                toast,
              });
            }}
          >
            <ConditionalRender
              condition={Platform.OS === "web"}
              ifTrue={
                <Image
                  source={{
                    uri: getProfileImageUrl(item?.profileImagePath ?? ""),
                  }}
                  style={{ height: 45, width: 45, borderRadius: 45 }}
                />
              }
              ifFalse={
                <FastImage
                  source={{
                    uri: getProfileImageUrl(item?.profileImagePath ?? ""),
                  }}
                  style={{ height: 45, width: 45, borderRadius: 45 }}
                />
              }
            />

            <HtmlEntitiesText
              text={`${item?.firstName} ${item?.lastName}`}
              variant="mediumText10Grey"
            />
          </Pressable>

          {Number(item?.isConnected) === 1 &&
          Number(item?.isFollowing) === 1 ? (
            <Pressable onPress={() => {}}>
              <Image
                w={24}
                h={24}
                alt=""
                opacity={hideChat ? 0 : 1}
                source={require("../../../assets/icons/chatOutlineFilled.png")}
              />
            </Pressable>
          ) : (
            <CustomButton
              title={followConnectText(
                Number(item?.isConnected),
                Number(item?.isFollowing)
              )}
              onPress={() => {}}
              pressableStyle={{
                marginRight: 8,
                borderRadius: 8,
                backgroundColor: isFollow
                  ? newDesignColors.white
                  : newDesignColors.primaryColor,
                borderColor: isFollow
                  ? newDesignColors.dotColor
                  : newDesignColors.primaryColor,
              }}
              textStyle={{
                color: isFollow
                  ? newDesignColors.dotColor
                  : newDesignColors.white,
              }}
            />
          )}
        </HStack>
      );
    },
    []
  );

  const sortedFollowers = useMemo(() => {
    return [...filteredFollowers]?.sort((a, b) => {
      const nameA = a.firstName.toLowerCase();
      const nameB = b.firstName.toLowerCase();
      if (nameA < nameB) return -1;
      if (nameA > nameB) return 1;
      return 0;
    });
  }, [filteredFollowers]);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1} bg={newDesignColors.backgroundColor}>
      <Input
        mx={13}
        my={15}
        px={10}
        h={45}
        borderWidth={1}
        borderRadius={10}
        bg={newDesignColors.white}
        variant="mediumText12Black"
        borderColor={newDesignColors.borderColor}
      >
        <InputSlot>
          <InputIcon as={SearchIcon} w={23} h={23} />
        </InputSlot>
        <InputField
          value={searchQuery}
          placeholder="Search..."
          onChangeText={setSearchQuery}
        />
      </Input>

      <FlatList
        data={sortedFollowers}
        renderItem={renderFollowerItem}
        keyExtractor={(item, index) => String(index)}
        contentContainerStyle={{ marginHorizontal: 13 }}
      />
    </VStack>
  );
};
