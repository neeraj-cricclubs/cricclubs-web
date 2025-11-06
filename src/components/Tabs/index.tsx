import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import React, { useEffect, useState } from "react";
import { TextStyle, ViewStyle } from "react-native";
import { newDesignColors } from "../../styles/colors";
import { TabDataProps, TabsProps } from "./Tabs.interfaces";

export const Tabs = <T extends TabDataProps[]>({
  data,
  onChangeTab,
  defaultTab,
  tabsContainerStyle,
  tabType = "pill",
  activeTextColor = newDesignColors.white,
  tabTextStyle,
  tabTextVariant = "cardText1",
}: TabsProps<T>) => {
  const [selectedTab, setSelectedTab] = useState<TabDataProps>();

  useEffect(() => {
    const tab = data?.find((tab) => tab.key === defaultTab);
    setSelectedTab(tab);
  }, [defaultTab]);

  const getTabStyle = (key: string): ViewStyle => {
    switch (tabType) {
      case "pill":
        return {
          flex: 1,
          backgroundColor:
            selectedTab?.key === key
              ? newDesignColors.primaryColor
              : newDesignColors.white,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: newDesignColors.borderColor,
          borderRadius: 15,
          padding: 10,
          marginLeft: 5,
          marginBottom: 5,
        };
      case "normal":
        return {
          flex: 1,
          backgroundColor: newDesignColors.white,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 0,
          borderBottomWidth: selectedTab?.key === key ? 2 : 0,
          borderBottomColor:
            selectedTab?.key === key ? newDesignColors?.primaryColor : "",
          padding: 10,
        };
      default:
    }

    return {
      flex: 1,
      backgroundColor:
        selectedTab?.key === key
          ? newDesignColors.primaryColor
          : newDesignColors.white,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: newDesignColors.borderColor,
      borderRadius: 15,
      padding: 10,
    };
  };

  const textStyle: TextStyle = {
    textAlign: "center",
  };

  useEffect(() => {
    const tab = data?.find((tab) => tab.key === defaultTab);
    setSelectedTab(tab || data[0]);
  }, [defaultTab]);

  return (
    <View flex={1}>
      <HStack gap={5} style={tabsContainerStyle}>
        {data?.map((tab) => (
          <View flex={1}>
            <Pressable
              key={tab?.key}
              onPress={() => {
                onChangeTab?.(tab?.key);
                setSelectedTab(tab);
              }}
              style={getTabStyle(tab?.key)}
            >
              <Text
                style={{ ...textStyle, ...tabTextStyle }}
                variant={tabTextVariant}
                color={
                  selectedTab?.key === tab?.key
                    ? activeTextColor
                    : newDesignColors?.dotColor
                }
              >
                {tab?.title}
              </Text>
              {tab?.subtitle && (
                <Text
                  style={{ ...textStyle, ...tabTextStyle }}
                  variant={tabTextVariant}
                  color={
                    selectedTab?.key === tab?.key
                      ? activeTextColor
                      : newDesignColors?.dotColor
                  }
                >
                  {tab?.subtitle}
                </Text>
              )}
            </Pressable>
          </View>
        ))}
      </HStack>
      <View flex={1}>{selectedTab?.children}</View>
    </View>
  );
};
