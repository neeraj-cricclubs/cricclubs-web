import { Image, Pressable, Text, View, VStack } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, { useCallback, useMemo, useState } from "react";
import DraggableFlatList from "react-native-draggable-flatlist";
import { IdValue } from "../../../interfaces/ScoringInterface";
import { newDesignColors } from "../../../styles/colors";
import { width } from "../../../utils/common";
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";

export const DraggerField = <T extends {}>(props: FormConfigProps<T>) => {
  const {
    title,
    options,
    identifier,
    draggerFieldHeight = 320,
    readonly,
  } = props;

  const [field, , helpers] = useField(identifier as string);
  const { setValue, setTouched } = helpers;

  const value = useMemo(() => field?.value, [field]);
  const [data, setData] = useState<IdValue[]>(value ?? options ?? []);

  const onDragEndWeb = (result) => {
    if (!result.destination || readonly) return;

    const newData = [...data];
    const [movedItem] = newData.splice(result.source.index, 1);
    newData.splice(result.destination.index, 0, movedItem);

    setData(newData);
    setTouched(true);
    setValue(newData);
  };

  const renderNativeItem = useCallback(
    ({ item, drag, isActive }) => (
      <Pressable
        key={item.id}
        onLongPress={drag}
        disabled={isActive}
        flexDirection="row"
        alignItems="center"
        gap={13}
        mb={10}
        style={{ width: width - 54 }}
      >
        <View
          h={26}
          w={26}
          justifyContent="center"
          alignItems="center"
          bg={newDesignColors?.headerBackGroundColor}
          borderRadius={26}
        >
          <Text variant="cardText1" color={newDesignColors?.white}>
            {item?.index}
          </Text>
        </View>
        <View
          w={"65%"}
          alignItems="center"
          borderWidth={1}
          borderColor={newDesignColors.borderColor}
          borderRadius={15}
        >
          <Text variant="semiBoldMediumText10Black" py={19}>
            {item?.value}
          </Text>
        </View>
        <View h={24} w={24}>
          <Image
            source={require("../../../../assets/icons/drag_indicator.png")}
            h={24}
            w={24}
            alt=""
          />
        </View>
      </Pressable>
    ),
    []
  );

  return (
    <VStack h={draggerFieldHeight} mt={10}>
      {title && <FieldHeader {...props} />}
      {/* {Platform.OS === "web" ? (
        <DragDropContext onDragEnd={onDragEndWeb}>
          <Droppable droppableId="draggerList">
            {(provided) => (
              <View
                ref={provided.innerRef}
                {...provided.droppableProps}
                flexDirection="column"
                gap={10}
              >
                {data.map((item, index) => (
                  <Draggable key={item.id} draggableId={item.id} index={index}>
                    {(provided) => (
                      <View
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        flexDirection="row"
                        alignItems="center"
                        gap={13}
                        mb={10}
                        style={{ width: width - 54, cursor: "grab" }}
                      >
                        <View
                          h={26}
                          w={26}
                          justifyContent="center"
                          alignItems="center"
                          bg={newDesignColors?.headerBackGroundColor}
                          borderRadius={26}
                        >
                          <Text
                            variant="cardText1"
                            color={newDesignColors?.white}
                          >
                            {index + 1}
                          </Text>
                        </View>
                        <View
                          w={"65%"}
                          alignItems="center"
                          borderWidth={1}
                          borderColor={newDesignColors.borderColor}
                          borderRadius={15}
                        >
                          <Text variant="semiBoldMediumText10Black" py={19}>
                            {item?.value}
                          </Text>
                        </View>
                        <Image
                          source={require("../../../../assets/icons/drag_indicator.png")}
                          h={24}
                          w={24}
                          alt=""
                        />
                      </View>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </View>
            )}
          </Droppable>
        </DragDropContext>
      ) : ( */}
      <DraggableFlatList
        data={data.map((item, index) => ({
          ...item,
          index: index + 1,
        }))}
        keyExtractor={(item) => item.id}
        renderItem={renderNativeItem}
        onDragEnd={({ data }) => {
          setData(data);
          setTouched(true);
          setValue(data);
        }}
        scrollEnabled={false}
        contentContainerStyle={{ height: draggerFieldHeight }}
      />
      {/* )} */}
    </VStack>
  );
};
