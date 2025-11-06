import {
  Button,
  ButtonText,
  Divider,
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalContent,
  ModalFooter,
  Text,
  View,
} from "@gluestack-ui/themed";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { IdValue } from "../interfaces/ScoringInterface";
import { colors } from "../styles/colors";
import { ListWrapper, sortObject } from "../utils/common";
import { Radio } from "./Radio";

export type VoidFunction = () => void;

interface ModalWithRadioButtonProps {
  showModal: boolean;
  onClose: VoidFunction;
  onClickCancel: VoidFunction;
  onClickOk: (data: IdValue) => void;
  title?: string;
  value?: IdValue;
  data: IdValue[];
  isSort?: boolean;
}

const ModalWithRadioButton = ({
  showModal,
  onClose = () => {},
  onClickCancel = () => {},
  onClickOk = () => {},
  title,
  value,
  data,
  isSort = false,
}: ModalWithRadioButtonProps) => {
  const { t } = useTranslation();

  const [selectedValue, setSelectedValue] = useState(value);

  const radioButtonData = useMemo(
    () => (isSort ? sortObject(data) : Object.entries(data)),
    [data, isSort]
  );
  const extraData = useMemo(() => ({ selectedValue }), [selectedValue]);

  const handleChange = useCallback(
    (id) => {
      const foundKey = Object.keys(data).find((item) => item === id);
      const result = foundKey
        ? { id: foundKey, value: data[foundKey] }
        : undefined;
      setSelectedValue(result);
    },
    [radioButtonData]
  );

  const renderItem = useCallback(
    ({ item, index, extraData }) => {
      const { selectedValue } = extraData;
      const [key, value] = item;
      return (
        <Radio
          label={item[1]}
          handlePress={() => handleChange(item[0])}
          isActive={selectedValue?.id === item[0]}
          key={index}
        />
      );
    },
    [handleChange]
  );

  const keyExtractor = useCallback(
    (_: any, index: number) => (index + 1).toString(),
    []
  );

  return (
    <Modal isOpen={showModal} onClose={() => onClose()}>
      <ModalBackdrop />
      <ModalContent w={"96%"} px={0} pb={10} borderRadius={4} maxHeight={"50%"}>
        {title && (
          <View w={"100%"}>
            <Text py={15} variant="heading" pl={"$4"}>
              {title}
            </Text>
            <Divider />
          </View>
        )}
        <ModalBody p={0} m={0}>
          <ListWrapper
            contentContainerStyle={{ paddingVertical: !title ? 20 : 0 }}
            data={radioButtonData}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            estimatedItemSize={50}
            extraData={extraData}
          />
        </ModalBody>
        <ModalFooter p={0}>
          <Button
            borderWidth="$0"
            backgroundColor="transparent"
            onPress={() => {
              onClose();
              onClickCancel();
            }}
          >
            <ButtonText
              color={colors.primaryColor2}
              variant="textSmallSemiBold"
            >
              {t("CANCEL")}
            </ButtonText>
          </Button>
          <Button
            borderWidth="$0"
            backgroundColor="transparent"
            onPress={() => {
              onClose();
              onClickOk(selectedValue);
            }}
          >
            <ButtonText
              color={colors.primaryColor2}
              variant="textSmallSemiBold"
            >
              {t("OK")}
            </ButtonText>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default React.memo(ModalWithRadioButton);
