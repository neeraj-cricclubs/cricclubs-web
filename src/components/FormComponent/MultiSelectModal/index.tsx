import { HStack, Image, Pressable, Text, View } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IdValue } from "../../../interfaces/ScoringInterface";
import { newDesignColors } from "../../../styles/colors";
import { CheckBox } from "../../CheckBox";
import { ConditionalRender } from "../../ConditionalRender";
import { InfoCardDropdown } from "../../InfoCardDropdown";
import ModalComponent from "../../ModalComponent";
import { ErrorMessage } from "../ErrorMessage";
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";

export const MultiSelectModal = <T extends {}>(props: FormConfigProps<T>) => {
  const { label, title, identifier, options, readonly } = props;

  const [openModal, setOpenModal] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const initialRender = useRef(true);

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const value = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const modalCloseHandler = useCallback(() => {
    setOpenModal(false);
  }, []);

  const handleChange = useCallback((data: string[]) => {
    setTouched(true);
    setValue(data);
    modalCloseHandler();
  }, []);

  const selectedValues = options?.filter((option) =>
    value?.includes(option.id)
  );

  const onClickOkHandler = useCallback(() => {
    handleChange?.(selectedItems);
  }, [selectedItems]);

  const onClickItemHandler = useCallback(
    ({ checked, item }: { checked: boolean; item: IdValue }) => {
      if (checked && !selectedItems?.includes(item?.id as string)) {
        setSelectedItems((prev) => [...prev, item?.id as string]);
      } else if (!checked && selectedItems?.includes(item?.id as string)) {
        setSelectedItems((prev) =>
          prev?.filter((player) => player !== item?.id)
        );
      }
    },
    [selectedItems]
  );

  useEffect(() => {
    if (selectedValues?.length > 0 && initialRender?.current) {
      setSelectedItems(selectedValues?.map((item) => item?.id) ?? []);
      initialRender.current = false;
    }
  }, [selectedValues]);

  return (
    <View>
      {title && <FieldHeader {...props} />}
      <ConditionalRender
        condition={selectedItems?.length > 0}
        ifTrue={
          <Pressable
            flexDirection="row"
            gap={10}
            alignItems="center"
            justifyContent="space-between"
            borderWidth={1}
            py={10}
            borderRadius={15}
            borderColor={newDesignColors.borderColor}
            px={13}
            flex={1}
            onPress={() => {
              if (!readonly) {
                setSelectedItems(value);
                setOpenModal(true);
              }
            }}
          >
            <HStack gap={10} alignItems="center" flexWrap="wrap" flex={1}>
              {selectedValues?.map((item) => (
                <HStack
                  alignItems="center"
                  gap={3}
                  bg={newDesignColors.backgroundColor}
                  p={5}
                  borderRadius={10}
                >
                  <Text variant="mediumText12Black">{item?.value}</Text>
                  <Pressable
                    onPress={() => {
                      let previousItems = [...selectedItems];
                      previousItems = previousItems.filter(
                        (player) => player !== item?.id
                      );
                      setSelectedItems(previousItems);
                      handleChange(previousItems);
                    }}
                  >
                    <Image
                      source={require("../../../../assets/icons/close-circle.png")}
                      h={12}
                      w={12}
                      alt=""
                    />
                  </Pressable>
                </HStack>
              ))}
            </HStack>
            <Image
              style={{ width: 23, height: 23 }}
              source={require("../../../../assets/icons/arrow_drop_down.png")}
              alt=""
            />
          </Pressable>
        }
        ifFalse={
          <InfoCardDropdown
            title={label ?? ""}
            onPress={() => setOpenModal(true)}
          />
        }
      />
      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
      {openModal && (
        <ModalComponent
          showModal={openModal}
          onClickCancel={modalCloseHandler}
          onClose={modalCloseHandler}
          headerTitle={label ?? "Select"}
          onClickOk={onClickOkHandler}
        >
          {options?.map((item) => (
            <CheckBox
              label={item?.value as string}
              onPress={(checked) => onClickItemHandler({ checked, item })}
              checked={selectedItems.includes(item?.id as string)}
            />
          ))}
        </ModalComponent>
      )}
    </View>
  );
};
