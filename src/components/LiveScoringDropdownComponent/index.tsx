import {
  Card,
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { decode } from "html-entities";
import React, { useCallback, useState } from "react";
import { Dimensions } from "react-native";
import { Club } from "../../store/slices/liveScoringSlice";
import { newDesignColors } from "../../styles/colors";

const windowWidth = Dimensions.get("window").width;

interface LiveScoringDropdownComponentProps {
  data: Club[];
  selectedLeague: Club;
  selectedItem: (league: Club) => void;
}

export const LiveScoringDropdownComponent = ({
  data,
  selectedItem,
  selectedLeague,
}: LiveScoringDropdownComponentProps) => {
  const [showModal, setShowModal] = useState(false);

  const renderItem = useCallback(
    ({ item, index }: { item: Club; index: number }) => (
      <Pressable
        mx={10}
        py={14}
        // zIndex={99999}

        key={index}
        borderBottomWidth={index === data?.length - 1 ? 0 : 1}
        borderBottomColor={newDesignColors.borderColor}
        onPress={() => {
          setShowModal(false);
          selectedItem(item);
        }}
      >
        <Text variant="mediumTextDotColor">{decode(item?.clubName)}</Text>
      </Pressable>
    ),
    []
  );

  return (
    <View flex={1} position="relative">
      <Pressable
        p={10}
        borderWidth={1}
        borderRadius={10}
        w={windowWidth - 80}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
        onPress={() => {
          setShowModal(true);
        }}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <Text variant="mediumTextDotColor">
            {decode(selectedLeague?.clubName)}
          </Text>
          <Image
            source={require("../../../assets/icons/arrowDropdown.png")}
            w={23}
            h={23}
            alt=""
          />
        </HStack>
      </Pressable>
      {showModal && (
        <Card
          p={0}
          top={0}
          zIndex={9999}
          borderWidth={1}
          maxHeight={226}
          borderRadius={10}
          position="absolute"
          w={windowWidth - 80}
          bg={newDesignColors.white}
          borderColor={newDesignColors.borderColor}
        >
          <Pressable onPress={() => setShowModal(false)} zIndex={999}>
            <HStack
              p={10}
              alignItems="center"
              borderBottomWidth={1}
              justifyContent="space-between"
              borderBottomColor={newDesignColors.borderColor}
            >
              <Text variant="mediumTextBlack">
                {decode(selectedLeague?.clubName)}
              </Text>
              <Image
                source={require("../../../assets/icons/arrowDropdown.png")}
                w={23}
                h={23}
                alt=""
              />
            </HStack>
          </Pressable>
          {data?.length > 1 && <FlatList data={data} renderItem={renderItem} />}
        </Card>
      )}

      {/* <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
        }}>
        <ModalBackdrop bg="" />
        <ModalContent
          top={83}
          left={13}
          borderRadius={10}
          maxHeight={'40%'}
          position="absolute"
          bg={newDesignColors.white}>
          <ModalBody
            paddingLeft={0}
            paddingRight={0}
            paddingBottom={0}
            showsVerticalScrollIndicator={false}>
            <HStack
              px={10}
              py={14}
              alignItems="center"
              borderBottomWidth={1}
              justifyContent="space-between"
              borderBottomColor={newDesignColors.borderColor}>
              <Text variant="mediumTextBlack">
                {decode(selectedLeague?.clubName)}
              </Text>
              <Image
                source={require('../../../assets/icons/arrowDropdown.png')}
                w={23}
                h={23}
                alt=""
              />
            </HStack>
            {data?.map((item, index) => (
              <Pressable
                mx={10}
                py={14}
                key={index}
                borderBottomWidth={index === data?.length - 1 ? 0 : 1}
                borderBottomColor={newDesignColors.borderColor}
                onPress={() => {
                  setShowModal(false);
                  selectedItem(item);
                }}>
                <Text variant="mediumTextDotColor">
                  {decode(item?.clubName)}
                </Text>
              </Pressable>
            ))}
          </ModalBody>
        </ModalContent>
      </Modal> */}
    </View>
  );
};
