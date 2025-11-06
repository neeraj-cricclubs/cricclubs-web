import { HStack, Image, Pressable, Text } from "@gluestack-ui/themed";
import {
  DrawerActions,
  NavigationProp,
  useNavigation,
} from "@react-navigation/native";
import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../../routes/AppStack";
import { getSkipLogin } from "../../store/selector";
import { setIsLanguageModalOpen } from "../../store/slices/LoginSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { customClubName } from "../../utils/customAppUtils";

interface BottomTabbarHeaderProps {
  showSearch?: boolean;
  showLanguage?: boolean;
  showNotification?: boolean;
}

export const BottomTabbarHeader = ({
  showSearch = true,
  showLanguage = true,
  showNotification = true,
}: BottomTabbarHeaderProps) => {
  const { top: statusBarHeight } = useSafeAreaInsets();
  const skipLogin = useSelector(getSkipLogin);

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const notificationCount = useSelector(
    (state: ReducerState) => state?.notification?.notificationCount
  );

  return (
    <HStack
      p={13}
      pt={13 + statusBarHeight}
      justifyContent="space-between"
      bg={newDesignColors.primaryColor}
      gap={10}
    >
      <HStack gap={15} alignItems="center" flex={1}>
        <Pressable
          onPress={() => {
            navigation.dispatch(DrawerActions.openDrawer());
          }}
        >
          <Image
            w={24}
            h={24}
            alt="hamburger"
            source={require("../../../assets/icons/hamburger.png")}
          />
        </Pressable>
        {!customClubName && (
          <Image
            w={123}
            h={20}
            alt="logo1"
            source={require("../../../assets/icons/logo1.png")}
          />
        )}

        {customClubName && (
          <Text
            variant="mediumText14White"
            numberOfLines={1}
            flex={1}
            fontSize={12}
          >{`${customClubName}`}</Text>
        )}
      </HStack>

      <HStack gap={20} alignItems="center">
        {showLanguage && Platform.OS !== "web" && (
          <Pressable onPress={() => dispatch(setIsLanguageModalOpen(true))}>
            <Image
              w={20}
              h={20}
              alt="language"
              tintColor={newDesignColors.white}
              source={require("../../../assets/icons/language.png")}
            />
          </Pressable>
        )}
        {showSearch && (
          <Pressable onPress={() => navigation.navigate("SearchScreen")}>
            <Image
              w={20}
              h={20}
              alt="search"
              source={require("../../../assets/icons/search.png")}
            />
          </Pressable>
        )}
        {showNotification && (
          <>
            <Pressable
              onPress={() => {
                navigation.navigate("NotificationScreen");
              }}
            >
              <Image
                w={20}
                h={20}
                alt="notification"
                source={require("../../../assets/icons/notification.png")}
              />
            </Pressable>
            {!!notificationCount && notificationCount > 0 && !skipLogin && (
              <Pressable
                px={2}
                top={-10}
                right={-6}
                minWidth={18}
                minHeight={18}
                rounded={"$full"}
                position="absolute"
                alignItems="center"
                justifyContent="center"
                bg={newDesignColors.red}
                onPress={() => {
                  navigation.navigate("NotificationScreen");
                }}
              >
                <Text flexWrap="nowrap" variant="regularText10White">
                  {notificationCount}
                </Text>
              </Pressable>
            )}
          </>
        )}
      </HStack>
    </HStack>
  );
};
