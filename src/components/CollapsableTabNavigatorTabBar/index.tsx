import { HStack, Pressable, ScrollView, Text } from "@gluestack-ui/themed";
import React, { useEffect, useRef } from "react";
import { InteractionManager } from "react-native";
import { newDesignColors } from "../../styles/colors";
import { CollapsableTabNavigatorTabBarProps } from "./CollapsableTabNavigatorTabBar.interfaces";

export const CollapsableTabNavigatorTabBar = ({
  ...props
}: CollapsableTabNavigatorTabBarProps) => {
  const { tabNames, focusedTab, index, onTabPress, setFocusedTab } = props;
  const scrollViewRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>();

  const onPress = (tabName: string) => {
    InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        onTabPress(tabName); // Trigger the navigation tab press
        timeoutRef.current = setTimeout(() => {
          setFocusedTab(tabName);
        }, 300);
      }, 0);
    });
  };

  useEffect(() => {
    // Automatically scroll to the focused tab
    const tabWidth = 100; // Approximate width of each tab (adjust as needed)
    const scrollPosition = Math.max(0, index?.value * tabWidth - tabWidth * 2);
    scrollViewRef.current?.scrollTo({ x: scrollPosition, animated: true });
  }, [index.value]);

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <HStack
      px={13}
      py={10}
      backgroundColor={newDesignColors.backgroundColor}
      alignItems="center"
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: 12,
          justifyContent: "center",
          flexDirection: "row",
        }}
        ref={scrollViewRef}
      >
        {tabNames.map((tabName, idx) => {
          const isFocused = focusedTab.value === tabName;

          return (
            <Pressable
              key={tabName}
              py={10}
              px={16}
              rounded={11}
              onPress={() => onPress(tabName)}
              borderWidth={1}
              borderColor={
                isFocused
                  ? newDesignColors.primaryColor
                  : newDesignColors.borderColor
              }
              bg={
                isFocused ? newDesignColors.primaryColor : newDesignColors.white
              }
            >
              <Text
                variant={isFocused ? "mediumText12White" : "mediumTextBlack"}
              >
                {tabName}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </HStack>
  );
};
