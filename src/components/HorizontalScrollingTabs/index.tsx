import { HStack, Pressable, ScrollView, Text } from "@gluestack-ui/themed";
import React, { useEffect, useRef, useState } from "react";
import { IdValue } from "../../interfaces/ScoringInterface";
import { newDesignColors } from "../../styles/colors";
import { HorizontalScrollingTabsProps } from "./HorizontalScrollingTabs.interface";

export const HorizontalScrollingTabs = ({
  data,
  onPressTab,
  disableFocus = false,
}: HorizontalScrollingTabsProps) => {
  const scrollViewRef = useRef(null);
  const [focusedIndex, setFocuedIndex] = useState(0);

  useEffect(() => {
    // Automatically scroll to the focused tab
    const tabWidth = 100; // Approximate width of each tab (adjust as needed)
    const scrollPosition = Math.max(0, focusedIndex * tabWidth - tabWidth * 2);
    scrollViewRef.current?.scrollTo({ x: scrollPosition, animated: true });
  }, [focusedIndex]);

  const onPress = (item: IdValue, index: number) => {
    onPressTab?.(String(item?.id));
    !disableFocus && setFocuedIndex(index);
  };

  return (
    <HStack
      pb={15}
      pt={8}
      backgroundColor={newDesignColors.backgroundColor}
      alignItems="center"
    >
      <ScrollView
        horizontal
        ref={scrollViewRef}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: 12,
          justifyContent: "center",
          flexDirection: "row",
        }}
      >
        {data?.map((item, index) => {
          const isFocused = focusedIndex === index;

          return (
            <Pressable
              key={index}
              py={10}
              px={16}
              rounded={11}
              onPress={() => onPress(item, index)}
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
                {item?.value}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </HStack>
  );
};
