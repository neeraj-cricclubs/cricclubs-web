import { HStack, Pressable, Text } from "@gluestack-ui/themed";
import React, { useCallback } from "react";
import { newDesignColors } from "../../styles/colors";
import { BallLengthTypes } from "../ScoreCardPitchMapAnalytics/ScoreCardPitchMapAnalytics.helpers";

interface Data {
  id: number;
  label: BallLengthTypes;
  value: BallLengthTypes;
}

interface ScoreCardBadgsProps {
  data: Data[];
  selectedBadges: Data[];
  onClickAll: (value: boolean) => void;
  setSelectedBadges: ({ value }: { value: Data[] }) => void;
}

const isAllSelectedExceptAll = ({
  data,
  selectedBadges,
}: {
  data: Data[];
  selectedBadges: Data[];
}) => {
  // Filter out the "All" item from checkBoxData
  const checkBoxDataWithoutAll = data.filter(
    (item) => item.label !== BallLengthTypes.All
  );

  // Check if every item in checkBoxDataWithoutAll is in selectedBadges
  return checkBoxDataWithoutAll.every((checkBoxItem) =>
    selectedBadges.some(
      (badge) =>
        badge.id === checkBoxItem.id && badge.value === checkBoxItem.value
    )
  );
};

export const ScoreCardBadges = ({
  data,
  onClickAll,
  selectedBadges,
  setSelectedBadges,
}: ScoreCardBadgsProps) => {
  const handlePress = useCallback(
    (item: Data, isSelected: boolean) => {
      if (item.value === BallLengthTypes.All) {
        if (
          selectedBadges.some((badge) => badge.value === BallLengthTypes.All)
        ) {
          setSelectedBadges({ value: [] });
          onClickAll(false);
        } else {
          setSelectedBadges({ value: data });
          onClickAll(true);
        }
      } else {
        const isAllSelected = selectedBadges.some(
          (badge) => badge.value === BallLengthTypes.All
        );

        let updatedBadges;

        if (isSelected) {
          updatedBadges = selectedBadges.filter(
            (badge) => badge.id !== item.id
          );
        } else {
          updatedBadges = [...selectedBadges, item];
        }

        if (isAllSelected) {
          updatedBadges = updatedBadges.filter(
            (badge) => badge.value !== BallLengthTypes.All
          );
        }

        if (isAllSelectedExceptAll({ data, selectedBadges: updatedBadges })) {
          setSelectedBadges({
            value: [
              ...updatedBadges,
              { id: 1, label: BallLengthTypes.All, value: BallLengthTypes.All },
            ],
          });
        } else {
          setSelectedBadges({ value: updatedBadges });
        }
      }
    },
    [selectedBadges, setSelectedBadges, data]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Data; index: number }) => {
      const isSelected = selectedBadges?.some((badge) => badge.id === item.id);

      return (
        <Pressable
          key={index}
          p={10}
          flexShrink={1}
          borderWidth={1}
          borderRadius={15}
          alignItems="center"
          justifyContent="center"
          borderColor={item?.color}
          bg={isSelected ? item?.color : newDesignColors.white}
          onPress={() => handlePress(item, isSelected)}
        >
          <Text
            fontSize={10}
            numberOfLines={1}
            textAlign="center"
            variant="cardText1"
            color={
              item?.label  === 1 ? newDesignColors?.dotColor:
              isSelected ? newDesignColors?.white : newDesignColors?.dotColor
            }
          >
            {item?.label}
          </Text>
        </Pressable>
      );
    },
    [selectedBadges]
  );

  return (
    <HStack
      mx={13}
      my={14}
      gap={10}
      flexWrap="wrap"
      alignItems="center"
      justifyContent="center"
    >
      {data?.map((item: Data, index: number) => renderItem({ item, index }))}
    </HStack>
  );
};
