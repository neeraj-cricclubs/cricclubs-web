import { FlatList, Text, VStack } from "@gluestack-ui/themed";
import { useCallback } from "react";
import { newDesignColors } from "../../../styles/colors";
import { DataType, DetailsStatsCardProps } from "./DetailsStatsCard.interfaces";
import React from "react";
import { HStack } from "@gluestack-ui/themed";

export const DetailsStatsCard = ({ data, children }: DetailsStatsCardProps) => {
  // StatsItem component
  const StatsItem = ({
    label,
    value,
    alignRight,
  }: DataType & { alignRight?: boolean }) => {
    return (
      <VStack
        flex={1}
        borderBottomWidth={1}
        py={10}
        borderBottomColor={newDesignColors.borderColor}
        alignItems={alignRight ? "flex-end" : "flex-start"}
      >
        <Text
          variant="mediumText11DotColor"
          pb={6}
          textAlign={alignRight ? "right" : "left"}
        >
          {label}
        </Text>
        <Text
          variant="semiBoldText12Black"
          textAlign={alignRight ? "right" : "left"}
        >
          {value}
        </Text>
      </VStack>
    );
  };

  // Render function for FlatList
  const renderStatItem = useCallback(
    ({ item, index }: { item: DataType | DataType[]; index: number }) => {
      if (Array.isArray(item)) {
        return (
          <HStack flex={1} key={index} justifyContent="space-between">
            {item.map((subItem, subIndex) => (
              <StatsItem
                key={subIndex}
                {...subItem}
                alignRight={subIndex % 2 === 1}
              />
            ))}
          </HStack>
        );
      }

      // If it's not an array, render the standard StatsItem
      return <StatsItem {...item} />;
    },
    []
  );

  return (
    <VStack
      flex={1}
      borderWidth={1}
      borderColor={newDesignColors.borderColor}
      borderRadius={15}
      bg={newDesignColors.white}
      px={10}
    >
      <FlatList
        data={data}
        renderItem={renderStatItem}
        keyExtractor={(item, index) => index.toString()}
      />

      {children}
    </VStack>
  );
};
