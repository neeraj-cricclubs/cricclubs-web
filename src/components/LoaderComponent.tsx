import { HStack, Spinner, Text, View } from "@gluestack-ui/themed";
import React from "react";
import { useTranslation } from "react-i18next";
import { newDesignColors } from "../styles/colors";
import { height, width } from "../utils/common";
import { ConditionalRender } from "./ConditionalRender";

const LoaderComponent = ({
  text,
  isFullScreen,
}: {
  text?: string;
  isFullScreen?: boolean;
}) => {
  const { t } = useTranslation();

  const displayText = text || t("PLEASE_WAIT");

  const Loader = () => (
    <View
      flex={1}
      p={10}
      alignItems="center"
      justifyContent="center"
      // bg={newDesignColors.white}
    >
      <HStack space="sm">
        <Spinner color={newDesignColors.primaryColor} />
        <Text variant="mediumText15Black">{displayText}</Text>
      </HStack>
    </View>
  );

  return (
    <ConditionalRender
      condition={isFullScreen}
      ifTrue={
        <View
          h={height}
          w={width}
          position="absolute"
          zIndex={999}
          bg={newDesignColors.white}
        >
          <Loader />
        </View>
      }
      ifFalse={<Loader />}
    />
  );
};

export default LoaderComponent;
