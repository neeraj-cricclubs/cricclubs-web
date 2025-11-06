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
import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import {
  followUnFollowThunk,
  getConnectionsListThunk,
  getUserDetailsThunk,
  getUserSocialDataThunk,
} from "../../api/thunks/userProfileThunk";
import { BgLoader } from "../../components/BgLoader";
import { ConditionalRender } from "../../components/ConditionalRender";
import CustomButton from "../../components/CustomButton";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import { Connection } from "../../interfaces/UserProfileInterface";
import {
  getPlayerConnections,
  getSelectedPlayerId,
  getUserDetails,
} from "../../store/selector";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  getProfileImageUrl,
  userProfileNavigationHandler,
} from "../../utils/common";
import { hideChat } from "../../utils/customAppUtils";
import { FOLLOW } from "../../utils/strings";
import { followConnectText } from "./ConnectionsScreen.helpers";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const ConnectionsScreen = () => {
  const navigation = useNavigation();
  const toast = useToast();

  const userDetails = useSelector(getUserDetails);
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const connectionsList = useSelector(getPlayerConnections) || [];
  const selectedUserId = useSelector(
    (state: ReducerState) => state?.userProfile?.selectedUserId
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [bgLoading, setBgLoading] = useState(false);

  const filteredConnections = useMemo(() => {
    if (!searchQuery) return connectionsList;
    return connectionsList.filter(({ firstName, lastName }) =>
      `${firstName} ${lastName}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [connectionsList, searchQuery]);

  const getDataHandler = async () => {
    setBgLoading(true);
    await dispatch(
      getConnectionsListThunk({
        playerId: Number(selectedPlayerId),
        userId: Number(selectedUserId),
      })
    );
    setBgLoading(false);
  };

  useEffect(() => {
    getDataHandler();
  }, []);

  const renderConnectionItem = useCallback(({ item }: { item: Connection }) => {
    const { profileImagePath, firstName, lastName, isConnected, isFollowing } =
      item;
    const isFollowingConnected =
      Number(isConnected) === 1 && Number(isFollowing) === 1;
    const buttonText = followConnectText(
      Number(isConnected),
      Number(isFollowing)
    );
    const isFollow = buttonText === FOLLOW;

    return (
      <HStack
        p={13}
        mb={10}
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
            setBgLoading(true);
            await userProfileNavigationHandler({
              id: String(item?.userId),
              navigation,
              toast,
            });
            setBgLoading(false);
          }}
        >
          <ConditionalRender
            condition={Platform.OS === "web"}
            ifTrue={
              <Image
                source={{ uri: getProfileImageUrl(profileImagePath ?? "") }}
                style={{ height: 45, width: 45, borderRadius: 45 }}
              />
            }
            ifFalse={
              <FastImage
                source={{ uri: getProfileImageUrl(profileImagePath ?? "") }}
                style={{ height: 45, width: 45, borderRadius: 45 }}
              />
            }
          />

          <HtmlEntitiesText
            text={`${firstName} ${lastName}`}
            variant="mediumText10Grey"
          />
        </Pressable>

        {isFollowingConnected ? (
          <Pressable onPress={() => {}}>
            <Image
              w={24}
              h={24}
              alt="Chat Icon"
              opacity={hideChat ? 0 : 1}
              source={require("../../../assets/icons/chatOutlineFilled.png")}
            />
          </Pressable>
        ) : (
          <CustomButton
            title={buttonText}
            onPress={async () => {
              if (isFollow) {
                setBgLoading(true);
                await dispatch(
                  followUnFollowThunk({
                    userId: Number(userDetails?.userId),
                    follow: "UNFOLLOW",
                  })
                );
                setBgLoading(false);
              } else if (buttonText === "Connect") {
              }

              await Promise.all([
                dispatch(
                  getUserDetailsThunk({ playerId: Number(selectedPlayerId) })
                ),
                dispatch(
                  getConnectionsListThunk({
                    playerId: Number(selectedPlayerId),
                  })
                ),
                dispatch(
                  getUserSocialDataThunk({
                    playerId: Number(userDetails?.userId),
                  })
                ),
              ]);
            }}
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
  }, []);

  return (
    <VStack flex={1} bg={newDesignColors.backgroundColor}>
      {bgLoading && <BgLoader />}
      <Input
        mx={13}
        my={15}
        h={45}
        px={10}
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
        data={filteredConnections}
        renderItem={renderConnectionItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={{ marginHorizontal: 13 }}
      />
    </VStack>
  );
};
