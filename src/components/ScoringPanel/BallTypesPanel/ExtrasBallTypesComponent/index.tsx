import { FlatList, Pressable, Text, View } from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { newDesignColors } from "../../../../styles/colors";
import { Value } from "../BallTypesPanel.interfaces";
import { ExtrasBallTypesComponentProps } from "./ExtrasBallTypesComponent.interfaces";

export const ExtrasBallTypesComponent = ({
  data,
  callback,
  onClose,
}: ExtrasBallTypesComponentProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filteredArray, setFilteredArray] = useState<Value[]>([]);
  const moreIndex = useMemo(
    () => data.findIndex((item) => item?.id === "more"),
    [data]
  );

  const onPressHandler = (item: Value) => {
    if (item?.id === "more") setIsExpanded(true);
    else {
      onClose?.();
      callback?.({
        ballType: item?.ballType,
        runs: item?.runs,
        isFour: item?.isFour,
        isSix: item?.isSix,
      });
    }
  };

  const renderItem = useCallback(
    ({ item, index }: { item: Value; index: number }) => {
      return (
        <Pressable
          m={2}
          py={12}
          w={"24%"}
          key={index}
          borderWidth={1}
          borderRadius={150}
          alignItems="center"
          opacity={item?.disabled ? 0.4 : 1}
          disabled={item?.disabled}
          borderColor={newDesignColors.primaryColor}
          onPress={() => onPressHandler(item)}
        >
          <Text
            variant="mediumText14Primary"
            w={"100%"}
            flex={1}
            textAlign="center"
          >
            {item?.value}
          </Text>
        </Pressable>
      );
    },
    []
  );

  useEffect(() => {
    let array = [...data];

    if (isExpanded) {
      array = array?.filter((item) => item?.id !== "more");
    }

    const resultantArray = [...array].slice(
      0,
      isExpanded ? array?.length : moreIndex + 1
    );

    setFilteredArray(resultantArray);
  }, [data, isExpanded]);

  return (
    <FlatList
      data={filteredArray}
      renderItem={renderItem}
      numColumns={4}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
    />
  );
};
