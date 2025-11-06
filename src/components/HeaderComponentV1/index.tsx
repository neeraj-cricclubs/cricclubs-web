import {
  HStack,
  Image,
  Pressable,
  Spinner,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../../routes/AppStack";
import { getNetInfoSlice, getStreamBalanceCount } from "../../store/selector";
import { ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { hideStreamingBalance } from "../../utils/customAppUtils";
import { LIVE_STREAMING_SCREEN } from "../../utils/strings";
import { HeaderComponentProps } from "./HeaderComponent.Interface";

const windowWidth = Dimensions.get("window").width;

export const HeaderComponentV1 = ({
  title,
  title1,
  title2,
  onBackPress,
  onPressMore,
  headerRight,
  onPressInfo,
  onPressShare,
  onPressRefresh,
  showMore = false,
  showInfo = false,
  showReload = false,
  enableShare = false,
  disableOnlineButton = false,
}: HeaderComponentProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const netInfo = useSelector(getNetInfoSlice);
  const streamBalance = useSelector(getStreamBalanceCount);
  const isRefreshing = useSelector(
    (state: ReducerState) => state.myMatches.isRefreshing
  );

  const { top: statusBarHeight } = useSafeAreaInsets();

  return (
    <VStack bg={newDesignColors.primaryColor}>
      <View
        position="relative"
        h={statusBarHeight + 50}
        alignItems="center"
        justifyContent="center"
      >
        <Pressable
          left={13}
          bottom={13}
          zIndex={9999}
          position="absolute"
          onPress={() => {
            if (onBackPress) {
              onBackPress();
            }
            navigation.goBack();
          }}
        >
          <Image
            style={{ width: 24, height: 24 }}
            source={require("../../../assets/icons/backIcon.png")}
            alt=""
          />
        </Pressable>

        <VStack
          position="absolute"
          bottom={!!title1 && !!title2 ? 4 : 15}
          alignItems="center"
        >
          <Text
            numberOfLines={1}
            variant="headerText"
            maxWidth={windowWidth - 80}
          >
            {title}
          </Text>
          {!!title1 && (
            <Text
              numberOfLines={1}
              maxWidth={windowWidth - 80}
              variant="semiBoldText10White"
            >
              {title1}
            </Text>
          )}
          {!!title2 && (
            <Text
              numberOfLines={1}
              maxWidth={windowWidth - 80}
              variant="regularText10White"
            >
              {title2}
            </Text>
          )}
        </VStack>

        {showReload &&
          (isRefreshing ? (
            <Spinner
              right={47}
              bottom={10}
              position="absolute"
              color={newDesignColors.white}
            />
          ) : (
            <Pressable
              right={47}
              bottom={10}
              position="absolute"
              onPress={onPressRefresh}
            >
              <Image
                w={24}
                h={24}
                alt=""
                source={require("../../../assets/icons/refresh.png")}
              />
            </Pressable>
          ))}

        {showMore && (
          <Pressable
            right={13}
            bottom={13}
            position="absolute"
            onPress={onPressMore}
          >
            <Image
              style={{ width: 24, height: 24 }}
              source={require("../../../assets/icons/moreWhite.png")}
              alt=""
            />
          </Pressable>
        )}

        {showInfo && (
          <Pressable
            right={13}
            bottom={13}
            position="absolute"
            onPress={onPressInfo}
          >
            <Image
              style={{ width: 24, height: 24 }}
              tintColor={newDesignColors.white}
              source={require("../../../assets/icons/info.png")}
              alt=""
            />
          </Pressable>
        )}

        {enableShare && (
          <Pressable
            right={13}
            bottom={10}
            position="absolute"
            onPress={onPressShare}
          >
            <Image
              style={{ width: 24, height: 24 }}
              source={require("../../../assets/icons/shareWhite.png")}
              alt=""
            />
          </Pressable>
        )}

        {headerRight}

        {!disableOnlineButton && (
          <>
            {title === LIVE_STREAMING_SCREEN && !hideStreamingBalance ? (
              <Pressable
                right={13}
                position="absolute"
                bottom={11}
                onPress={() =>
                  navigation.navigate("LiveStreamingBalanceScreen")
                }
              >
                <HStack
                  px={5}
                  py={6.5}
                  borderRadius={150}
                  bg={newDesignColors.white}
                >
                  <Text variant="semiBoldText10Orange">
                    {t("BALANCE")}: {streamBalance ?? 0}
                  </Text>
                </HStack>
              </Pressable>
            ) : (
              <HStack right={13} position="absolute" bottom={18}>
                {netInfo ? (
                  <Image
                    // mt={statusBarHeight + 17}
                    style={{ width: 45, height: 13 }}
                    source={require("../../../assets/icons/onlineIcon.png")}
                    alt=""
                  />
                ) : (
                  <Image
                    // mt={statusBarHeight + 17}
                    style={{ width: 45, height: 13 }}
                    source={require("../../../assets/icons/offlineIcon.png")}
                    alt=""
                  />
                )}
              </HStack>
            )}
          </>
        )}
      </View>
    </VStack>
  );
};
