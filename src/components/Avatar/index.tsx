import { Image, Text, View } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../styles/colors";
import { getNameLetters } from "../../utils/common";
import { RESOURCE_URL, DEFAULT_PROFILE } from "../../utils/constants";
import { ConditionalRender } from "../ConditionalRender";
import { AvatarProps } from "./Avatar.interface";

export const Avatar = ({
  size,
  title,
  logoFilePath,
  fontSize = 13,
}: AvatarProps) => {
  const hasPrefix =
    (logoFilePath != "" && logoFilePath?.startsWith(RESOURCE_URL)) ||
    (logoFilePath != "" && logoFilePath === DEFAULT_PROFILE);
  const finalUrl =
    logoFilePath === ""
      ? ""
      : hasPrefix
      ? logoFilePath
      : `${RESOURCE_URL}${logoFilePath}`;

  return (
    <ConditionalRender
      condition={!!logoFilePath}
      ifTrue={
        <Image
          source={{
            // uri: `${RESOURCE_URL}${logoFilePath}`,
            uri: finalUrl,
          }}
          alt=""
          w={size}
          h={size}
          bg={newDesignColors.white}
          borderRadius={size / 2}
        />
      }
      ifFalse={
        <View
          w={size}
          h={size}
          alignItems="center"
          justifyContent="center"
          borderRadius={999}
          bg={newDesignColors.primaryColor50Opacity}
        >
          <Text
            variant="textSemiBold13HeaderBackGroundColor"
            fontSize={fontSize}
          >
            {getNameLetters(title ?? "")}
          </Text>
        </View>
      }
    />
  );
};
