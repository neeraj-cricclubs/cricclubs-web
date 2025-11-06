import {
  Box,
  HStack,
  Image,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import React from "react";
import { Dimensions, Platform } from "react-native";
import { newDesignColors } from "../../../styles/colors";
import { RESOURCE_URL } from "../../../utils/constants";
import { ConditionalRender } from "../../ConditionalRender";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

const windowWidth = Dimensions.get("window").width;

export const NotificationCard = ({
  type,
  title,
  message,
  onPress,
  profilePicPath,
  timeDifference,
  readUnreadStatus,
  onPressAccept,
  onPressReject,
}: {
  type?: string;
  title: string;
  message: string;
  timeDifference: string;
  profilePicPath: string;
  readUnreadStatus: number;
  onPress: () => void;
  onPressAccept?: () => void;
  onPressReject?: () => void;
}) => {
  return (
    <Pressable mx={11} onPress={onPress}>
      {({ pressed }) => (
        <Box
          style={[
            {
              transform: [
                {
                  scale: pressed ? 0.95 : 1,
                },
              ],
            },
          ]}
        >
          <HStack
            py={12}
            px={13}
            borderWidth={1}
            borderRadius={10}
            alignItems="center"
            bg={
              readUnreadStatus
                ? newDesignColors.white
                : newDesignColors.secondaryColor2
            }
            justifyContent="space-between"
            borderColor={newDesignColors.borderColor}
          >
            <HStack gap={10} alignItems="center">
              <ConditionalRender
                condition={Platform.OS === "web"}
                ifTrue={
                  <Image
                    source={
                      profilePicPath
                        ? { uri: `${RESOURCE_URL}${profilePicPath}` }
                        : require("../../../../assets/default/user-cc.png")
                    }
                    style={{ width: 40, height: 40, borderRadius: 40 }}
                  />
                }
                ifFalse={
                  <FastImage
                    source={
                      profilePicPath
                        ? { uri: `${RESOURCE_URL}${profilePicPath}` }
                        : require("../../../../assets/default/user-cc.png")
                    }
                    style={{ width: 40, height: 40, borderRadius: 40 }}
                  />
                }
              />

              <VStack
                gap={type === "Connection Request" ? 2 : 4}
                width={
                  type === "Connection Request"
                    ? windowWidth - 170
                    : windowWidth - 127
                }
              >
                {title && title?.length > 0 && (
                  <Text variant="semiBoldMediumText10Black">{title}</Text>
                )}
                <Text variant="regularText10DotColor">{message}</Text>
                {type === "Connection Request" && (
                  <Text variant="semiBoldMediumText10Black">
                    {timeDifference}
                  </Text>
                )}
              </VStack>
            </HStack>

            {type === "Connection Request" ? (
              <HStack gap={10}>
                <Pressable onPress={onPressReject}>
                  <Image
                    source={require("../../../../assets/icons/circle-close.png")}
                    style={{ width: 28, height: 28 }}
                    resizeMode="contain"
                  />
                </Pressable>
                <Pressable onPress={onPressAccept}>
                  <Image
                    source={require("../../../../assets/icons/circle-tick.png")}
                    style={{ width: 28, height: 28 }}
                    resizeMode="contain"
                  />
                </Pressable>
              </HStack>
            ) : (
              <Text variant="semiBoldMediumText10Black">{timeDifference}</Text>
            )}
          </HStack>
        </Box>
      )}
    </Pressable>
  );
};
